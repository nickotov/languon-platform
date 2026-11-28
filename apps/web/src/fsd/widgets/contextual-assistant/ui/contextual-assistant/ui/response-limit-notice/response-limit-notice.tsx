import { useI18n } from '@/fsd/shared/i18n';
import { Button } from '@/fsd/shared/ui';
import styles from '../../../styles/contextual-assistant-conversation-messages-common.module.css';

export function ResponseLimitNotice({
    onContinue,
    disabled,
}: {
    onContinue(): void;
    disabled: boolean;
}) {
    const { locale } = useI18n();
    const label = {
        en: 'Response limit reached',
        ru: 'Достигнут лимит ответа',
        fr: 'Limite de réponse atteinte',
        es: 'Límite de respuesta alcanzado',
    }[locale];
    const help = {
        en: 'Continuing starts a new action within your saved maximum budget.',
        ru: 'Продолжение — новое действие в пределах сохранённого максимального бюджета.',
        fr: 'Continuer démarre une nouvelle action dans votre budget maximum enregistré.',
        es: 'Continuar inicia una acción nueva dentro de tu presupuesto máximo guardado.',
    }[locale];
    const action = {
        en: 'Continue',
        ru: 'Продолжить',
        fr: 'Continuer',
        es: 'Continuar',
    }[locale];

    return (
        <section className={styles.incomplete} aria-label={label}>
            <p>
                {label}. {help}
            </p>
            <Button
                variant='secondary'
                onClick={onContinue}
                disabled={disabled}
            >
                {action}
            </Button>
        </section>
    );
}
