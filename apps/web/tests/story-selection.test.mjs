import assert from 'node:assert/strict';
import { test } from 'node:test';
import { captureIds, selectStories } from '../scripts/story-selection.mjs';

const entries = Object.fromEntries(
    ['Normal', 'Retry'].map((name) => [
        name.toLowerCase(),
        {
            type: 'story',
            importPath: './src/list.stories.tsx',
            componentPath: './src/list.tsx',
            exportName: name,
        },
    ]),
);

entries.docs = { type: 'docs', importPath: './src/list.stories.tsx' };
const compositions = { 'src/list.stories.tsx#Retry': ['src/alert.tsx'] };

function changed(...paths) {
    return selectStories(entries, paths, compositions, (path) =>
        path === 'src/alert.tsx' ? ['src/colors.module.css'] : [],
    );
}

test('selects story and owning component changes once without docs', () => {
    assert.deepEqual(changed('src/list.stories.tsx', 'src/list.tsx').ids, [
        'normal',
        'retry',
    ]);

    assert.deepEqual(changed('src/list.tsx').ids, ['normal', 'retry']);
});

test('selects only the registered composition state for a child or its CSS', () => {
    assert.deepEqual(changed('src/alert.tsx').ids, ['retry']);
    assert.deepEqual(changed('src/colors.module.css').ids, ['retry']);
});

test('reports changes that need manual story selection', () => {
    assert.deepEqual(changed('src/general.css', 'src/alert.tsx'), {
        ids: ['retry'],
        unmatched: ['src/general.css'],
    });
});

test('matches colocated views when Storybook omits component metadata', () => {
    const item = { ...entries.retry, componentPath: undefined };

    assert.deepEqual(selectStories({ retry: item }, ['src/list.tsx']).ids, [
        'retry',
    ]);
});

test('accepts distinct explicit story IDs and requires a base ref with --base', () => {
    assert.deepEqual(captureIds(entries, ['retry', 'retry']), ['retry']);
    assert.throws(() => captureIds(entries, ['--base']), /Expected --base/);
    assert.throws(
        () => captureIds(entries, ['--base', '--output=oops']),
        /Expected --base/,
    );
});
