import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { webDataViolations } from './check-web-data-boundaries.mjs';

test('rejects a raw request, positional locales and inline cache keys at their source', () => {
    const source = `fetch('/api/items'); const q = { queryKey: ['items'] };
        const index = ['en','fr','es','ru'].indexOf(locale);
        const other = {en: -1, fr: 1, ru: 2, es: 0};`;

    assert.equal(
        webDataViolations('fsd/features/items/api/read.ts', source).length,
        4,
    );
});

test('accepts typed locale access, entity keys, and the isolated storage upload', () => {
    const source =
        "requestApiResponse('/items', {}); const q = { queryKey: dictionaryKeys.languages() }; labels[locale]";

    assert.deepEqual(
        webDataViolations('fsd/features/items/api/read.ts', source),
        [],
    );

    assert.deepEqual(
        webDataViolations(
            'fsd/entities/dictionary/api/dictionary-uploads.ts',
            'fetch(upload.url, options)',
        ),
        [],
    );

    assert.equal(
        webDataViolations(
            'fsd/entities/dictionary/api/dictionary-uploads.ts',
            "fetch('/api/other')",
        ).length,
        1,
    );
});

test('recognizes invoked session requests separately from passing a capability to a hook', () => {
    const view = 'fsd/pages/items/ui/page.tsx';
    assert.equal(
        webDataViolations(
            view,
            'session.requestWithSession(run); requestWithSession(run)',
        ).length,
        2,
    );

    assert.deepEqual(
        webDataViolations(view, 'useItems(requestWithSession);'),
        [],
    );

    assert.deepEqual(
        webDataViolations(
            'fsd/pages/items/hooks/use-items.ts',
            'requestWithSession(run)',
        ),
        [],
    );
});

test('rejects positional translations, local cache identities and copied share headers', () => {
    const source =
        "const row = ['Learn', 'Aprender', 'Учить', 'Apprendre']; const listQueryKey = ['items'] as const; const headers = {'X-Languon-Share-Key': key};";

    assert.equal(
        webDataViolations('fsd/features/items/api/read.ts', source).length,
        3,
    );
});

test('requires named translations for selector definitions and callers', () => {
    const path = 'fsd/features/portrait-editor/lib/copy.ts';
    const selector =
        'function copy(locale, en, ru, fr, es) { return {en, ru, fr, es}[locale] }';
    const renamed =
        'const select = (spanish, french, english, russian) => english';
    const call = "select(locale, 'Note', 'Заметка', 'Note', 'Nota')";
    const dynamic =
        'select(`Count ${n}`, `Пунктов: ${n}`, `Total ${n}`, `Total ${n}`)';
    const keyed =
        "const row = { es: 'Nota', ru: 'Заметка', en: 'Note', fr: 'Note' } satisfies LocalizedValue; row[locale]";

    for (const source of [selector, renamed, call, dynamic]) {
        assert.equal(webDataViolations(path, source).length, 1);
    }

    assert.deepEqual(webDataViolations(path, keyed), []);
});

test('every built-in knowledge authoring field and action has a catalog entry', () => {
    const root = new URL(
        '../apps/web/src/fsd/features/knowledge-notes/',
        import.meta.url,
    );
    const catalog = 'ui/learning-block-authoring/block-locales.ts';
    const paths = readdirSync(root, { recursive: true }).filter(
        (file) => /\.(ts|tsx)$/.test(file) && !file.endsWith('.stories.tsx'),
    );
    const keys = new Set();
    const required = new Set();

    function collectLiteral(expression) {
        if (ts.isStringLiteralLike(expression)) {
            required.add(expression.text);
        } else if (ts.isConditionalExpression(expression)) {
            collectLiteral(expression.whenTrue);
            collectLiteral(expression.whenFalse);
        }
    }

    for (const path of paths) {
        const source = readFileSync(new URL(path, root), 'utf8');
        const file = ts.createSourceFile(
            path,
            source,
            ts.ScriptTarget.Latest,
            true,
        );

        function visit(node) {
            if (
                path === catalog &&
                ts.isVariableDeclaration(node) &&
                node.name.getText() === 'words'
            ) {
                for (const property of node.initializer.properties) {
                    keys.add(property.name.text);
                }
            }

            if (
                path.endsWith('/block-labels.ts') &&
                ts.isPropertyAssignment(node)
            ) {
                collectLiteral(node.initializer);
            }

            if (path.endsWith('/block-form-definition.ts')) {
                if (
                    ts.isCallExpression(node) &&
                    node.expression.getText() === 'field'
                ) {
                    collectLiteral(node.arguments[1]);
                }

                if (
                    ts.isPropertyAssignment(node) &&
                    node.name.getText() === 'label'
                ) {
                    collectLiteral(node.initializer);
                }
            }

            if (
                ts.isCallExpression(node) &&
                ts.isPropertyAccessExpression(node.expression) &&
                node.expression.name.text === 'field'
            ) {
                collectLiteral(node.arguments[0]);
            }

            ts.forEachChild(node, visit);
        }

        visit(file);
    }

    assert.ok(required.size > 0 && keys.size > 0);
    assert.deepEqual(
        [...required].filter((label) => !keys.has(label)).sort(),
        [],
    );
});
