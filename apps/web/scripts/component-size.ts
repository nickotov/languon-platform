/** Count formatted source lines, using the existing component/hook review threshold. */
export function checkComponentSize(
    path: string,
    source: string,
    baseline: Readonly<Record<string, number>>,
): string[] {
    if (!path.startsWith('src/fsd/') || /\.(?:stories|test)\./.test(path)) {
        return [];
    }

    if (!(
        path.endsWith('.tsx') ||
        (path.includes('/hooks/') && path.endsWith('.ts'))
    )) {
        return [];
    }

    const lines = source.trimEnd().split(/\r?\n/).length;
    const limit = baseline[path] ?? 250;
    if (lines > limit) {
        return [
            `Component or hook has ${lines} lines (limit ${limit}). Extract a cohesive responsibility.`,
        ];
    }

    if (baseline[path] && lines <= 250) {
        return ['Remove the retired component size exception.'];
    }

    return [];
}
