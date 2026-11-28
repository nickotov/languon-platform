'use client';

import { useHandleSettings } from '../../hooks/use-handle-settings';

import { AtSign, CheckCircle2 } from 'lucide-react';

import { useI18n } from '@/fsd/shared/i18n';
import { Button, Input } from '@/fsd/shared/ui';

import styles from '../styles/account-controls-common.module.css';

export function AccountHandleSettings({
    className,
    requestWithSession,
}: {
    className?: string | undefined;
    requestWithSession<T>(
        operation: (accessToken: string) => Promise<T>,
    ): Promise<T>;
}) {
    const { t } = useI18n();

    const { handle, draft, state, error, save, changeDraft } =
        useHandleSettings(requestWithSession);

    let fieldFeedback: { error: string } | { hint: string };
    if (error) {
        fieldFeedback = { error };
    } else {
        const hint =
            state === 'saved'
                ? t('profile.handleSaved')
                : t('profile.handleHelp');

        fieldFeedback = { hint };
    }

    return (
        <form
            className={[styles.handleForm, className].filter(Boolean).join(' ')}
            onSubmit={save}
        >
            <Input
                wrapperClassName={styles.handleField}
                autoComplete='off'
                disabled={state === 'saving'}
                {...fieldFeedback}
                label={t('profile.handleLabel')}
                leadingIcon={<AtSign size={16} />}
                maxLength={30}
                onChange={changeDraft}
                placeholder={t('profile.handlePlaceholder')}
                {...(state === 'saved'
                    ? { trailingIcon: <CheckCircle2 size={16} /> }
                    : {})}
                value={draft}
            />
            <Button
                className={styles.handleSubmit}
                disabled={state === 'saving' || draft.toLowerCase() === handle}
                size='compact'
                type='submit'
            >
                {t(
                    state === 'saving'
                        ? 'profile.handleSaving'
                        : 'profile.handleSave',
                )}
            </Button>
        </form>
    );
}
