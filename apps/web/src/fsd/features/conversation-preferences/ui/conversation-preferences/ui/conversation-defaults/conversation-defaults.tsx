'use client';
import { useConversationDefaults } from '../../../../hooks/use-conversation-defaults';

import {
    conversationCopy,
    type ConversationSessionRequest,
} from '@/fsd/entities/conversation';
import { useI18n } from '@/fsd/shared/i18n';
import { Button, Card, LoadingState } from '@/fsd/shared/ui';
import { ConversationPreferences } from '../../conversation-preferences';
import styles from '../../../styles/conversation-preferences-common.module.css';

export function ConversationDefaults({
    requestWithSession,
    onDirtyChange,
}: {
    requestWithSession: ConversationSessionRequest;
    onDirtyChange?(dirty: boolean): void;
}) {
    const { locale } = useI18n();
    const copy = conversationCopy(locale);
    const { query, mutation, dirty, value, setDraft, save, retry } =
        useConversationDefaults(requestWithSession, onDirtyChange);

    return (
        <Card variant='outlined' className={styles.section}>
            <h2>{copy.defaultsTitle}</h2>
            <p>{copy.defaultsHint}</p>
            {query.isPending && <LoadingState>{copy.loading}</LoadingState>}
            {query.isError && (
                <>
                    <p role='alert' className={styles.error}>
                        {copy.preferencesError}
                    </p>
                    <Button onClick={retry}>{copy.retry}</Button>
                </>
            )}
            {value && (
                <>
                    <ConversationPreferences
                        value={value}
                        onChange={setDraft}
                        disabled={mutation.isPending}
                    />
                    <Button
                        onClick={save}
                        disabled={!dirty}
                        loading={mutation.isPending}
                    >
                        {copy.saveDefaults}
                    </Button>
                </>
            )}
            {mutation.isError && (
                <p role='alert' className={styles.error}>
                    {copy.preferencesError}
                </p>
            )}
            {mutation.isSuccess && !dirty && <p role='status'>{copy.saved}</p>}
        </Card>
    );
}
