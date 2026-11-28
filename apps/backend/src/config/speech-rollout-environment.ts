import { z } from 'zod';
import { parseEnvironmentSchema } from './environment-diagnostics';

const supportsVersionOne = z
    .string()
    .optional()
    .transform((value) => value?.split(',').includes('1') ?? false);

const rolloutSchema = z.object({
    SPEECH_API_ENQUEUED_VERSIONS: supportsVersionOne,
    SPEECH_WORKER_PROCESSABLE_VERSIONS: supportsVersionOne,
    AI_MODEL_PRICE_API_ADMITTED_VERSIONS: supportsVersionOne,
    AI_MODEL_PRICE_WORKER_PROCESSABLE_VERSIONS: supportsVersionOne,
});

export function loadSpeechRolloutEnvironment(
    values: NodeJS.ProcessEnv,
    options: {
        role: 'worker' | 'api';
        deployed: boolean;
        generationEnabled: boolean;
    },
) {
    const revisions = parseEnvironmentSchema(rolloutSchema, values);
    const processingSupported =
        !options.deployed ||
        (revisions.SPEECH_WORKER_PROCESSABLE_VERSIONS &&
            revisions.AI_MODEL_PRICE_WORKER_PROCESSABLE_VERSIONS);
    const priceAdmissionSupported =
        !options.deployed || revisions.AI_MODEL_PRICE_API_ADMITTED_VERSIONS;
    const admissionSupported =
        !options.deployed ||
        (revisions.SPEECH_API_ENQUEUED_VERSIONS && priceAdmissionSupported);

    if (
        options.generationEnabled &&
        (!processingSupported ||
            (options.role === 'api' && !admissionSupported))
    ) {
        throw new Error(
            'Shared speech requires release-compatible processing, admission and pricing revisions.',
        );
    }

    return { processingSupported, priceAdmissionSupported };
}
