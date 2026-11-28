import { z } from 'zod';
import { parseEnvironmentSchema } from './environment-diagnostics';

const harnessSchema = z.object({
    MASTRA_DEV_HARNESS: z.enum(['true', 'false']).optional(),
});

export function loadMastraHarnessFlag(values: NodeJS.ProcessEnv = process.env) {
    return (
        parseEnvironmentSchema(harnessSchema, values).MASTRA_DEV_HARNESS ===
        'true'
    );
}

export function enforceDevelopmentHarnessProcessPolicy(
    environment: NodeJS.ProcessEnv = process.env,
): void {
    const configuredModelId =
        environment.MASTRA_MODEL_ID ?? 'deepseek/deepseek-flash';
    const configuredProvider = configuredModelId.split('/', 1)[0] ?? 'deepseek';
    const baseUrlVariables = new Set([
        'DEEPSEEK_BASE_URL',
        `${configuredProvider.replace(/-/g, '_').toUpperCase()}_BASE_URL`,
        `${configuredProvider.replace(/[^A-Za-z0-9]/g, '_').toUpperCase()}_BASE_URL`,
    ]);
    const configuredOverride = [...baseUrlVariables].find((name) =>
        environment[name]?.trim(),
    );

    if (configuredOverride) {
        throw new Error(
            `${configuredOverride} is not supported by the development harness; model destinations are resolved from the selected Mastra provider and the DeepSeek fallback uses its pinned HTTPS origin.`,
        );
    }

    environment.MASTRA_AGENT_SIGNALS = 'false';
    environment.MASTRA_AUTO_DETECT_URL = 'true';
    environment.MASTRA_TELEMETRY_DISABLED = 'true';
}
