import { readFile, readdir } from 'node:fs/promises';
import { relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const locales = new Set(['en', 'es', 'fr', 'ru']);
const webRoot = new URL('../apps/web/src/', import.meta.url);

function isLocaleOrder(node) {
    return (
        ts.isArrayLiteralExpression(node) &&
        node.elements.length === locales.size &&
        node.elements.every(
            (element) =>
                ts.isStringLiteral(element) && locales.has(element.text),
        ) &&
        new Set(node.elements.map((element) => element.text)).size ===
            locales.size
    );
}

function isNumericLocaleMap(node) {
    return (
        ts.isObjectLiteralExpression(node) &&
        node.properties.length === locales.size &&
        node.properties.every(
            (property) =>
                ts.isPropertyAssignment(property) &&
                locales.has(property.name.getText().replace(/['"]/g, '')) &&
                (ts.isNumericLiteral(property.initializer) ||
                    ts.isPrefixUnaryExpression(property.initializer)),
        )
    );
}

function isPositionalTranslation(node) {
    if (ts.isFunctionLike(node)) {
        const positionalLocales = node.parameters.filter(
            ({ name }) =>
                ts.isIdentifier(name) &&
                /^(en|ru|fr|es|english|russian|french|spanish)$/i.test(
                    name.text,
                ),
        );

        return positionalLocales.length >= 3;
    }

    let values;
    if (ts.isArrayLiteralExpression(node)) {
        values = node.elements;
    } else if (ts.isCallExpression(node)) {
        // A selector can receive its locale separately or capture it in a closure.
        values = node.arguments.filter(
            (argument) =>
                ts.isStringLiteralLike(argument) ||
                ts.isTemplateExpression(argument),
        );
    } else {
        return false;
    }

    if (![3, 4].includes(values.length)) {
        return false;
    }

    const text = [];
    for (const value of values) {
        if (ts.isStringLiteralLike(value)) {
            text.push(value.text);
        } else if (ts.isTemplateExpression(value)) {
            text.push(
                value.head.text,
                ...value.templateSpans.map((span) => span.literal.text),
            );
        } else {
            return false;
        }
    }

    return (
        text.some((value) => /\p{Script=Cyrillic}/u.test(value)) &&
        text.some((value) => /[A-Za-z]/.test(value))
    );
}

export function webDataViolations(path, source) {
    const tree = ts.createSourceFile(
        path,
        source,
        ts.ScriptTarget.Latest,
        true,
    );
    const findings = [];
    function report(node, message) {
        const { line } = tree.getLineAndCharacterOfPosition(
            node.getStart(tree),
        );

        findings.push(`${path}:${line + 1} ${message}`);
    }

    function visit(node) {
        if (
            ts.isPropertyAssignment(node) &&
            node.name.getText(tree) === 'queryKey' &&
            ts.isArrayLiteralExpression(node.initializer)
        ) {
            report(
                node,
                'Use the owning entity’s query-key factory for reads and invalidations.',
            );
        }

        if (
            isPositionalTranslation(node) ||
            isNumericLocaleMap(node) ||
            (ts.isPropertyAccessExpression(node) &&
                node.name.text === 'indexOf' &&
                isLocaleOrder(node.expression))
        ) {
            report(
                node,
                'Key translations by Locale and look up the requested locale directly.',
            );
        }

        if (
            path.includes('/ui/') &&
            ts.isCallExpression(node) &&
            ((ts.isIdentifier(node.expression) &&
                node.expression.text === 'requestWithSession') ||
                (ts.isPropertyAccessExpression(node.expression) &&
                    node.expression.name.text === 'requestWithSession'))
        ) {
            report(
                node,
                'Call authenticated requests in the owning api or hooks segment.',
            );
        }

        if (
            ts.isVariableDeclaration(node) &&
            /queryKey$/i.test(node.name.getText(tree)) &&
            node.initializer
        ) {
            const value = ts.isAsExpression(node.initializer)
                ? node.initializer.expression
                : node.initializer;

            if (ts.isArrayLiteralExpression(value)) {
                report(
                    node,
                    'Define cache identities in the owning entity’s query-key factory.',
                );
            }
        }

        if (
            ts.isPropertyAssignment(node) &&
            ts.isStringLiteral(node.name) &&
            node.name.text.toLowerCase() === 'x-languon-share-key' &&
            !path.startsWith('fsd/shared/api/')
        ) {
            report(
                node,
                'Build capability headers in the shared API transport.',
            );
        }

        if (
            ts.isCallExpression(node) &&
            (node.expression.getText(tree) === 'fetch' ||
                node.expression.getText(tree) === 'window.fetch' ||
                node.expression.getText(tree) === 'globalThis.fetch') &&
            !path.startsWith('fsd/shared/api/')
        ) {
            // Presigned storage PUTs require their own URL and exact signed headers.
            const storageUpload =
                path === 'fsd/entities/dictionary/api/dictionary-uploads.ts' &&
                node.arguments[0]?.getText(tree) === 'upload.url';

            if (!storageUpload) {
                report(node, 'Use the application transport in shared/api.');
            }
        }

        ts.forEachChild(node, visit);
    }

    visit(tree);

    return findings;
}

async function main() {
    const entries = await readdir(webRoot, {
        recursive: true,
        withFileTypes: true,
    });
    const findings = [];
    for (const entry of entries) {
        if (
            !entry.isFile() ||
            !/\.tsx?$/.test(entry.name) ||
            entry.name.includes('.stories.')
        ) {
            continue;
        }

        const file = `${entry.parentPath}/${entry.name}`;
        const path = relative(new URL(webRoot).pathname, file);
        findings.push(...webDataViolations(path, await readFile(file, 'utf8')));
    }

    if (findings.length) {
        console.error(findings.sort().join('\n'));
        process.exitCode = 1;
    }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    await main();
}
