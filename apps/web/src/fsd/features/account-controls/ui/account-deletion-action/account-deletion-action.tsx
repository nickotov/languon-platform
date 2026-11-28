'use client';

import { useAccountDeletionConfirmation } from '../../hooks/use-account-deletion-confirmation';
import type { AccountDeletionScheduleResponse } from '@languon/contracts';

import { useI18n } from '@/fsd/shared/i18n';
import {
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    InlineAlert,
    Input,
} from '@/fsd/shared/ui';

import styles from '../styles/account-controls-common.module.css';

export function AccountDeletionAction({
    className,
    onScheduled,
    requestWithSession,
}: {
    className?: string | undefined;
    onScheduled(receipt: AccountDeletionScheduleResponse): void;
    requestWithSession<T>(
        operation: (accessToken: string) => Promise<T>,
    ): Promise<T>;
}) {
    const { t } = useI18n();

    const {
        open,
        confirmation,
        acknowledged,
        pending,
        error,
        openConfirmation,
        changeConfirmation,
        changeAcknowledgement,
        close,
        schedule,
    } = useAccountDeletionConfirmation(requestWithSession, onScheduled);

    return (
        <>
            <Button
                className={className}
                onClick={openConfirmation}
                size='compact'
                variant='danger'
            >
                {t('profile.deleteAccount')}
            </Button>
            <Dialog
                bodyClassName={styles.deletionBody}
                className={styles.deletionDialog ?? ''}
                closeLabel={t('profile.dismiss')}
                dismissible={!pending}
                onClose={close}
                open={open}
                role='alertdialog'
                showCloseButton={!pending}
                size='md'
                title={t('profile.deleteConfirmTitle')}
                footer={
                    <DialogActions>
                        <Button
                            disabled={pending}
                            onClick={close}
                            type='button'
                            variant='quiet'
                        >
                            {t('profile.deleteKeep')}
                        </Button>
                        <Button
                            disabled={
                                pending ||
                                confirmation !== 'DELETE' ||
                                !acknowledged
                            }
                            form='profile-account-deletion-confirmation'
                            type='submit'
                            variant='danger'
                        >
                            {t(
                                pending
                                    ? 'profile.deletePending'
                                    : 'profile.deleteConfirmAction',
                            )}
                        </Button>
                    </DialogActions>
                }
            >
                <form
                    className={styles.confirmForm}
                    id='profile-account-deletion-confirmation'
                    onSubmit={schedule}
                >
                    <p>{t('profile.deleteConfirmDescription')}</p>
                    <InlineAlert
                        className={styles.lossAlert ?? ''}
                        title={t('profile.deleteLossTitle')}
                        tone='warning'
                    >
                        <ul className={styles.warningList}>
                            <li className={styles.warningItem}>
                                {t('profile.deleteLossAccess')}
                            </li>
                            <li className={styles.warningItem}>
                                {t('profile.deleteLossData')}
                            </li>
                            <li className={styles.warningItem}>
                                {t('profile.deleteLossRecovery')}
                            </li>
                        </ul>
                    </InlineAlert>
                    <Input
                        autoComplete='off'
                        disabled={pending}
                        label={t('profile.deleteConfirmLabel')}
                        hint={t('profile.deleteConfirmHint')}
                        onChange={changeConfirmation}
                        spellCheck={false}
                        value={confirmation}
                    />
                    <p>{t('speech.retention')}</p>
                    <Checkbox
                        checked={acknowledged}
                        disabled={pending}
                        label={t('profile.deleteAcknowledge')}
                        onChange={changeAcknowledgement}
                    />
                    {error ? (
                        <InlineAlert
                            title={t('profile.deleteFailedTitle')}
                            tone='error'
                        >
                            {error}
                        </InlineAlert>
                    ) : null}
                </form>
            </Dialog>
        </>
    );
}
