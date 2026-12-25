import { useEffect, useMemo, useState } from 'react';
import type {
    NavigationResource,
    NavigationResourceKind,
} from '@languon/contracts';
import { useShellNavigation } from '../model/navigation-context';

type Order = Partial<Record<NavigationResourceKind, string[]>>;

export function useShortcutOrder(owner: string | null) {
    const [order, setOrder] = useState<Order>({});
    useEffect(() => setOrder({}), [owner]);

    return { order, setOrder };
}

// Only IDs survive a refresh. Titles, access, pin state and membership always
// come from the current response. A newly opened item goes just below pins.
export function orderShortcuts(
    items: readonly NavigationResource[],
    previous: readonly string[],
    currentId?: string,
) {
    const rank = (item: NavigationResource) => {
        const index = previous.indexOf(item.id);
        if (index !== -1) {
            return index;
        }

        return item.id === currentId && previous.length ? -1 : previous.length;
    };

    return [...items].sort(
        (a, b) => Number(b.pinned) - Number(a.pinned) || rank(a) - rank(b),
    );
}

export function useShortcuts(
    kind: NavigationResourceKind,
    resources: NavigationResource[] | undefined,
    currentId: string | undefined,
    filtered: boolean,
) {
    const { order, setOrder } = useShellNavigation();
    const previous = order[kind];
    const items = useMemo(
        () =>
            filtered
                ? (resources?.slice(0, 8) ?? [])
                : orderShortcuts(
                      resources?.slice(0, 5) ?? [],
                      previous ?? [],
                      currentId,
                  ),
        [filtered, resources, previous, currentId],
    );

    useEffect(() => {
        if (
            filtered ||
            !resources ||
            ((previous?.length ?? 0) === items.length &&
                items.every((item, i) => item.id === previous?.[i]))
        ) {
            return;
        }

        setOrder((state) => ({
            ...state,
            [kind]: items.map((item) => item.id),
        }));
    }, [items, previous, filtered, resources, kind, setOrder]);

    return items;
}
