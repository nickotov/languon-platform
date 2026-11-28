import { format, resolveConfig } from 'prettier';
import {
    lstat,
    mkdir,
    mkdtemp,
    readdir,
    rename,
    rm,
    rmdir,
    writeFile,
} from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const moduleRoot = fileURLToPath(
    new URL('../apps/backend/src/modules/', import.meta.url),
);
const slugPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;

function requireSlug(value) {
    if (!slugPattern.test(value ?? '') || value.length > 72) {
        throw new Error(
            'Use a lowercase kebab-case module and use-case name of up to 72 characters.',
        );
    }
}

function useCaseFiles(module, operation) {
    const name = operation
        .split('-')
        .map((word) => word[0].toUpperCase() + word.slice(1))
        .join('');
    const method = name[0].toLowerCase() + name.slice(1);

    return {
        [`application/use-cases/${operation}.ts`]: `export interface ${name}Port {
    execute(actorId: string, id: string): Promise<{ id: string }>;
}

export function ${method}(store: ${name}Port, actorId: string, id: string) {
    return store.execute(actorId, id);
}
`,
        [`interface/http/${operation}-contract.ts`]: `import { z } from 'zod';

export const ${name}Params = z.object({ id: z.uuid() });
export const ${name}Response = z.object({ id: z.uuid() });
`,
        [`interface/http/${operation}.routes.ts`]: `import { createRoute } from '@hono/zod-openapi';
import type { Context } from 'hono';
import { createModuleApp } from '../../../../interface/http/module-app';
import { ${method}, type ${name}Port } from '../../application/use-cases/${operation}';
import { ${name}Params, ${name}Response } from './${operation}-contract';

export function create${name}Routes(store: ${name}Port, requireActor: (context: Context) => Promise<string>) {
    const app = createModuleApp();
    app.openapi(createRoute({
        method: 'get',
        path: '/${module}/${operation}/{id}',
        request: { params: ${name}Params },
        responses: { 200: { description: 'Result', content: { 'application/json': { schema: ${name}Response } } } },
    }), async (context) => {
        const actorId = await requireActor(context);
        const result = await ${method}(store, actorId, context.req.valid('param').id);
        return context.json(${name}Response.parse(result), 200);
    });

    return app;
}
`,
        [`application/use-cases/${operation}.test.ts`]: `import { expect, it, vi } from 'vitest';
import { ${method} } from './${operation}';

it('passes the authenticated actor and requested identifier to the store', async () => {
    const store = { execute: vi.fn(async (_actorId: string, id: string) => ({ id })) };
    expect(await ${method}(store, 'actor', 'resource')).toEqual({ id: 'resource' });
    expect(store.execute).toHaveBeenCalledWith('actor', 'resource');
});
`,
    };
}

// Check every existing directory before an exclusive write, so a symlink cannot redirect scaffolding outside the module.
async function prepareParents(root, parent, createdDirectories) {
    let directory = root;
    for (const segment of relative(root, parent).split('/').filter(Boolean)) {
        directory = join(directory, segment);
        try {
            await mkdir(directory);
            createdDirectories.push(directory);
        } catch (error) {
            if (
                error.code !== 'EEXIST' ||
                !(await lstat(directory)).isDirectory()
            ) {
                throw error;
            }
        }
    }
}

export async function scaffoldBackend(
    kind,
    module,
    operation,
    root = moduleRoot,
) {
    requireSlug(module);
    requireSlug(operation);
    if (!['module', 'use-case'].includes(kind)) {
        throw new Error(
            'Usage: pnpm backend:scaffold -- <module|use-case> <module-name> <operation-name>',
        );
    }

    const destination = join(root, module);
    const files = useCaseFiles(module, operation);
    const name = operation
        .split('-')
        .map((word) => word[0].toUpperCase() + word.slice(1))
        .join('');
    const newModule = kind === 'module';
    if (newModule) {
        files['index.ts'] =
            `export type { ${name}Port } from './application/use-cases/${operation}';\n`;

        files['composition.ts'] =
            `export { create${name}Routes } from './interface/http/${operation}.routes';\n`;

        files['README.md'] =
            `# ${module}\n\nPublic contracts live in index.ts. Compose the HTTP operation in composition.ts with the module store and the application’s authentication policy.\n`;
    } else if (!(await lstat(destination)).isDirectory()) {
        throw new Error('The existing module must be a directory.');
    }

    const formatterOptions = await resolveConfig(join(root, 'index.ts'));
    const directory = newModule
        ? await mkdtemp(join(root, '.scaffold-'))
        : destination;
    const createdFiles = [];
    const createdDirectories = [];
    try {
        for (const [file, contents] of Object.entries(files)) {
            const output = join(directory, file);
            await prepareParents(
                directory,
                dirname(output),
                createdDirectories,
            );

            await writeFile(
                output,
                await format(contents, {
                    ...formatterOptions,
                    filepath: output,
                }),
                { flag: 'wx' },
            );

            createdFiles.push(output);
        }

        if (newModule) {
            // mkdir claims the name exclusively, including against a concurrent generator.
            await mkdir(destination);
            try {
                await rename(directory, destination);
            } catch (error) {
                await rmdir(destination);

                throw error;
            }
        }
    } catch (error) {
        if (newModule) {
            await rm(directory, { recursive: true, force: true });
        } else {
            for (const file of createdFiles.reverse()) {
                await rm(file);
            }

            for (const child of createdDirectories.reverse()) {
                if (!(await readdir(child)).length) {
                    await rmdir(child);
                }
            }
        }

        throw error;
    }

    return Object.keys(files);
}

if (import.meta.main) {
    const args = process.argv.slice(2).filter((value) => value !== '--');
    if (args.length !== 3) {
        throw new Error(
            'Usage: pnpm backend:scaffold -- <module|use-case> <module-name> <operation-name>',
        );
    }

    const files = await scaffoldBackend(...args);
    console.log(
        `Created ${files.length} files in ${args[1]}. Adapt the example contract and supply authorization in composition before mounting it.`,
    );
}
