'use client';

import { useWorkspaceSharing } from '../../../../hooks/use-workspace-sharing';
import { type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';

import { useI18n } from '@/fsd/shared/i18n';
import {
    Button,
    InlineAlert,
    Popover,
    PopoverAnchor,
    PopoverContent,
} from '@/fsd/shared/ui';
import styles from '../../../styles/knowledge-detail-page-workspace-controls-common.module.css';

export function WorkspaceShareControls({
    noteId,
    enabled,
    dirty,
    onChange,
    open,
    onOpenChange: notifyOpenChange,
    anchor,
}: {
    noteId: string;
    enabled: boolean;
    dirty: boolean;
    onChange(enabled: boolean): void;
    open: boolean;
    onOpenChange(open: boolean): void;
    anchor: ReactNode;
}) {
    const { t } = useI18n();
    const {
        panel,
        share,
        url,
        busy,
        error,
        copied,
        confirmDisable,
        enable,
        disable,
        copy,
        beginDisable,
        keepSharing,
        onOpenChange,
    } = useWorkspaceSharing(noteId, enabled, onChange, notifyOpenChange);

    return (
        <Popover open={open} onOpenChange={onOpenChange}>
            <PopoverAnchor asChild>{anchor}</PopoverAnchor>
            <PopoverContent
                ref={panel}
                align='end'
                className={styles.sharePanel}
                aria-label={t('knowledge.readOnlyLink')}
            >
                <strong>{t('knowledge.readOnlyLink')}</strong>
                <p>{t('knowledge.sharePrivacy')}</p>
                {enabled ? (
                    <>
                        <div className={styles.shareLink}>
                            <span className={styles.shareUrl}>{url}</span>
                            <Button
                                size='compact'
                                variant='ghost'
                                className={styles.copyButton}
                                leadingIcon={
                                    copied ? (
                                        <Check size={14} aria-hidden />
                                    ) : (
                                        <Copy size={14} aria-hidden />
                                    )
                                }
                                disabled={busy || !share}
                                onClick={copy}
                            >
                                {t(
                                    copied
                                        ? 'knowledge.linkCopied'
                                        : 'knowledge.copyLink',
                                )}
                            </Button>
                        </div>
                        {dirty && (
                            <p className={styles.warning}>
                                {t('knowledge.shareUnsaved')}
                            </p>
                        )}
                        <div className={styles.shareFooter}>
                            {confirmDisable ? (
                                <div className={styles.confirmActions}>
                                    <Button
                                        size='compact'
                                        variant='danger'
                                        loading={busy}
                                        onClick={disable}
                                    >
                                        {t('knowledge.confirmDisable')}
                                    </Button>
                                    <Button
                                        size='compact'
                                        variant='ghost'
                                        disabled={busy}
                                        onClick={keepSharing}
                                    >
                                        {t('knowledge.keepSharing')}
                                    </Button>
                                </div>
                            ) : (
                                <button
                                    type='button'
                                    className={styles.disable}
                                    disabled={busy}
                                    onClick={beginDisable}
                                >
                                    {t('knowledge.disableSharing')}
                                </button>
                            )}
                        </div>
                    </>
                ) : (
                    <Button
                        size='compact'
                        variant='secondary'
                        loading={busy}
                        onClick={enable}
                    >
                        {t('knowledge.enableSharing')}
                    </Button>
                )}
                {error && (
                    <InlineAlert tone='error'>
                        {t('knowledge.shareError')}
                    </InlineAlert>
                )}
            </PopoverContent>
        </Popover>
    );
}
