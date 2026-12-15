import { z } from 'zod';
import {
    ProviderExecutionFactsSchema,
    ProviderNativeCallObservationSchema,
    ProviderNativeRateSchema,
    ProviderNativeUsageSchema,
    type ProviderExecutionFacts,
    type ProviderNativeUsage,
} from '@languon/contracts';

const identity = z.string().trim().min(1).max(200);
const tokenCount = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const cacheFields = {
    prompt_cache_hit_tokens: tokenCount.nullish(),
    prompt_cache_miss_tokens: tokenCount.nullish(),
    prompt_tokens_details: z
        .object({ cached_tokens: tokenCount.nullish() })
        .nullish(),
    cache_write_tokens: tokenCount.nullish(),
};
// The installed router declares numeric (V2) totals, but emits V3 finish
// parts with provider counters in raw. Narrow the runtime shape locally.
const deepSeekFinish = z.object({
    raw: z.object({
        prompt_tokens: tokenCount,
        completion_tokens: tokenCount,
        total_tokens: tokenCount.nullish(),
        ...cacheFields,
    }),
    outputTokens: z.object({ total: tokenCount }),
    inputTokens: z.object({
        total: tokenCount,
        cacheRead: tokenCount.nullish(),
        cacheWrite: tokenCount.nullish(),
    }),
});
const scalarPrice = z.union([
    ProviderNativeRateSchema,
    z.number().finite().nonnegative().max(1_000_000_000_000),
]);
const wireSchema = z.object({
    provider: identity.nullish(),
    provider_name: identity.nullish(),
    endpoint_id: identity.nullish(),
    service_tier: identity.nullish(),
    usage: z
        .object({
            cost: scalarPrice.nullish(),
            ...cacheFields,
        })
        .nullish(),
});

/** Reconcile the raw DeepSeek counters before both SDK aggregation and receipt capture. */
export function reconcileDeepSeekUsage<T extends object>(value: T): T {
    if (!('raw' in value) || value.raw == null) {
        return value;
    }

    const parsed = deepSeekFinish.safeParse(value);
    if (!parsed.success) {
        throw new Error('Invalid DeepSeek cache meters.');
    }

    const { raw: usage, inputTokens: input } = parsed.data;
    const nested = usage.prompt_tokens_details?.cached_tokens;
    const hits = usage.prompt_cache_hit_tokens ?? nested;
    const misses = usage.prompt_cache_miss_tokens;
    const total = usage.prompt_tokens;
    const writes = usage.cache_write_tokens ?? input.cacheWrite;
    // The SDK defaults the nested counter to zero when only top-level hits exist.
    const sdkHits =
        nested == null && input.cacheRead === 0 ? undefined : input.cacheRead;

    if (
        input.total !== total ||
        parsed.data.outputTokens.total !== usage.completion_tokens ||
        (usage.total_tokens != null &&
            usage.total_tokens - total !== usage.completion_tokens) ||
        (nested != null && nested !== hits) ||
        (sdkHits != null && sdkHits !== hits) ||
        (input.cacheWrite != null && input.cacheWrite !== writes) ||
        (hits ?? 0) > total - (writes ?? 0) ||
        (misses != null &&
            (hits == null || misses !== total - hits || (writes ?? 0) !== 0))
    ) {
        throw new Error('Conflicting DeepSeek cache meters.');
    }

    // Hits plus misses account for every input token. Only this complete
    // partition rules out a separate cache-write charge.
    return {
        ...value,
        inputTokens: {
            total,
            cacheRead: hits ?? undefined,
            cacheWrite: misses == null ? writes : 0,
            noCache: hits == null ? undefined : total - hits - (writes ?? 0),
        },
    };
}

export interface NativeTextCallReceipt {
    callId: string;
    dispatchedAt: string;
}
export interface NativeTextObservation {
    callId?: string;
    usage: ProviderNativeUsage;
    execution?: ProviderExecutionFacts;
}
const metadataSchema = z.object({
    callId: z.uuid().optional(),
    usage: ProviderNativeUsageSchema,
    execution: ProviderExecutionFactsSchema.optional(),
});

/** Expand an SDK numeric value without rounding it to the money settlement scale. */
export function reportedPriceDecimal(value: string | number): string {
    const source = String(value);
    if (!/[eE]/.test(source)) {
        return ProviderNativeRateSchema.parse(source);
    }

    const match = /^(\d+)(?:\.(\d+))?[eE]([+-]?\d+)$/.exec(source);
    if (!match) {
        throw new Error('Invalid reported provider price.');
    }

    const whole = match[1]!;
    const fraction = match[2] ?? '';
    const digits = whole + fraction;
    const point = whole.length + Number(match[3]);
    const expanded =
        point <= 0
            ? `0.${'0'.repeat(-point)}${digits}`
            : point >= digits.length
              ? digits + '0'.repeat(point - digits.length)
              : `${digits.slice(0, point)}.${digits.slice(point)}`;

    return ProviderNativeRateSchema.parse(expanded);
}

/** Capture only known billing/identity fields from provider JSON, never model content. */
export function captureNativeTextObservation(
    raw: unknown,
    providerId: string,
    receipt?: NativeTextCallReceipt,
    knownDispatchedAt?: string,
): NativeTextObservation | undefined {
    const parsed = wireSchema.safeParse(raw);
    if (!parsed.success) {
        return undefined;
    }

    const value = parsed.data;
    // DeepSeek frames may contain provisional counts. Only the reconciled
    // finish usage can supply cache categories for its receipt.
    const cache = providerId === 'deepseek' ? undefined : value.usage;
    const cacheRead =
        cache?.prompt_cache_hit_tokens ??
        cache?.prompt_tokens_details?.cached_tokens;
    const observedAt = receipt?.dispatchedAt ?? knownDispatchedAt;
    const endpointId =
        value.endpoint_id ?? value.provider ?? value.provider_name;
    const usage: ProviderNativeUsage = {
        requests: 1,
        ...(cacheRead == null ? {} : { cacheReadTokens: cacheRead }),
        ...(cache?.cache_write_tokens == null
            ? {}
            : { cacheWriteTokens: cache.cache_write_tokens }),
        ...(providerId !== 'openrouter' || value.usage?.cost == null
            ? {}
            : { providerCostUsd: reportedPriceDecimal(value.usage.cost) }),
    };

    if (
        !receipt &&
        !observedAt &&
        !endpointId &&
        Object.keys(usage).length === 1
    ) {
        return undefined;
    }

    return {
        ...(receipt ? { callId: receipt.callId } : {}),
        usage,
        ...(observedAt
            ? {
                  execution: {
                      dispatchedAt: observedAt,
                      ...(endpointId ? { endpointId } : {}),
                      ...(value.service_tier
                          ? { serviceTier: value.service_tier }
                          : {}),
                  },
              }
            : {}),
    };
}

export function readNativeTextObservation(
    value: unknown,
): NativeTextObservation | undefined {
    if (!value || typeof value !== 'object') {
        return undefined;
    }

    const source = value as Record<string, unknown>;
    const metadata = source.providerMetadata;
    const candidate =
        metadata && typeof metadata === 'object'
            ? (metadata as Record<string, unknown>).languonNativePricing
            : source.languonNativePricing;
    const parsed = metadataSchema.safeParse(candidate);
    if (!parsed.success) {
        return undefined;
    }

    if (parsed.data.callId && parsed.data.execution) {
        ProviderNativeCallObservationSchema.parse({
            callId: parsed.data.callId,
            usage: parsed.data.usage,
            execution: parsed.data.execution,
        });
    }

    return {
        usage: parsed.data.usage,
        ...(parsed.data.callId ? { callId: parsed.data.callId } : {}),
        ...(parsed.data.execution ? { execution: parsed.data.execution } : {}),
    };
}
