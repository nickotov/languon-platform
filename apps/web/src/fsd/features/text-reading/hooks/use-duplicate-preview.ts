import { useEffect, useState } from 'react';
import type { DictionaryCard } from '@languon/contracts';
import { dictionaryApi } from '@/fsd/entities/dictionary';
import type { RequestWithTextSession } from '@/fsd/entities/texts';

const normalize = (value: string) =>
    value.normalize('NFKC').trim().toLocaleLowerCase('und');

export function useDuplicatePreview(
    dictionaryId: string,
    term: string,
    requestWithSession?: RequestWithTextSession,
) {
    const [card, setCard] = useState<DictionaryCard | null>(null);
    const [loading, setLoading] = useState(true);
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        const control = new AbortController();
        setLoading(true);
        setCard(null);
        const load = async () => {
            try {
                if (!requestWithSession) {
                    return;
                }

                let cursor: string | undefined;
                do {
                    const response = await requestWithSession((token) =>
                        dictionaryApi.listCards(
                            token,
                            dictionaryId,
                            {
                                search: term,
                                limit: 100,
                                lifecycle: 'active',
                                ...(cursor ? { cursor } : {}),
                            },
                            control.signal,
                        ),
                    );

                    if (control.signal.aborted) {
                        return;
                    }

                    const found = response.data.find(
                        (candidate) =>
                            normalize(candidate.values.source) ===
                            normalize(term),
                    );

                    if (found) {
                        setCard(found);

                        return;
                    }

                    cursor = response.nextCursor ?? undefined;
                } while (cursor);
            } catch {
                /* Keep confirmation available; preview has an explicit retry. */
            } finally {
                if (!control.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        void load();

        return () => control.abort();
    }, [dictionaryId, term, requestWithSession, attempt]);

    function retry() {
        setAttempt((value) => value + 1);
    }

    return { card, loading, retry };
}
