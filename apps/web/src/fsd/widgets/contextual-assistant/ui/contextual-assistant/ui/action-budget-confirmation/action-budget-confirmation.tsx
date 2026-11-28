import type { ConversationActionQuote } from '@languon/contracts';
import { useI18n } from '@/fsd/shared/i18n';
import { Button, ButtonLink, Dialog, DialogActions } from '@/fsd/shared/ui';
import { compactCredits } from '@/fsd/features/text-ai-preferences';

export function ActionBudgetConfirmation({
    quote,
    onSend,
    onClose,
}: {
    quote: ConversationActionQuote | null;
    onSend(): void;
    onClose(): void;
}) {
    const { locale, href } = useI18n();
    const title = {
        en: 'Review this action’s budget',
        ru: 'Подтвердите бюджет действия',
        fr: 'Vérifiez le budget de cette action',
        es: 'Revisa el presupuesto de esta acción',
    }[locale];
    const recordingQuote = quote?.scope === 'listening-lesson';
    const lessonQuote = quote?.scope === 'lesson-if-planned' || recordingQuote;
    const description = recordingQuote
        ? {
              en: 'This maximum covers lesson text, exercises and generation of a new recording.',
              ru: 'Этот максимум покрывает текст урока, упражнения и создание новой аудиозаписи.',
              fr: 'Ce plafond couvre le texte, les exercices et la création du nouvel enregistrement.',
              es: 'Este máximo cubre el texto, los ejercicios y la creación de la nueva grabación.',
          }[locale]
        : lessonQuote
          ? {
                en: 'If your request creates a lesson, this limit covers the entire lesson, including requested recordings and automatic retries.',
                ru: 'Этот лимит действует на весь запрошенный урок, включая создание аудиозаписей и автоматические повторные попытки.',
                fr: 'Ce plafond couvre toute la leçon, y compris les enregistrements demandés et les nouvelles tentatives automatiques.',
                es: 'Este límite cubre toda la lección, incluidas las grabaciones solicitadas y los reintentos automáticos.',
            }[locale]
          : {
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
    const allowance = lessonQuote
        ? {
              en: 'Approximate output tokens per stage',
              ru: 'Примерный лимит токенов ответа на этап',
              fr: 'Tokens de réponse approximatifs par étape',
              es: 'Tokens de salida aproximados por etapa',
          }[locale]
        : {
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
                    <Button onClick={onSend}>{send}</Button>
                </DialogActions>
            }
        >
            {quote && (
                <>
                    <p>
                        {maximum}: {compactCredits(quote.maximumCredits)}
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
