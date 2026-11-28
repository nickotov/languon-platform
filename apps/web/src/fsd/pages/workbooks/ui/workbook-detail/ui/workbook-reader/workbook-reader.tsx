import { useWorkbookReader } from '../../../../hooks/use-workbook-reader';

import type { Workbook } from '@languon/contracts';

import { LearningNote } from '../../../learning-note/learning-note';
import type { WorkbookLabels } from '@/fsd/features/workbooks';
import { Button, InlineAlert, LoadingState } from '@/fsd/shared/ui';
import styles from '../../../styles/workbook-layout-common.module.css';

export function WorkbookReader({
    workbook,
    selectedId,
    onSelect,
    labels,
}: {
    workbook: Workbook;
    selectedId: string | null;
    onSelect: (id: string) => void;
    labels: WorkbookLabels;
}) {
    const { index, notes, selected, query } = useWorkbookReader(
        workbook,
        selectedId,
    );

    function previous() {
        const note = notes[index - 1];
        if (note) {
            onSelect(note.id);
        }
    }

    function next() {
        const note = notes[index + 1];
        if (note) {
            onSelect(note.id);
        }
    }

    if (!selected) {
        return null;
    }

    return (
        <section className={styles.panel}>
            <nav className={styles.actions}>
                <Button
                    variant='secondary'
                    disabled={index === 0}
                    onClick={previous}
                >
                    {labels.previous}
                </Button>
                <Button
                    variant='secondary'
                    disabled={index === notes.length - 1}
                    onClick={next}
                >
                    {labels.next}
                </Button>
            </nav>
            <h2 dir='auto'>{selected.title}</h2>
            {query.isPending && <LoadingState>{labels.loading}</LoadingState>}
            {query.isError && (
                <InlineAlert tone='error'>{labels.error}</InlineAlert>
            )}
            {query.data && <LearningNote note={query.data} />}
        </section>
    );
}
