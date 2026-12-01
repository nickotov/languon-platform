import { AiActionCreditBudgetSchema } from '@languon/contracts';

/** Credits remain decimal strings; no floating point conversion at this boundary. */
export function validActionBudget(value: string): boolean {
    return AiActionCreditBudgetSchema.safeParse(value).success;
}

export function compactCredits(value: string): string {
    if (!/^(0|[1-9]\d*)(\.\d{1,3})?$/.test(value)) {
        return value;
    }

    const [whole = '0', fraction = ''] = value.split('.');
    const milli = BigInt(whole) * 1000n + BigInt(fraction.padEnd(3, '0'));
    if (milli > 0n && milli < 10n) {
        return '<0.01';
    }

    const hundredths = (milli + 5n) / 10n;

    return `${hundredths / 100n}.${String(hundredths % 100n).padStart(2, '0')}`;
}

export function budgetCopy(locale: string) {
    if (locale === 'ru') {
        return {
            label: 'Максимум кредитов на действие',
            help: 'Если в разделе «Знания» вы запрашиваете только список слов, на него можно потратить весь доступный баланс кредитов. Указанный максимум действует для остальных платных действий ИИ.',
            invalid:
                'Введите положительное число с точностью до 0,001 кредита.',
            exact: 'Точное значение',
            maximum: 'Максимум',
            unset: 'Личный максимум не задан.',
            authorization:
                'Отправка разрешает расход в пределах максимума и доступного баланса.',
        };
    }

    if (locale === 'fr') {
        return {
            label: 'Crédits maximum par action',
            help: 'Une liste de vocabulaire payante demandée seule dans les notes peut utiliser tout votre solde de crédits disponible. Ce plafond s’applique aux autres actions IA payantes.',
            invalid:
                'Saisissez un nombre positif avec au plus trois décimales.',
            unset: 'Aucun plafond personnel défini.',
            exact: 'Valeur exacte',
            maximum: 'Maximum',
            authorization:
                'L’envoi autorise une dépense dans cette limite et le solde disponible.',
        };
    }

    if (locale === 'es') {
        return {
            label: 'Créditos máximos por acción',
            help: 'Si solo pides una lista de vocabulario de pago en tus notas, se puede usar todo tu saldo de créditos disponible. Este límite se aplica a las demás acciones de IA de pago.',
            invalid: 'Introduce un número positivo con hasta tres decimales.',
            unset: 'No has configurado un límite personal.',
            exact: 'Valor exacto',
            maximum: 'Máximo',
            authorization:
                'Enviar autoriza el gasto dentro del máximo y el saldo disponible.',
        };
    }

    return {
        label: 'Maximum credits per action',
        help: 'A paid vocabulary list requested on its own in Knowledge can use your full available credit balance. This maximum applies to other paid AI actions.',
        invalid: 'Enter a positive number with up to three decimal places.',
        unset: 'No personal maximum set.',
        exact: 'Exact value',
        maximum: 'Maximum',
        authorization:
            'Sending authorizes spending within the maximum and your available balance.',
    };
}
