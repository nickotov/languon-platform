import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const kinds = new Map([
    ['correction', 'corrections'],
    ['improvement', 'improvements'],
]);
const statusPattern = /^(?:- )?Status:[ \t]*(.+)$/gm;
const acceptancePattern = /\bAC-\d+\b/g;

export async function createRecord(repository, args) {
    const [kind, slug, ...words] = args[0] === '--' ? args.slice(1) : args;
    const folder = kinds.get(kind);
    if (!folder || !slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        throw new Error(
            'Usage: pnpm record:new -- <correction|improvement> <slug> [title]',
        );
    }

    const title = words.join(' ') || slug.replaceAll('-', ' ');
    if (/[\r\n]/.test(title)) {
        throw new Error('Use a single-line record title.');
    }

    // Check every repository-controlled directory on the write path. An exclusive
    // file open protects the leaf, but it still follows symlinked parents.
    for (const directory of [
        join(repository, '.agent'),
        join(repository, '.agent', folder),
    ]) {
        if (!(await lstat(directory)).isDirectory()) {
            throw new Error(
                'Record destination must be a repository directory: ' +
                    relative(repository, directory),
            );
        }
    }

    const template = await readFile(
        join(repository, '.agent/templates', kind.toUpperCase() + '.md'),
        'utf8',
    );
    const target = join(repository, '.agent', folder, slug + '.md');
    const content = template
        .replaceAll('{{DATE}}', new Date().toISOString().slice(0, 10))
        .replaceAll('{{' + kind.toUpperCase() + '_NAME}}', () => title);

    await writeFile(target, content, { flag: 'wx' });

    return relative(repository, target);
}

function withoutFences(text) {
    return text.replace(/^`{3,}[^\n]*\n[\s\S]*?^`{3,}[ \t]*$/gm, '');
}

function acceptanceIds(content) {
    return new Set(content.match(acceptancePattern) ?? []);
}

export function inspectRecord(content, evidence, isFeature = false) {
    const text = withoutFences(content);
    const statuses = [...text.matchAll(statusPattern)];
    const status = statuses[0]?.[1].trim() || 'Unspecified';
    const issues = [];
    const recognizedStatus =
        /^(?:Draft|In progress|Blocked|Complete|Escalated)(?:$|\.$| — .+| \(.+\)$| to feature \d+$)/.test(
            status,
        );

    if (statuses.length !== 1 || !recognizedStatus) {
        issues.push('status');
    }

    const complete = /^Complete\b/.test(status);
    const escalated = /^Escalated\b/.test(status);
    const ids = acceptanceIds(text);
    if (!ids.size) {
        issues.push('acceptance-ids');
    }

    const results = isFeature
        ? evidence
        : text
              .split(
                  /^## (?:Results|Evidence|Evidence and review|Verification results)[ \t]*$/im,
              )[1]
              ?.split(/^##[ \t]+/m, 1)[0];

    if (!isFeature && results === undefined) {
        issues.push('evidence-section');
    }

    if (complete) {
        if (
            results === undefined ||
            !results.trim() ||
            [...ids].some((id) => !acceptanceIds(results).has(id)) ||
            /Map each acceptance ID to changes and evidence/.test(results)
        ) {
            issues.push('completion-evidence');
        }
    }

    return { status, issues, active: !complete && !escalated, escalated };
}

async function recordFiles(repository) {
    const files = [];
    for (const directory of kinds.values()) {
        const parent = join('.agent', directory);
        for (const entry of await readdir(join(repository, parent), {
            withFileTypes: true,
        })) {
            if (entry.isFile() && entry.name.endsWith('.md')) {
                files.push(join(parent, entry.name));
            }
        }
    }

    const features = '.agent/features';
    for (const entry of await readdir(join(repository, features), {
        withFileTypes: true,
    })) {
        if (entry.isDirectory() && /^\d+-/.test(entry.name)) {
            files.push(join(features, entry.name, 'FEATURE.md'));
        }
    }

    return files.sort();
}

export async function collectRecords(repository) {
    const files = await recordFiles(repository);
    const knownFiles = new Set(files);

    return Promise.all(
        files.map(async (path) => {
            const content = await readFile(join(repository, path), 'utf8');
            const isFeature = path.endsWith('/FEATURE.md');
            const evidence = isFeature
                ? await readFile(
                      join(repository, dirname(path), 'EVIDENCE.md'),
                      'utf8',
                  )
                : undefined;
            const record = inspectRecord(content, evidence, isFeature);
            if (record.escalated) {
                const links = [
                    ...content.matchAll(/\]\(([^#)]+)(?:#[^)]*)?\)/g),
                ];
                const successor = links.some(([, target]) => {
                    const linked = relative(
                        repository,
                        resolve(repository, dirname(path), target),
                    );

                    return linked !== path && knownFiles.has(linked);
                });

                if (!successor) {
                    record.issues.push('escalation-successor');
                }
            }

            const digest = createHash('sha256')
                .update(content)
                .update('\0')
                .update(evidence ?? '')
                .digest('hex');

            return { path, digest, ...record };
        }),
    );
}

// An archived record is exempt only while both its text and its evidence match
// the reviewed snapshot. The first edit brings it under the current format.
export function checkRecords(records, baseline) {
    const failures = [];
    for (const { path, digest, issues } of records) {
        if ((baseline[path]?.digest ?? baseline[path]) === digest) {
            continue;
        }

        for (const issue of issues) {
            failures.push(path + ': ' + issue);
        }
    }

    return failures;
}

// Several merged feature specifications retained their pre-merge status. Respect an
// evidenced historical disposition only while the specification and evidence still match.
export function activeRecords(records, baseline) {
    return records.flatMap((record) => {
        if (!record.active) {
            return [];
        }

        const history = baseline[record.path];
        if (history?.digest === record.digest) {
            if (history.disposition === 'Complete') {
                return [];
            }

            if (history.disposition) {
                return [{ ...record, status: history.disposition }];
            }
        }

        return [record];
    });
}

async function main() {
    const [command, ...args] = process.argv.slice(2);
    if (command === 'new') {
        console.log(await createRecord(root, args));

        return;
    }

    if (!['active', 'check'].includes(command) || args.length) {
        throw new Error(
            'Expected active, check, or new with record arguments.',
        );
    }

    const records = await collectRecords(root);
    const baseline = JSON.parse(
        await readFile(
            join(root, 'scripts/work-records-baseline.json'),
            'utf8',
        ),
    );

    if (command === 'active') {
        const branch = spawnSync('git', ['branch', '--show-current'], {
            cwd: root,
            encoding: 'utf8',
        }).stdout?.trim();
        const featureSlug = branch?.match(/^feature\/([a-z0-9-]+)$/u)?.[1];
        const branchRecord =
            featureSlug &&
            records.find(
                ({ path }) =>
                    dirname(path).replace(/^\.agent\/features\/\d+-/u, '') ===
                    featureSlug,
            );

        if (branchRecord) {
            console.log(
                'Current branch record (' +
                    branchRecord.status +
                    ')\t' +
                    branchRecord.path,
            );
        }

        for (const { status, path } of activeRecords(records, baseline)) {
            console.log(status + '\t' + path);
            if (!path.endsWith('/FEATURE.md')) {
                continue;
            }

            const planPath = join(dirname(path), 'EXEC_PLAN.md');
            const plan = await readFile(join(root, planPath), 'utf8').catch(
                (error) => {
                    if (error.code === 'ENOENT') {
                        return '';
                    }

                    throw error;
                },
            );

            for (const [, action] of withoutFences(plan).matchAll(
                /^Outstanding operator action: ([^\r\n]+)$/gm,
            )) {
                console.log(
                    'Outstanding operator action: ' + action + '\t' + planPath,
                );
            }
        }

        return;
    }

    const failures = checkRecords(records, baseline);
    if (failures.length) {
        throw new Error(failures.join('\n'));
    }

    console.log('Validated ' + records.length + ' delivery records.');
}

if (
    process.argv[1] &&
    resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
    main().catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    });
}
