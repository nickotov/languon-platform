import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { posix } from 'node:path';
import ts from 'typescript';
import compositions from './story-compositions.json' with { type: 'json' };

function gitPaths(...args) {
    return execFileSync('git', [...args, '-z', '--', 'src'], {
        encoding: 'utf8',
    })
        .split('\0')
        .filter(Boolean);
}

function styles(path) {
    if (!path.startsWith('src/') || !existsSync(path)) {
        return [];
    }

    const source = readFileSync(path, 'utf8');

    return ts
        .preProcessFile(source)
        .importedFiles.flatMap(({ fileName }) =>
            fileName.startsWith('.') && fileName.endsWith('.module.css')
                ? [posix.join(posix.dirname(path), fileName)]
                : [],
        );
}

export function selectStories(
    entries,
    paths,
    owners = compositions,
    stylesFor = styles,
) {
    const changed = new Set(paths);
    const unmatched = new Set(paths);
    const ids = [];
    const css = new Map();
    const checkStyles = paths.some((path) => path.endsWith('.module.css'));

    for (const [id, entry] of Object.entries(entries)) {
        if (entry.type !== 'story') {
            continue;
        }

        const story = posix.normalize(entry.importPath);
        const component = entry.componentPath
            ? posix.normalize(entry.componentPath)
            : story.replace(/\.stories\.tsx?$/, '.tsx');
        const sources = [
            story,
            component,
            ...(owners[story + '#' + entry.exportName] ?? []),
        ];
        const targets = new Set(sources);

        if (checkStyles) {
            for (const path of sources) {
                if (!css.has(path)) {
                    css.set(path, stylesFor(path));
                }

                for (const file of css.get(path)) {
                    targets.add(file);
                }
            }
        }

        const matches = [...targets].filter((path) => changed.has(path));
        if (matches.length) {
            ids.push(id);
        }

        for (const path of matches) {
            unmatched.delete(path);
        }
    }

    return { ids, unmatched: [...unmatched] };
}

export function captureIds(entries, args) {
    if (args.length && args[0] !== '--base') {
        return [...new Set(args)];
    }

    if (args.length && (args.length !== 2 || args[1].startsWith('-'))) {
        throw new Error('Expected --base <git-ref>');
    }

    const paths = [
        ...gitPaths('diff', '--relative', '--name-only', args[1] ?? 'HEAD'),
        ...gitPaths('ls-files', '--others', '--exclude-standard'),
    ];
    const { ids, unmatched } = selectStories(entries, paths);

    if (unmatched.length) {
        console.warn(
            'Check these paths manually and supply relevant story IDs:',
            unmatched,
        );
    }

    if (!ids.length) {
        throw new Error(
            'No matching stories. Specify story IDs or --base <git-ref>.',
        );
    }

    return ids;
}
