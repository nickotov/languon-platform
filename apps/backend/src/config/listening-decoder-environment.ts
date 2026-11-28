import { z } from 'zod';
import { parseEnvironmentSchema } from './environment-diagnostics';

const decoderSchema = z.object({
    NODE_ENV: z.enum(['production', 'development', 'test']).optional(),
    PATH: z.string().optional(),
});

/** The media decoder only receives executable search paths and a fixed locale. */
export function loadListeningDecoderEnvironment(
    values: NodeJS.ProcessEnv = process.env,
) {
    const env = parseEnvironmentSchema(decoderSchema, values);

    return {
        confined: env.NODE_ENV === 'production',
        child: { cwd: '/', env: { PATH: env.PATH, LANG: 'C' } },
    };
}

export type ListeningDecoderEnvironment = ReturnType<
    typeof loadListeningDecoderEnvironment
>;
