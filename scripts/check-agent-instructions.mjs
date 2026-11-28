import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { access, glob, readFile } from 'node:fs/promises';
import {
    basename,
    dirname,
    isAbsolute,
    normalize,
    relative,
    resolve,
    sep,
} from 'node:path';
import { fileURLToPath } from 'node:url';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { parse } from 'smol-toml';

// The project's reviewed role configurations use these Codex spawn model IDs.
const roleModels = new Set([
    'gpt-6.2-sol',
    'gpt-6.2-astra',
    'gpt-6.1-terra',
    'gpt-6-luna',
]);
const effortLevels = new Set([
    'low',
    'medium',
    'high',
    'xhigh',
    'max',
    'ultra',
]);

export function validateRole(source, path) {
    const role = parse(source);
    const expectedName = basename(path, '.toml');
    if (role.name !== expectedName || !/^[a-z][a-z0-9-]*$/.test(role.name)) {
        throw new Error(path + ': role name must match its filename');
    }

    if (
        !roleModels.has(role.model) ||
        !effortLevels.has(role.model_reasoning_effort)
    ) {
        throw new Error(path + ': unreviewed model or reasoning effort');
    }

    // Only the verification role writes delegated tests and local test artifacts.
    const expectedSandbox =
        role.name === 'tester' ? 'workspace-write' : 'read-only';

    if (role.sandbox_mode !== expectedSandbox) {
        throw new Error(path + ': expected role sandbox ' + expectedSandbox);
    }

    for (const key of ['description', 'developer_instructions']) {
        if (typeof role[key] !== 'string' || !role[key].trim()) {
            throw new Error(path + ': missing ' + key);
        }
    }

    return role;
}

function localLinks(node, links) {
    if (['link', 'image', 'definition'].includes(node.type)) {
        const [target] = node.url.split(/[?#]/, 1);
        if (target && !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) {
            links.add(decodeURIComponent(target));
        }
    }

    for (const child of node.children ?? []) {
        localLinks(child, links);
    }
}

async function resolveLink(repository, path, target) {
    const resolved = resolve(dirname(resolve(repository, path)), target);
    const local = relative(repository, resolved);
    if (
        local === '..' ||
        local.startsWith('..' + sep) ||
        isAbsolute(local) ||
        isAbsolute(target)
    ) {
        throw new Error(path + ': link outside the repository: ' + target);
    }

    try {
        await access(resolved);
    } catch {
        throw new Error(path + ': missing link target ' + target);
    }
}

export async function checkMarkdown(repository, path) {
    const tree = fromMarkdown(
        await readFile(resolve(repository, path), 'utf8'),
    );
    const links = new Set();
    localLinks(tree, links);
    for (const target of links) {
        await resolveLink(repository, path, target);
    }
}

const entryWordLimits = new Map([
    ['AGENTS.md', 1000],
    ['.agents/skills/ai-provider-model-onboarding/SKILL.md', 400],
    ['.agents/skills/design-brief/SKILL.md', 400],
    ['.agents/skills/web-dev-panel/SKILL.md', 400],
]);

export function checkInstructionBudget(path, source) {
    const limit = entryWordLimits.get(path);
    const words = source.match(/\S+/g)?.length ?? 0;
    if (limit !== undefined && words > limit) {
        throw new Error(
            path +
                ': entry exceeds ' +
                limit +
                ' words; move conditional detail into its owning reference',
        );
    }
}

function repositoryInstructionPaths(repository) {
    // Include new untracked workspaces while excluding ignored dependencies,
    // generated directories and tracked paths removed from the working tree.
    const output = execFileSync(
        'git',
        [
            'ls-files',
            '-z',
            '--cached',
            '--others',
            '--exclude-standard',
            '--',
            ':(glob)**/AGENTS.md',
        ],
        { cwd: repository, encoding: 'utf8' },
    );

    return output
        .split('\0')
        .filter((path) => path && existsSync(resolve(repository, path)));
}

export function checkRoutingTable(source, paths) {
    const lines = source.split(/\r?\n/);
    const routes = new Map();
    // Read Markdown paragraphs only. Examples inside fenced code are not routes.
    for (const node of fromMarkdown(source).children) {
        if (node.type !== 'paragraph') {
            continue;
        }

        const rows = lines.slice(
            node.position.start.line - 1,
            node.position.end.line,
        );

        for (const row of rows) {
            const match = /^\s*\|\s*`([^`]+)\/\*\*`\s*\|/.exec(row);
            if (!match) {
                continue;
            }

            const targets = new Set();
            localLinks(fromMarkdown(row), targets);
            routes.set(
                match[1],
                new Set([...targets].map((target) => normalize(target))),
            );
        }
    }

    for (const path of paths) {
        if (path !== 'AGENTS.md' && !routes.get(dirname(path))?.has(path)) {
            throw new Error(
                'AGENTS.md: add a path-table row for ' +
                    dirname(path) +
                    '/** linking to ' +
                    path,
            );
        }
    }
}

export async function checkInstructions(repository) {
    let count = 0;
    const paths = repositoryInstructionPaths(repository);
    const rootSource = await readFile(resolve(repository, 'AGENTS.md'), 'utf8');
    checkRoutingTable(rootSource, paths);

    const patterns = [...paths, '.agent/*.md', '.agents/skills/**/*.md'];
    for await (const file of glob(patterns, { cwd: repository })) {
        await checkMarkdown(repository, file);
        if (entryWordLimits.has(file)) {
            checkInstructionBudget(
                file,
                await readFile(resolve(repository, file), 'utf8'),
            );
        }

        count++;
    }

    let roles = 0;
    for await (const path of glob('.codex/agents/*.toml', {
        cwd: repository,
    })) {
        const role = validateRole(
            await readFile(resolve(repository, path), 'utf8'),
            path,
        );

        // Roles name repository skill paths relative to the working directory.
        for (const [target] of role.developer_instructions.matchAll(
            /\.agents\/skills\/[a-z0-9-]+\/SKILL\.md/g,
        )) {
            await resolveLink(repository, 'AGENTS.md', target);
        }

        roles++;
    }

    if (!roles) {
        throw new Error('No repository agent roles found.');
    }

    return { count, roles };
}

if (
    process.argv[1] &&
    resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
    const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
    checkInstructions(root)
        .then(({ count, roles }) => {
            console.log(
                'Validated local links in ' +
                    count +
                    ' documents and ' +
                    roles +
                    ' agent roles.',
            );
        })
        .catch((error) => {
            console.error(error.message);
            process.exitCode = 1;
        });
}
