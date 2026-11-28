import { useMemo } from 'react';

/** A share secret can rotate independently of its public locator. */
export function useCapabilityScope(secret: string | null | undefined) {
    return useMemo(() => (secret ? crypto.randomUUID() : undefined), [secret]);
}
