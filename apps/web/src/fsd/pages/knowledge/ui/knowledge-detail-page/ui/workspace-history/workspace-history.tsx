import { useWorkspaceHistory } from '../../../../hooks/use-workspace-history';

import { useI18n } from '@/fsd/shared/i18n';
import {
    Button,
    Dialog,
    DialogActions,
    InlineAlert,
    LoadingState,
} from '@/fsd/shared/ui';
import { NotePreview } from '../note-preview/note-preview';
import styles from '../../../styles/knowledge-detail-page-common.module.css';

export function WorkspaceHistory({
    noteId,
    open,
    publishedVersion,
    onClose,
    onBeforeRestore,
    onRestored,
}: {
    noteId: string;
    open: boolean;
    publishedVersion: number;
    onClose(): void;
    onBeforeRestore(): Promise<unknown>;
    onRestored(): Promise<void>;
}) {
    const { t, formatDate } = useI18n();
    const { history, revisions, selected, busy, error, select, restore } =
        useWorkspaceHistory(
            noteId,
            open,
            publishedVersion,
            onBeforeRestore,
            onRestored,
            onClose,
        );

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title={t('knowledge.history')}
            closeLabel={t('knowledge.cancel')}
            size='large'
            dismissible={!busy}
            footer={
                <DialogActions>
                    <Button variant='secondary' onClick={onClose}>
                        {t('knowledge.cancel')}
                    </Button>
                    <Button
                        disabled={
                            !selected || selected.version === publishedVersion
                        }
                        loading={busy}
                        onClick={restore}
                    >
                        {t('knowledge.restore')}
                    </Button>
                </DialogActions>
            }
        >
            <p className={styles.description}>{t('knowledge.restoreHelp')}</p>
            {history.isPending && (
                <LoadingState>{t('knowledge.loading')}</LoadingState>
            )}
            {history.isError && (
                <InlineAlert tone='error'>
                    {t('knowledge.historyError')}
                </InlineAlert>
            )}
            {history.isSuccess && (
                <>
                    <div className={styles.revisions}>
                        {revisions.map((revision) => (
                            <RevisionButton
                                key={revision.version}
                                version={revision.version}
                                createdAt={revision.createdAt}
                                selected={
                                    revision.version === selected?.version
                                }
                                onSelect={select}
                                label={t('knowledge.revision', {
                                    version: revision.version,
                                })}
                                date={formatDate(revision.createdAt)}
                            />
                        ))}
                    </div>
                    {selected && <NotePreview content={selected.content} />}
                </>
            )}
            {error && (
                <InlineAlert tone='error'>
                    {t('knowledge.saveError')}
                </InlineAlert>
            )}
        </Dialog>
    );
}

function RevisionButton({
    version,
    selected,
    onSelect,
    label,
    date,
}: {
    version: number;
    createdAt: string;
    selected: boolean;
    onSelect(version: number): void;
    label: string;
    date: string;
}) {
    function select() {
        onSelect(version);
    }

    return (
        <Button variant={selected ? 'primary' : 'secondary'} onClick={select}>
            {label} · {date}
        </Button>
    );
}
