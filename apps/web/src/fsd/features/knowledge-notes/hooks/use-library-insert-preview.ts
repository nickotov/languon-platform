import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import type {
    DictionaryCard,
    DictionarySummary,
    LearningBlock,
} from '@languon/contracts';
import { dictionaryApi } from '@/fsd/entities/dictionary';
import { textsApi } from '@/fsd/entities/texts';

import type { KnowledgeLibraryContext } from '../api/library-copy-api';
import {
    vocabularyLibraryBlock,
    textLibraryBlock,
} from '../lib/library-block-content';
import { type LibraryItem } from '../ui/library-copy/library-item-picker/library-item-picker';

export function useLibraryInsertPreview(
    context: KnowledgeLibraryContext,
    disabled: boolean,
    onInsert: (block: LearningBlock) => boolean,
    onClose: () => void,
) {
    const { requestWithSession } = context;
    const generation = useRef(0);
    const [kind, setKind] = useState<'dictionary' | 'text'>('dictionary');
    const [item, setItem] = useState<LibraryItem | null>(null);
    const [cards, setCards] = useState<DictionaryCard[]>([]);
    const [dictionary, setDictionary] = useState<DictionarySummary | null>(
        null,
    );
    const [selected, setSelected] = useState<string[]>([]);
    const [cursor, setCursor] = useState<string | null>(null);
    const [preview, setPreview] = useState<LearningBlock | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(false);
    useEffect(() => {
        const controller = new AbortController();
        generation.current += 1;
        setCards([]);
        setPreview(null);
        setSelected([]);
        setError(false);
        setCursor(null);
        setBusy(false);
        if (!item || kind !== 'dictionary') {
            return;
        }

        setBusy(true);
        void Promise.all([
            requestWithSession((token) =>
                dictionaryApi.readDictionary(token, item.id, controller.signal),
            ),
            requestWithSession((token) =>
                dictionaryApi.listCards(
                    token,
                    item.id,
                    { limit: 100 },
                    controller.signal,
                ),
            ),
        ])
            .then(([owner, result]) => {
                if (controller.signal.aborted) {
                    return;
                }

                if (
                    owner.dictionary.version !== result.dictionaryVersion ||
                    owner.dictionary.settings.version !== result.settingsVersion
                ) {
                    throw new Error('Dictionary changed.');
                }

                setDictionary(owner.dictionary);
                setCards(result.data);
                setCursor(result.nextCursor);
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setError(true);
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setBusy(false);
                }
            });

        return () => controller.abort();
    }, [item, kind, requestWithSession]);

    function chooseKind(event: ChangeEvent<HTMLSelectElement>) {
        setKind(event.target.value as 'dictionary' | 'text');
        setItem(null);
        setPreview(null);
    }

    function select(event: ChangeEvent<HTMLInputElement>) {
        const id = event.target.value;
        const checked = event.target.checked;
        setPreview(null);
        setSelected((current) =>
            checked
                ? [...current, id]
                : current.filter((value) => value !== id),
        );
    }

    async function more() {
        if (!item || !cursor || !dictionary || busy) {
            return;
        }

        setBusy(true);
        setError(false);
        const epoch = generation.current;
        try {
            const result = await requestWithSession((token) =>
                dictionaryApi.listCards(token, item.id, { limit: 100, cursor }),
            );

            if (
                result.dictionaryVersion !== dictionary.version ||
                result.settingsVersion !== dictionary.settingsVersion
            ) {
                throw new Error('Dictionary changed.');
            }

            if (epoch !== generation.current) {
                return;
            }

            setCards((current) => [...current, ...result.data]);
            setCursor(result.nextCursor);
        } catch {
            setError(true);
            setPreview(null);
        } finally {
            setBusy(false);
        }
    }

    async function prepare() {
        if (!item || busy || disabled) {
            return;
        }

        setBusy(true);
        setError(false);
        const epoch = generation.current;
        try {
            if (kind === 'dictionary') {
                if (!dictionary) {
                    throw new Error('Dictionary unavailable.');
                }

                setPreview(
                    vocabularyLibraryBlock(
                        dictionary,
                        cards.filter((card) => selected.includes(card.id)),
                    ),
                );
            } else {
                const result = await requestWithSession((token) =>
                    textsApi.getText(token, item.id),
                );

                if (epoch !== generation.current) {
                    return;
                }

                setPreview(textLibraryBlock(result.text));
            }
        } catch {
            setError(true);
            setPreview(null);
        } finally {
            setBusy(false);
        }
    }

    function insert() {
        if (preview && !disabled && onInsert(preview)) {
            onClose();
        } else {
            setError(true);
        }
    }

    const hasMore = cursor !== null;

    return {
        kind,
        item,
        setItem,
        cards,
        selected,
        preview,
        busy,
        error,
        chooseKind,
        select,
        more,
        prepare,
        insert,
        hasMore,
    };
}
