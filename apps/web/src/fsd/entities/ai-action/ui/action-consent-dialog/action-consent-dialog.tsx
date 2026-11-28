'use client';
import { useEffect, useState } from 'react';
import type { ActionAllowanceQuote } from '@languon/contracts';
import { useI18n } from '@/fsd/shared/i18n';
import { Button, ButtonLink, Dialog, DialogActions } from '@/fsd/shared/ui';
import { compactCreditAmount } from '@/fsd/shared/lib/credit-amount';

export function ActionConsentDialog({
    quote,
    onSend,
    onClose,
}: {
    quote: ActionAllowanceQuote | null;
    onSend(): void;
    onClose(): void;
}) {
    const { locale, href } = useI18n();
    const [now, setNow] = useState(Date.now());
    useEffect(() => {
        if (!quote) {
            return;
        }

        setNow(Date.now());
        const timer = setTimeout(
            () => setNow(Date.now()),
            Math.max(0, Date.parse(quote.expiresAt) - Date.now()),
        );

        return () => clearTimeout(timer);
    }, [quote]);

    const expired = quote !== null && Date.parse(quote.expiresAt) <= now;
    const title = {
        en: 'Review this action’s budget',
        ru: 'Подтвердите бюджет действия',
        fr: 'Vérifiez le budget de cette action',
        es: 'Revisa el presupuesto de esta acción',
    }[locale];
    const description = {
        en: 'This action’s credit and execution limits permit a smaller response. Send explicitly to authorize this allowance.',
        ru: 'Кредитный бюджет и лимиты выполнения допускают более короткий ответ. Подтвердите отправку с этим лимитом.',
        fr: 'Les limites de crédit et d’exécution permettent une réponse plus courte. Confirmez cet envoi et cette limite.',
        es: 'Los límites de crédito y ejecución permiten una respuesta más corta. Confirma el envío con este límite.',
    }[locale];
    const send = { en: 'Send', ru: 'Отправить', fr: 'Envoyer', es: 'Enviar' }[
        locale
    ];
    const topUp = {
        en: 'Top up',
        ru: 'Пополнить',
        fr: 'Recharger',
        es: 'Recargar',
    }[locale];
    const cancel = {
        en: 'Cancel',
        ru: 'Отмена',
        fr: 'Annuler',
        es: 'Cancelar',
    }[locale];
    const maximum = {
        en: 'Maximum credits',
        ru: 'Максимум кредитов',
        fr: 'Crédits maximum',
        es: 'Créditos máximos',
    }[locale];
    const allowance = {
        en: 'Approximate output tokens',
        ru: 'Примерный лимит токенов ответа',
        fr: 'Tokens de réponse approximatifs',
        es: 'Tokens de salida aproximados',
    }[locale];
    const exact = {
        en: 'Exact value',
        ru: 'Точное значение',
        fr: 'Valeur exacte',
        es: 'Valor exacto',
    }[locale];
    const expires = {
        en: 'Expires',
        ru: 'Действует до',
        fr: 'Expire',
        es: 'Caduca',
    }[locale];
    const expiry = quote
        ? new Intl.DateTimeFormat(locale, { timeStyle: 'short' }).format(
              new Date(quote.expiresAt),
          )
        : '';

    return (
        <Dialog
            open={quote !== null}
            onClose={onClose}
            title={title}
            description={description}
            footer={
                <DialogActions>
                    <Button variant='secondary' onClick={onClose}>
                        {cancel}
                    </Button>
                    <ButtonLink
                        variant='secondary'
                        href={href('/profile?tab=credits')}
                        target='_blank'
                        rel='noopener noreferrer'
                    >
                        {topUp}
                    </ButtonLink>
                    <Button onClick={onSend} disabled={expired}>
                        {send}
                    </Button>
                </DialogActions>
            }
        >
            {quote && (
                <>
                    <p>
                        {maximum}:{' '}
                        {compactCreditAmount(quote.maximumCredits, locale)}
                    </p>
                    <details>
                        <summary>{exact}</summary>
                        {quote.maximumCredits}
                    </details>
                    <p>
                        {allowance}:{' '}
                        {quote.approximateOutputTokens.toLocaleString(locale)}
                    </p>
                    <p>
                        {expires}: {expiry}
                    </p>
                </>
            )}
        </Dialog>
    );
}
