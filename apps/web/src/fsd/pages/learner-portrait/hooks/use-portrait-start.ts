import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
    invalidatePortraitInterviewStatusCache,
    portraitApi,
} from '@/fsd/entities/learner-portrait';
import { useI18n } from '@/fsd/shared/i18n';

import { type PortraitManagement } from './use-portrait-management';

export function usePortraitStart(management: PortraitManagement) {
    const { locale } = useI18n();
    const router = useRouter();
    const state = management.query.data!;
    const [pending, setPending] = useState(false);
    const [failed, setFailed] = useState(false);
    async function start() {
        if (pending || !management.ownerId) {
            return;
        }

        setPending(true);
        setFailed(false);
        try {
            await management.requestWithSession((token) =>
                portraitApi.startInterview(token, {
                    expectedVersion: state.version,
                    locale,
                }),
            );

            await invalidatePortraitInterviewStatusCache(
                management.client,
                management.ownerId,
            );

            router.push('/portrait/interview');
        } catch {
            setFailed(true);
            setPending(false);
        }
    }

    return { start, pending, failed };
}
