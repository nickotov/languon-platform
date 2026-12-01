import {
    Copy,
    ExternalLink,
    RotateCcw,
    TextCursorInput,
    X,
} from 'lucide-react';
import { Button, IconButton } from '@/fsd/shared/ui';
import { useI18n } from '@/fsd/shared/i18n';
import type { useApplyContentProposal } from '../../../hooks/use-apply-content-proposal';
import { contentProposalLabels } from '../../../lib/content-proposal-labels';
import styles from './content-proposal-actions.module.css';

export function ContentProposalActions({
    application,
    disabled,
    canAskAgain,
    applyLabel,
    dismiss,
    askAgain,
    showInSheet,
    openReview,
}: {
    application: ReturnType<typeof useApplyContentProposal>;
    disabled: boolean;
    canAskAgain: boolean;
    applyLabel: string;
    dismiss(): void;
    askAgain(): void;
    showInSheet(): void;
    openReview(): void;
}) {
    const { locale } = useI18n();
    const labels = contentProposalLabels(locale);
    const {
        busy,
        error,
        wrongBranch,
        isApplied,
        isStale,
        canApply,
        canInsertAtCursor,
        apply,
        addAtCursor,
        addSeparately,
    } = application;

    return (
        <footer className={styles.footer}>
            <Button size='compact' onClick={openReview}>
                {labels.review}
            </Button>
            {canApply && (
                <Button
                    type='button'
                    size='compact'
                    variant='secondary'
                    onClick={apply}
                    disabled={disabled}
                    loading={busy}
                    leadingIcon={
                        error ? (
                            <RotateCcw size={14} aria-hidden='true' />
                        ) : undefined
                    }
                >
                    {applyLabel}
                </Button>
            )}
            {canInsertAtCursor && (
                <IconButton
                    label={labels.addAtCursor}
                    size='compact'
                    variant='ghost'
                    onClick={addAtCursor}
                    disabled={disabled || busy}
                >
                    <TextCursorInput size={16} aria-hidden />
                </IconButton>
            )}
            {!isApplied && (
                <IconButton
                    label={labels.dismiss}
                    size='compact'
                    variant='ghost'
                    onClick={dismiss}
                    disabled={disabled || busy}
                >
                    <X size={16} aria-hidden />
                </IconButton>
            )}
            {isStale && !wrongBranch && (
                <Button
                    type='button'
                    size='compact'
                    variant='secondary'
                    onClick={addSeparately}
                    loading={busy}
                    disabled={disabled}
                >
                    {labels.addSeparately}
                </Button>
            )}
            {isStale && canAskAgain && (
                <Button
                    type='button'
                    size='compact'
                    variant='ghost'
                    onClick={askAgain}
                    disabled={disabled}
                >
                    {labels.askAgain}
                </Button>
            )}
            {application.canCopyVersion && !isStale && (
                <IconButton
                    label={labels.copyVersion}
                    showTooltipWhenDisabled
                    size='compact'
                    variant='ghost'
                    loading={busy}
                    disabled={disabled}
                    onClick={addSeparately}
                >
                    <Copy size={16} aria-hidden />
                </IconButton>
            )}
            {isApplied && (
                <IconButton
                    label={labels.showInSheet}
                    size='compact'
                    variant='ghost'
                    onClick={showInSheet}
                >
                    <ExternalLink size={16} aria-hidden />
                </IconButton>
            )}
        </footer>
    );
}
