'use client';
import { useLibraryInsertPreview } from '../../../hooks/use-library-insert-preview';

import type { LearningBlock } from '@languon/contracts';

import { LearningBlockView } from '@/fsd/entities/learning-blocks';
import { Button, Dialog, InlineAlert } from '@/fsd/shared/ui';
import { useI18n } from '@/fsd/shared/i18n';
import type { KnowledgeLibraryContext } from '../../../api/library-copy-api';

import { LibraryItemPicker } from '../library-item-picker/library-item-picker';
import { type LibraryLabels } from '../library-labels';
import { localizedBlockLabels } from '../../learning-block-authoring/block-locales';
import styles from '../../styles/library-copy-common.module.css';

export function InsertDialog({
    context,
    labels,
    onClose,
    onInsert,
    disabled,
}: {
    context: KnowledgeLibraryContext;
    labels: LibraryLabels;
    onClose(): void;
    onInsert(block: LearningBlock): boolean;
    disabled: boolean;
}) {
    const { locale } = useI18n();
    const viewLabels = localizedBlockLabels(locale).view;
    const { requestWithSession } = context;
    const {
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
    } = useLibraryInsertPreview(context, disabled, onInsert, onClose);

    return (
        <Dialog
            open
            onClose={onClose}
            title={labels.insert}
            closeLabel={labels.cancel}
            size='large'
        >
            <div className={styles.form}>
                <label>
                    {labels.select}
                    <select value={kind} onChange={chooseKind} disabled={busy}>
                        <option value='dictionary'>{labels.dictionary}</option>
                        <option value='text'>{labels.text}</option>
                    </select>
                </label>
                <LibraryItemPicker
                    key={kind}
                    kind={kind}
                    request={requestWithSession}
                    labels={labels}
                    onSelect={setItem}
                />
                {kind === 'dictionary' && (
                    <fieldset className={styles.entries} disabled={busy}>
                        <legend>{labels.selected}</legend>
                        {cards.map((card) => (
                            <label key={card.id} className={styles.entry}>
                                <input
                                    type='checkbox'
                                    value={card.id}
                                    checked={selected.includes(card.id)}
                                    onChange={select}
                                />
                                {card.values.source} — {card.values.translation}
                            </label>
                        ))}
                    </fieldset>
                )}
                {hasMore && (
                    <Button type='button' onClick={more} disabled={busy}>
                        {labels.more}
                    </Button>
                )}
                <Button
                    type='button'
                    variant='secondary'
                    loading={busy}
                    onClick={prepare}
                    disabled={!item || disabled}
                >
                    {labels.preview}
                </Button>
                {preview && (
                    <div className={styles.preview}>
                        <LearningBlockView
                            block={preview}
                            labels={viewLabels}
                        />
                        <Button
                            type='button'
                            onClick={insert}
                            disabled={disabled}
                        >
                            {labels.insertSelected}
                        </Button>
                    </div>
                )}
                {error && (
                    <InlineAlert tone='error'>{labels.error}</InlineAlert>
                )}
            </div>
        </Dialog>
    );
}
