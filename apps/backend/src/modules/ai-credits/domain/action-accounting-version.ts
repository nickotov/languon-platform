/** Queued executions pin the accounting protocol used during admission. */
export function hasActionAccountingVersion(
    value: unknown,
): value is { actionAccountingVersion: 1 } {
    return (
        typeof value === 'object' &&
        value !== null &&
        'actionAccountingVersion' in value &&
        value.actionAccountingVersion === 1
    );
}
