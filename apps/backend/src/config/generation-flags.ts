import { z } from 'zod';

export const enabledFlag = z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true');
export const sentenceGenerationFormat = z
    .enum(['sentence-generation:v1', 'sentence-generation:v2'])
    .default('sentence-generation:v1');
