import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import ts from 'typescript';
import storyCompositions from './story-compositions.json';

const layers = new Set(['pages', 'widgets', 'features', 'entities']);

// The workbook guide runs as a server component. Its pure examples entry deliberately excludes client components.
const secondaryEntries = new Set([
    'entities/learning-blocks/examples',
    // The library list must not pull the note editor into its route.
    'pages/knowledge/library',
]);

export function checkSliceEntries(
    file: string,
    source: string,
    webRoot: string,
) {
    const fsd = resolve(webRoot, 'src/fsd');
    const owner = relative(fsd, file).split(sep).slice(0, 2).join('/');
    const parsed = ts.createSourceFile(
        file,
        source,
        ts.ScriptTarget.Latest,
        true,
    );
    const errors: string[] = [];
    function visit(node: ts.Node) {
        if (
            !/\.(?:stories|test|spec)\.[jt]sx?$/.test(file) &&
            ts.isJsxAttribute(node) &&
            ts.isIdentifier(node.name) &&
            /^on[A-Z]/.test(node.name.text) &&
            node.initializer &&
            ts.isJsxExpression(node.initializer) &&
            node.initializer.expression &&
            (ts.isArrowFunction(node.initializer.expression) ||
                ts.isFunctionExpression(node.initializer.expression))
        ) {
            errors.push(`Name the ${node.name.text} handler outside JSX.`);
        }

        let specifier: ts.Expression | undefined;
        if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
            specifier = node.moduleSpecifier;
        } else if (
            ts.isCallExpression(node) &&
            node.expression.kind === ts.SyntaxKind.ImportKeyword
        ) {
            specifier = node.arguments[0];
        }

        if (specifier && ts.isStringLiteralLike(specifier)) {
            const value = specifier.text;
            const target = value.startsWith('@/fsd/')
                ? resolve(fsd, value.slice(6))
                : value.startsWith('.')
                  ? resolve(dirname(file), value)
                  : null;

            if (target) {
                const path = relative(fsd, target).split(sep).join('/');
                const [layer, slice, ...segments] = path.split('/');
                if (
                    layer &&
                    layers.has(layer) &&
                    slice &&
                    owner !== layer + '/' + slice &&
                    segments.length &&
                    !secondaryEntries.has(path)
                ) {
                    errors.push(
                        `Import ${layer}/${slice} through its public entry point: ${value}`,
                    );
                }
            }
        }

        ts.forEachChild(node, visit);
    }

    visit(parsed);

    return errors;
}

export function checkSliceStructure(files: ReadonlySet<string>, root: string) {
    const fsd = resolve(root, 'src/fsd');
    const slices = new Set<string>();
    const errors: string[] = [];
    for (const file of files) {
        const parts = relative(fsd, file).split(sep);
        const [layer, slice] = parts;
        if (layer && slice && layers.has(layer) && parts.length > 2) {
            slices.add(join(fsd, layer, slice));
        }

        if (
            parts.includes('ui') &&
            !parts.includes('hooks') &&
            /^use-[\w-]+\.ts$/.test(basename(file))
        ) {
            errors.push(
                `${relative(root, file)}: place stateful hooks in an owning hooks folder.`,
            );
        }
    }

    for (const slice of slices) {
        if (!files.has(join(slice, 'index.ts'))) {
            errors.push(`${relative(root, slice)}: add the slice index.ts.`);
        }
    }

    return errors;
}

/** Each entry names a story state exercised with a visibly mounted component. */
export function verifiedCompositionComponents(
    files: ReadonlySet<string>,
    root: string,
    compositions: Readonly<
        Record<string, readonly string[]>
    > = storyCompositions,
) {
    const components = new Set<string>();
    const statesByFile = new Map<string, Set<string>>();
    for (const [reference, sources] of Object.entries(compositions)) {
        const [story, state] = reference.split('#');
        if (!story || !state || !files.has(resolve(root, story))) {
            continue;
        }

        let states = statesByFile.get(story);
        if (!states) {
            const parsed = ts.createSourceFile(
                story,
                readFileSync(resolve(root, story), 'utf8'),
                ts.ScriptTarget.Latest,
            );

            states = new Set<string>();
            for (const statement of parsed.statements) {
                if (
                    ts.isVariableStatement(statement) &&
                    statement.modifiers?.some(
                        (modifier) =>
                            modifier.kind === ts.SyntaxKind.ExportKeyword,
                    )
                ) {
                    for (const declaration of statement.declarationList
                        .declarations) {
                        if (ts.isIdentifier(declaration.name)) {
                            states.add(declaration.name.text);
                        }
                    }
                }
            }

            statesByFile.set(story, states);
        }

        if (states.has(state)) {
            for (const source of sources) {
                if (files.has(resolve(root, source))) {
                    components.add(source);
                }
            }
        }
    }

    return components;
}

export function missingComponentStories(
    files: ReadonlySet<string>,
    root: string,
) {
    const composedComponents = verifiedCompositionComponents(files, root);
    const missing: string[] = [];
    for (const file of files) {
        const path = relative(root, file).split(sep).join('/');
        const parts = path.split('/');
        if (
            !path.startsWith('src/fsd/') ||
            !parts.includes('ui') ||
            !/\.tsx$/.test(path) ||
            /\.(?:stories|test|spec)\.tsx$/.test(path)
        ) {
            continue;
        }

        const owner = dirname(file);
        if (basename(file, '.tsx') !== basename(owner)) {
            continue;
        }

        const covered = files.has(
            join(owner, basename(owner) + '.stories.tsx'),
        );

        if (!covered && !composedComponents.has(path)) {
            missing.push(path);
        }
    }

    return missing.sort();
}

export function componentRevision(path: string, root: string) {
    const source = readFileSync(resolve(root, path), 'utf8').replaceAll(
        '\r\n',
        '\n',
    );
    const hash = createHash('sha256').update(source);
    // A shared module can style several blocks. Editing it affects each importing component.
    const imports = ts.preProcessFile(source).importedFiles;
    for (const { fileName } of imports) {
        if (fileName.startsWith('.') && fileName.endsWith('.module.css')) {
            const css = readFileSync(
                resolve(root, dirname(path), fileName),
                'utf8',
            );

            hash.update('\0').update(css.replaceAll('\r\n', '\n'));
        }
    }

    return hash.digest('hex').slice(0, 16);
}

export function checkStoryCoverage(
    missing: readonly string[],
    baseline: Readonly<Record<string, string>>,
    revision: (path: string) => string,
) {
    const remaining = new Set(missing);
    const errors = Object.keys(baseline)
        .filter((path) => !remaining.has(path))
        .map((path) => `${path}: remove the resolved web story exception.`);

    for (const path of missing) {
        if (baseline[path] !== revision(path)) {
            errors.push(
                `${path}: add a colocated component or owning composition story.`,
            );
        }
    }

    return errors;
}
