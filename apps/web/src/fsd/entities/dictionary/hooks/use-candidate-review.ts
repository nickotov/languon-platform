'use client';

import type { DictionaryGenerationField } from '@languon/contracts';
import { useState } from 'react';

import type { CandidateDraft } from '../lib/candidate-review';

type Failure = { rowIndex: number; retryable: boolean };

export function useCandidateReview(
    jobId: string | undefined,
    readProposal: () =>
        | { drafts: readonly CandidateDraft[]; failures: readonly Failure[] }
        | null
        | undefined,
) {
    const [initialized, setInitialized] = useState<string>();
    const [drafts, setDrafts] = useState<readonly CandidateDraft[]>([]);
    const [selectedRows, setSelectedRows] = useState(new Set<number>());
    const [selectedFailures, setSelectedFailures] = useState(new Set<number>());

    // A refreshed proposal for the same job must preserve local edits.
    const proposal =
        jobId && jobId !== initialized ? readProposal() : undefined;

    if (proposal) {
        const { drafts: rows, failures } = proposal;
        setInitialized(jobId);
        setDrafts(rows);
        setSelectedRows(new Set(rows.map((row) => row.rowIndex)));
        setSelectedFailures(
            new Set(
                failures
                    .filter((row) => row.retryable)
                    .map((row) => row.rowIndex),
            ),
        );
    }

    function updateCandidate(
        rowIndex: number,
        field: DictionaryGenerationField,
        value: string,
    ) {
        const required = field === 'source' || field === 'translation';
        const next = required || value.trim() ? value : null;

        setDrafts((current) =>
            current.map((draft) => {
                if (draft.rowIndex !== rowIndex) {
                    return draft;
                }

                const { candidate } = draft;

                return {
                    ...draft,
                    candidate: {
                        ...candidate,
                        values: { ...candidate.values, [field]: next },
                    },
                };
            }),
        );
    }

    function selectCandidate(rowIndex: number, selected: boolean) {
        setSelectedRows((current) => toggledSet(current, rowIndex, selected));
    }

    function selectFailure(rowIndex: number, selected: boolean) {
        setSelectedFailures((current) =>
            toggledSet(current, rowIndex, selected),
        );
    }

    function removeCandidate(rowIndex: number) {
        setDrafts((current) =>
            current.filter((row) => row.rowIndex !== rowIndex),
        );

        selectCandidate(rowIndex, false);
    }

    const selectedDrafts = drafts.filter((row) =>
        selectedRows.has(row.rowIndex),
    );
    const canCommit =
        selectedDrafts.length > 0 &&
        selectedDrafts.every(
            ({ candidate }) =>
                candidate.values.source.trim() &&
                candidate.values.translation.trim(),
        );

    return {
        drafts,
        selectedRows,
        selectedFailures,
        selectedDrafts,
        canCommit,
        updateCandidate,
        selectCandidate,
        selectFailure,
        removeCandidate,
    };
}

function toggledSet(
    current: ReadonlySet<number>,
    value: number,
    included: boolean,
) {
    const next = new Set(current);

    if (included) {
        next.add(value);
    } else {
        next.delete(value);
    }

    return next;
}
