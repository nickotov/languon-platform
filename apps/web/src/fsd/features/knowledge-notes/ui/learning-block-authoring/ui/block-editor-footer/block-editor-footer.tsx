'use client';
import { Button, DialogActions } from '@/fsd/shared/ui';
import type { BlockAuthoringLabels } from '../../block-labels';
import styles from '../../../styles/learning-block-authoring-common.module.css';
export function BlockEditorFooter({
    confirming,
    dirty,
    formId,
    mode,
    canApply = dirty,
    labels,
    keepEditing,
    onClose,
    requestClose,
    onApply,
}: {
    confirming: boolean;
    dirty: boolean;
    formId?: string;
    mode?: 'edit' | 'create' | undefined;
    canApply?: boolean;
    labels: BlockAuthoringLabels;
    keepEditing(): void;
    onClose(): void;
    requestClose(): void;
    onApply?: () => void;
}) {
    const confirmTitle = labels.field(
        mode ? 'Close without applying changes?' : 'Discard changes?',
    );
    const applyLabel = mode
        ? labels.field(mode === 'create' ? 'Add to sheet' : 'Apply to sheet')
        : labels.apply;

    return confirming ? (
        <div
            className={styles.footer}
            key='confirm'
            role='alertdialog'
            aria-label={confirmTitle}
        >
            <div className={styles.footerNote}>
                <strong>{confirmTitle}</strong>
                <p>
                    {labels.field(
                        'Your changes have not been applied to the sheet.',
                    )}
                </p>
            </div>
            <DialogActions className={styles.footerActions}>
                <Button
                    type='button'
                    size='compact'
                    variant='secondary'
                    onClick={keepEditing}
                    autoFocus
                >
                    {labels.field(mode ? 'Keep editing' : 'Continue')}
                </Button>
                <Button
                    type='button'
                    size='compact'
                    variant='danger'
                    onClick={onClose}
                >
                    {labels.field(mode ? 'Discard changes' : 'Discard')}
                </Button>
            </DialogActions>
        </div>
    ) : (
        <div className={styles.footer}>
            {(!mode || dirty) && (
                <p className={styles.footerNote}>
                    {labels.field(
                        dirty
                            ? 'Changes stay in this editor until you apply them.'
                            : 'No changes yet.',
                    )}
                </p>
            )}
            <DialogActions className={styles.footerActions}>
                <Button
                    type='button'
                    size='compact'
                    variant='ghost'
                    onClick={requestClose}
                >
                    {mode ? labels.field('Close') : labels.cancel}
                </Button>
                <Button
                    type={onApply ? 'button' : 'submit'}
                    onClick={onApply}
                    form={formId}
                    size='compact'
                    disabled={!canApply}
                >
                    {applyLabel}
                </Button>
            </DialogActions>
        </div>
    );
}
