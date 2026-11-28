import { AsyncLocalStorage } from 'node:async_hooks';

const consent = new AsyncLocalStorage<{ confirmedQuoteId?: string }>();
export function withActionAllowanceConsent<T>(
    confirmedQuoteId: string | undefined,
    work: () => T,
): T {
    return consent.run(confirmedQuoteId ? { confirmedQuoteId } : {}, work);
}

export function confirmedActionQuoteId(): string | undefined {
    return consent.getStore()?.confirmedQuoteId;
}
