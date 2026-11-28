import { defineConfig } from 'tsup';

export default defineConfig({
    clean: true,
    dts: true,
    entry: [
        'src/index.ts',
        'src/admin/index.ts',
        'src/auth/index.ts',
        'src/dictionaries/index.ts',
        'src/learning/index.ts',
        'src/speech/index.ts',
        'src/text-ai/index.ts',
        'src/texts/index.ts',
    ],
    format: ['esm'],
    splitting: true,
});
