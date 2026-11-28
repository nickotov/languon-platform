'use client';

import { RouteRecovery } from '@/fsd/pages/route-recovery';
import { useI18n } from '@/fsd/shared/i18n';

export default function RouteError({ retry }: { retry(): void }) {
    const { locale } = useI18n();

    return <RouteRecovery locale={locale} retry={retry} />;
}
