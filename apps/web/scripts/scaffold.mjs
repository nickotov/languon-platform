import { existsSync, lstatSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const layers = ['entities', 'features', 'widgets', 'pages'];
const kebabName = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

function requireDirectory(path) {
    if (!lstatSync(path).isDirectory()) {
        throw new Error(`Expected a directory at ${path}`);
    }
}

export function scaffold(root, [mode, layer, slice, component, ...extra]) {
    if (
        !layers.includes(layer) ||
        !kebabName.test(slice ?? '') ||
        extra.length ||
        !(
            (mode === 'slice' && component === undefined) ||
            (mode === 'component' && kebabName.test(component ?? ''))
        )
    ) {
        throw new Error(
            'Usage: web:slice <layer> <slice> or web:component <layer> <existing-slice> <component>. Use kebab-case names.',
        );
    }

    const layerRoot = join(root, layer);
    requireDirectory(layerRoot);
    const sliceRoot = join(layerRoot, slice);
    const name = component ?? slice;
    const symbol = name
        .split('-')
        .map((part) => part[0].toUpperCase() + part.slice(1))
        .join('');

    if (mode === 'slice') {
        mkdirSync(sliceRoot);
    } else {
        requireDirectory(sliceRoot);
    }

    const ui = join(sliceRoot, 'ui');
    if (!existsSync(ui)) {
        mkdirSync(ui);
    }

    requireDirectory(ui);

    // Claim a new component directory before writing. Re-running never replaces existing source.
    const folder = join(ui, name);
    mkdirSync(folder);
    const write = (file, source) => writeFileSync(file, source, { flag: 'wx' });

    write(
        join(folder, name + '.tsx'),
        `import type { ReactNode } from 'react';
import styles from './${name}.module.css';

export function ${symbol}({ children }: { children: ReactNode }) {
    return <div className={styles.root}>{children}</div>;
}
`,
    );

    write(
        join(folder, name + '.module.css'),
        '.root {\n    display: grid;\n    gap: var(--space-8);\n}\n',
    );

    write(
        join(folder, name + '.stories.tsx'),
        `import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ${symbol} } from './${name}';

const meta = {
    title: '${layer}/${slice}/${symbol}',
    component: ${symbol},
    args: { children: 'Practice vocabulary' },
} satisfies Meta<typeof ${symbol}>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
`,
    );

    if (mode === 'slice') {
        write(
            join(sliceRoot, 'index.ts'),
            `export { ${symbol} } from './ui/${name}/${name}';\n`,
        );
    }
}

if (
    process.argv[1] &&
    resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
    try {
        scaffold(
            fileURLToPath(new URL('../src/fsd/', import.meta.url)),
            process.argv.slice(2).filter((arg) => arg !== '--'),
        );
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}
