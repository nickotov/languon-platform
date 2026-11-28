import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

export default defineConfig({
    oxc: {
        jsx: { runtime: 'automatic' },
    },
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
    test: {
        // Each jsdom worker loads the editor and UI modules. Bound simultaneous
        // renders when Turbo also runs the backend and admin suites.
        maxWorkers: 2,
        environment: 'jsdom',
        globals: true,
        include: ['tests/**/*.test.{ts,tsx}'],
        setupFiles: ['./tests/setup.ts'],
    },
});
