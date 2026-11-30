'use client';

import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { LearningBlock } from '@languon/contracts';

/** Compare entered values before validation so incomplete work also gets discard protection. */
export function useBlockDraftChanges(
    form: RefObject<HTMLFormElement | null>,
    original: RefObject<LearningBlock | undefined>,
    compareValues: boolean,
    isNew: boolean,
) {
    const [dirty, setDirty] = useState(isNew && !compareValues);
    const [revision, setRevision] = useState(0);
    const baseline = useRef<string | undefined>(undefined);

    useLayoutEffect(() => {
        if (!compareValues || !form.current) {
            return;
        }

        const data = new FormData(form.current);
        const values = Array.from(data.entries()).filter(
            (entry) => typeof entry[1] === 'string',
        );
        const audio =
            original.current?.type === 'audio' ? original.current : null;
        const snapshot = JSON.stringify([
            values,
            audio?.assetId,
            audio?.transcript?.language,
        ]);

        baseline.current ??= snapshot;
        setDirty(snapshot !== baseline.current);
    }, [compareValues, form, original, revision]);

    function markChanged() {
        if (!compareValues) {
            setDirty(true);
        }

        // Rows, answer formats and source choices can mount controls during this commit.
        setRevision((value) => value + 1);
    }

    return { dirty, markChanged };
}
