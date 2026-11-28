'use client';

import { useI18n } from '@/fsd/shared/i18n';
import { routeRecoveryMessages } from '@/fsd/shared/i18n/messages/route-recovery';
import { LoadingState } from '@/fsd/shared/ui';

export default function Loading() {
    const { locale } = useI18n();

    return <LoadingState>{routeRecoveryMessages[locale].loading}</LoadingState>;
}
