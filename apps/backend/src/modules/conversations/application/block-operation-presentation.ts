import type { BlockOperationsPlan } from './tutor-request-contract';

const copy: Record<string, readonly [string, string, string, string, string]> =
    {
        en: [
            'Which block should I use? Mention it in your message.',
            'Ready to review',
            'Needs retry',
            'Waiting for its source',
            'Still pending',
        ],
        ru: [
            'Какой блок использовать? Укажите его в сообщении.',
            'Готово к проверке',
            'Требуется повтор',
            'Ожидает исходный блок',
            'Ещё не выполнено',
        ],
        fr: [
            'Quel bloc dois-je utiliser ? Mentionnez-le dans votre message.',
            'Prêt à vérifier',
            'À réessayer',
            'En attente du bloc source',
            'En attente',
        ],
        es: [
            '¿Qué bloque debo usar? Menciónalo en tu mensaje.',
            'Listo para revisar',
            'Requiere otro intento',
            'Espera el bloque de origen',
            'Pendiente',
        ],
        de: [
            'Welchen Block soll ich verwenden? Erwähne ihn in deiner Nachricht.',
            'Bereit zur Prüfung',
            'Erneuter Versuch nötig',
            'Wartet auf den Quellblock',
            'Ausstehend',
        ],
        ar: [
            'أي كتلة تريد استخدامها؟ اذكرها في رسالتك.',
            'جاهز للمراجعة',
            'يحتاج إلى إعادة المحاولة',
            'بانتظار المصدر',
            'قيد الانتظار',
        ],
        he: [
            'באיזה בלוק להשתמש? אפשר לציין אותו בהודעה.',
            'מוכן לבדיקה',
            'נדרש ניסיון נוסף',
            'ממתין למקור',
            'בהמתנה',
        ],
        hi: [
            'किस ब्लॉक का उपयोग करना है? अपने संदेश में उसका उल्लेख करें।',
            'समीक्षा के लिए तैयार',
            'फिर से प्रयास करें',
            'स्रोत की प्रतीक्षा है',
            'लंबित',
        ],
        it: [
            'Quale blocco devo usare? Menzionalo nel messaggio.',
            'Pronto per la revisione',
            'Da riprovare',
            'In attesa del blocco di origine',
            'In sospeso',
        ],
        ja: [
            'どのブロックを使いますか？ メッセージで指定してください。',
            '確認できます',
            '再試行が必要です',
            '元のブロックを待っています',
            '未処理',
        ],
        ko: [
            '어떤 블록을 사용할까요? 메시지에서 지정해 주세요.',
            '검토 가능',
            '재시도 필요',
            '원본 블록 대기 중',
            '대기 중',
        ],
        pl: [
            'Którego bloku użyć? Wskaż go w wiadomości.',
            'Gotowe do sprawdzenia',
            'Wymaga ponowienia',
            'Czeka na blok źródłowy',
            'Oczekuje',
        ],
        pt: [
            'Que bloco devo usar? Indique-o na sua mensagem.',
            'Pronto para revisão',
            'É preciso tentar de novo',
            'A aguardar o bloco de origem',
            'Pendente',
        ],
        tr: [
            'Hangi bloğu kullanayım? Mesajınızda belirtin.',
            'İncelemeye hazır',
            'Yeniden denenmeli',
            'Kaynak blok bekleniyor',
            'Beklemede',
        ],
        uk: [
            'Який блок використати? Вкажіть його в повідомленні.',
            'Готово до перевірки',
            'Потрібна повторна спроба',
            'Очікує на вихідний блок',
            'Ще не виконано',
        ],
        zh: [
            '要使用哪个内容块？请在消息中提及它。',
            '可供审核',
            '需要重试',
            '正在等待源内容块',
            '待处理',
        ],
    };

function localize(language: string) {
    return copy[language.toLowerCase().split('-')[0]!] ?? copy.en!;
}

export function blockSelectionQuestion(language: string) {
    return localize(language)[0];
}

export function blockOperationProgress(
    plan: BlockOperationsPlan,
    ready: ReadonlySet<string>,
    failed: ReadonlySet<string>,
): string {
    const [, review, retry, waiting, pending] = localize(plan.replyLanguage);

    return plan.operations
        .map((operation) => {
            const state = ready.has(operation.id)
                ? review
                : failed.has(operation.id)
                  ? retry
                  : operation.dependsOn.some((id) => !ready.has(id))
                    ? waiting
                    : pending;

            return state + ' — ' + operation.instruction;
        })
        .join('\n');
}
