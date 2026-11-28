import { z } from 'zod';
import { enabledFlag } from './generation-flags';
import { parseEnvironmentSchema } from './environment-diagnostics';

const formats = z
    .string()
    .optional()
    .transform(
        (value) => new Set(value?.split(',').map((format) => format.trim())),
    );
const admissionsSchema = z.object({
    APP_ENV: z
        .enum(['test', 'development', 'staging', 'production'])
        .optional(),
    TEXTS_AI_ENABLED: enabledFlag,
    DICTIONARY_JOB_API_ENQUEUED_FORMATS: formats,
    DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS: formats,
});

/** Existing Texts admissions and newer Knowledge actions have distinct release floors. */
export function loadTextsAdmissionEnvironment(values: NodeJS.ProcessEnv) {
    const env = parseEnvironmentSchema(admissionsSchema, values);
    const deployed = env.APP_ENV === 'production' || env.APP_ENV === 'staging';
    const supported = (format: string) =>
        env.DICTIONARY_JOB_API_ENQUEUED_FORMATS.has(format) &&
        env.DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS.has(format);
    const texts =
        env.TEXTS_AI_ENABLED &&
        (!deployed ||
            [
                'text-detection:v2',
                'text-translation:v3',
                'text-selection-card:v1',
            ].every(supported));

    return {
        texts,
        knowledge: texts && (!deployed || supported('text-translation:v4')),
    };
}
