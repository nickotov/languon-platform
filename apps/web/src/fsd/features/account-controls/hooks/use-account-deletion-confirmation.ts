import type { AccountDeletionScheduleResponse } from '@languon/contracts';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { AuthApiError, authApi } from '@/fsd/shared/api/auth-api';
import { useI18n } from '@/fsd/shared/i18n';

import type { RequestWithSession } from '@/fsd/shared/api/session';

export function useAccountDeletionConfirmation(
    requestWithSession: RequestWithSession,
    onScheduled: (receipt: AccountDeletionScheduleResponse) => void,
) {
    const { t } = useI18n();
    const [open, setOpen] = useState(false);

    const [confirmation, setConfirmation] = useState('');

    const [acknowledged, setAcknowledged] = useState(false);

    const [pending, setPending] = useState(false);

    const [error, setError] = useState<string | null>(null);

    function openConfirmation() {
        setOpen(true);
    }

    function changeConfirmation(event: ChangeEvent<HTMLInputElement>) {
        setConfirmation(event.target.value);
    }

    function changeAcknowledgement(event: ChangeEvent<HTMLInputElement>) {
        setAcknowledged(event.target.checked);
    }

    function close() {
        if (!pending) {
            setOpen(false);

            setConfirmation('');

            setAcknowledged(false);

            setError(null);
        }
    }

    async function schedule(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (confirmation !== 'DELETE' || !acknowledged || pending) {
            return;
        }

        setPending(true);

        setError(null);

        try {
            const receipt = await requestWithSession((token) =>
                authApi.scheduleAccountDeletion(token),
            );

            onScheduled(receipt);

            setOpen(false);
        } catch (caught) {
            if (caught instanceof AuthApiError) {
                if (caught.status === 401 || caught.status === 403) {
                    setError(t('profile.deleteRecentAuth'));
                } else if (caught.detail.code === 'owner_transfer_required') {
                    setError(t('profile.deleteOwnerTransfer'));
                } else if (caught.status === 409) {
                    setError(t('profile.deleteConflict'));
                } else {
                    setError(t('profile.deleteFailed'));
                }
            } else {
                setError(t('profile.deleteFailed'));
            }
        } finally {
            setPending(false);
        }
    }

    return {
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
    };
}
