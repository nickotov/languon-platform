'use client';

import { useI18n } from '@/fsd/shared/i18n';
import { CreditBalance } from '../../../../credit-balance/credit-balance';
import styles from '../../../../styles/profile-page-common.module.css';

export function CreditsTab() {
    const { t } = useI18n();

    return (
        <div className={styles.sections}>
            <CreditBalance />
            <p className={styles.muted}>{t('profile.historyUnavailable')}</p>
        </div>
    );
}
