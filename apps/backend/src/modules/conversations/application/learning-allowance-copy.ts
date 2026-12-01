import type { GenerationRunSummary } from '@languon/contracts';

/** Recovery is a normal chat reply. Use ASCII counts so the displayed answer can be pasted verbatim. */
const allowanceMessages: Record<string, [string, string]> = {
    en: [
        'This request exceeds the spending limit for one generation.',
        'Reply with {n} to generate that many entries on the same topic.',
    ],
    ru: [
        'Этот запрос превышает лимит расходов на одну генерацию.',
        'Ответьте числом {n}, чтобы получить столько слов и выражений по той же теме.',
    ],
    es: [
        'Esta solicitud supera el límite de gasto por generación.',
        'Responde con {n} para generar esa cantidad de entradas sobre el mismo tema.',
    ],
    fr: [
        'Cette demande dépasse le budget prévu pour une génération.',
        'Répondez par {n} pour obtenir ce nombre de mots et d’expressions sur le même sujet.',
    ],
    de: [
        'Diese Anfrage überschreitet das Kostenlimit für eine Generierung.',
        'Antworte mit {n}, um so viele Einträge zum selben Thema zu erhalten.',
    ],
    ar: [
        'يتجاوز هذا الطلب حد الإنفاق لعملية توليد واحدة.',
        'أجب بالعدد {n} للحصول على هذا العدد من الكلمات والعبارات حول الموضوع نفسه.',
    ],
    he: [
        'הבקשה חורגת ממגבלת ההוצאה לפעולת יצירה אחת.',
        'אפשר להשיב במספר {n} כדי לקבל מספר כזה של מילים וביטויים באותו נושא.',
    ],
    hi: [
        'यह अनुरोध एक बार में सामग्री बनाने की खर्च सीमा से अधिक है।',
        'इसी विषय पर इतनी प्रविष्टियाँ पाने के लिए {n} लिखकर जवाब दें।',
    ],
    it: [
        'Questa richiesta supera il limite di spesa per una generazione.',
        'Rispondi con {n} per ottenere quel numero di voci sullo stesso argomento.',
    ],
    ja: [
        'このリクエストは1回の生成に使える予算を超えています。',
        '同じテーマの語句を{n}件生成するには、{n}と返信してください。',
    ],
    ko: [
        '이 요청은 한 번의 생성에 사용할 수 있는 예산을 초과합니다.',
        '같은 주제의 어휘를 {n}개 생성하려면 {n}이라고 답하세요.',
    ],
    pl: [
        'To żądanie przekracza limit kosztów jednego generowania.',
        'Odpowiedz liczbą {n}, aby otrzymać tyle haseł na ten sam temat.',
    ],
    pt: [
        'Este pedido excede o limite de gastos por geração.',
        'Responda com {n} para gerar essa quantidade de entradas sobre o mesmo tema.',
    ],
    tr: [
        'Bu istek tek bir üretim için belirlenen harcama sınırını aşıyor.',
        'Aynı konuda bu sayıda sözcük ve ifade almak için {n} yazarak yanıt verin.',
    ],
    uk: [
        'Цей запит перевищує ліміт витрат на одну генерацію.',
        'У відповідь надішліть число {n}, щоб отримати стільки слів і висловів на ту саму тему.',
    ],
    zh: [
        '此请求超出单次生成的费用上限。',
        '回复 {n}，即可生成同一主题的 {n} 个词条。',
    ],
};

// A saved chat from before refusal state was recorded can still identify its
// last spending-limit reply in the tutor's language.
export function isLearningAllowanceReply(text: string) {
    return Object.values(allowanceMessages).some(
        ([reason]) => text === reason || text.startsWith(reason + ' '),
    );
}

const statusCopy: Record<string, [string, string, string, string]> = {
    en: [
        'Generation hasn’t started for this request.',
        'The earlier list failed before it was ready.',
        'The earlier list was stopped.',
        'You can request a shorter list or a smaller task.',
    ],
    fr: [
        'La génération de cette demande n’a pas démarré.',
        'La tentative précédente a échoué avant que la liste soit prête.',
        'La génération de la liste précédente a été arrêtée.',
        'Vous pouvez demander une liste plus courte ou une tâche plus limitée.',
    ],
    ru: [
        'Генерация по этому запросу не началась.',
        'Предыдущую попытку не удалось завершить.',
        'Генерация предыдущего списка остановлена.',
        'Можно запросить более короткий список или уменьшить объём задания.',
    ],
    es: [
        'La generación de esta solicitud no ha comenzado.',
        'El intento anterior falló antes de completar la lista.',
        'Se detuvo la generación de la lista anterior.',
        'Puedes pedir una lista más corta o una tarea más pequeña.',
    ],
    de: [
        'Die Erstellung für diese Anfrage hat noch nicht begonnen.',
        'Die vorherige Liste konnte nicht fertiggestellt werden.',
        'Die Erstellung der vorherigen Liste wurde gestoppt.',
        'Du kannst eine kürzere Liste oder eine kleinere Aufgabe anfordern.',
    ],
    ar: [
        'لم يبدأ التوليد لهذا الطلب.',
        'فشلت المحاولة السابقة قبل اكتمال القائمة.',
        'تم إيقاف إنشاء القائمة السابقة.',
        'يمكنك طلب قائمة أقصر أو مهمة أصغر.',
    ],
    he: [
        'היצירה עבור הבקשה הזו טרם החלה.',
        'הניסיון הקודם נכשל לפני השלמת הרשימה.',
        'יצירת הרשימה הקודמת הופסקה.',
        'אפשר לבקש רשימה קצרה יותר או משימה קטנה יותר.',
    ],
    hi: [
        'इस अनुरोध के लिए सामग्री बनाना शुरू नहीं हुआ है।',
        'पिछली सूची पूरी होने से पहले प्रयास विफल हो गया।',
        'पिछली सूची बनाना रोक दिया गया था।',
        'आप छोटी सूची या छोटा कार्य माँग सकते हैं।',
    ],
    it: [
        'La generazione per questa richiesta non è iniziata.',
        'Il tentativo precedente è fallito prima di completare la lista.',
        'La generazione della lista precedente è stata interrotta.',
        'Puoi chiedere una lista più breve o un compito più piccolo.',
    ],
    ja: [
        'このリクエストの生成は始まっていません。',
        '前のリストは完成する前に生成に失敗しました。',
        '前のリストの生成は停止されました。',
        '短いリストや、範囲の狭い課題をリクエストできます。',
    ],
    ko: [
        '이 요청의 생성은 시작되지 않았습니다.',
        '이전 목록은 완성되기 전에 생성에 실패했습니다.',
        '이전 목록 생성이 중지되었습니다.',
        '더 짧은 목록이나 더 작은 작업을 요청할 수 있습니다.',
    ],
    pl: [
        'Generowanie dla tego żądania jeszcze się nie rozpoczęło.',
        'Nie udało się dokończyć poprzedniej listy.',
        'Generowanie poprzedniej listy zostało zatrzymane.',
        'Możesz poprosić o krótszą listę lub mniejsze zadanie.',
    ],
    pt: [
        'A geração deste pedido ainda não começou.',
        'A tentativa anterior falhou antes de concluir a lista.',
        'A geração da lista anterior foi interrompida.',
        'Pode pedir uma lista mais curta ou uma tarefa menor.',
    ],
    tr: [
        'Bu istek için üretim başlamadı.',
        'Önceki liste tamamlanmadan bir hata oluştu.',
        'Önceki listenin üretimi durduruldu.',
        'Daha kısa bir liste veya daha küçük bir görev isteyebilirsiniz.',
    ],
    uk: [
        'Генерація за цим запитом не почалася.',
        'Попередню спробу не вдалося завершити.',
        'Генерацію попереднього списку зупинено.',
        'Можна попросити коротший список або менше завдання.',
    ],
    zh: [
        '这个请求尚未开始生成。',
        '上一次生成在列表完成前失败了。',
        '上一个列表的生成已停止。',
        '你可以请求一个更短的列表或缩小任务范围。',
    ],
};

const runStatusMessages: Record<string, [string, string, string, string]> = {
    en: [
        'There is no active generation.',
        'Generation is in progress.',
        'The proposal is ready to review.',
        'Generation is paused. See the options on its progress card.',
    ],
    fr: [
        'Aucune génération n’est en cours.',
        'La génération est en cours.',
        'La proposition est prête à être relue.',
        'La génération est en pause. Consultez les options de suivi.',
    ],
    ru: [
        'Сейчас ничего не генерируется.',
        'Идёт генерация.',
        'Предложение готово к просмотру.',
        'Генерация приостановлена. Доступные действия указаны в карточке задания.',
    ],
    es: [
        'No hay ninguna generación activa.',
        'La generación está en curso.',
        'La propuesta está lista para revisar.',
        'La generación está en pausa. Consulta las opciones de seguimiento.',
    ],
    de: [
        'Es läuft keine Generierung.',
        'Die Generierung läuft.',
        'Der Vorschlag ist zur Prüfung bereit.',
        'Die Generierung pausiert. Die Optionen findest du in der Fortschrittsanzeige.',
    ],
    ar: [
        'لا توجد عملية توليد نشطة.',
        'جارٍ التوليد.',
        'المقترح جاهز للمراجعة.',
        'التوليد متوقف مؤقتًا. راجع خيارات المتابعة.',
    ],
    he: [
        'אין יצירה פעילה.',
        'היצירה בתהליך.',
        'ההצעה מוכנה לבדיקה.',
        'היצירה מושהית. אפשר לעיין באפשרויות בכרטיס ההתקדמות.',
    ],
    hi: [
        'अभी कोई सामग्री नहीं बन रही है।',
        'सामग्री बनाई जा रही है।',
        'प्रस्ताव समीक्षा के लिए तैयार है।',
        'सामग्री बनाना रुका हुआ है। प्रगति कार्ड पर विकल्प देखें।',
    ],
    it: [
        'Non ci sono generazioni attive.',
        'La generazione è in corso.',
        'La proposta è pronta per la revisione.',
        'La generazione è in pausa. Consulta le opzioni nella scheda di avanzamento.',
    ],
    ja: [
        '実行中の生成はありません。',
        '生成中です。',
        '提案を確認できます。',
        '生成は一時停止中です。進捗カードの選択肢をご確認ください。',
    ],
    ko: [
        '진행 중인 생성 작업이 없습니다.',
        '생성 중입니다.',
        '제안을 검토할 수 있습니다.',
        '생성이 일시 중지되었습니다. 진행 카드에서 옵션을 확인하세요.',
    ],
    pl: [
        'Nie trwa teraz żadne generowanie.',
        'Generowanie trwa.',
        'Propozycja jest gotowa do sprawdzenia.',
        'Generowanie wstrzymano. Zobacz opcje na karcie postępu.',
    ],
    pt: [
        'Não há geração em andamento.',
        'A geração está em andamento.',
        'A proposta está pronta para revisão.',
        'A geração está em pausa. Consulte as opções no cartão de progresso.',
    ],
    tr: [
        'Etkin bir üretim yok.',
        'Üretim devam ediyor.',
        'Öneri incelemeye hazır.',
        'Üretim duraklatıldı. İlerleme kartındaki seçeneklere bakabilirsiniz.',
    ],
    uk: [
        'Зараз нічого не генерується.',
        'Триває генерація.',
        'Пропозиція готова до перегляду.',
        'Генерацію призупинено. Перегляньте варіанти в картці завдання.',
    ],
    zh: [
        '目前没有正在生成的任务。',
        '正在生成。',
        '提案已可供审阅。',
        '生成已暂停。请查看进度卡中的选项。',
    ],
};

type LatestGeneration = Pick<
    GenerationRunSummary,
    'state' | 'tasks' | 'pauseReason'
>;
function vocabularyPause(language: string, latest?: LatestGeneration) {
    if (
        latest?.state !== 'paused' ||
        latest.tasks.length !== 1 ||
        latest.tasks[0]?.kind !== 'vocabulary'
    ) {
        return '';
    }

    const [, failed, stopped] = statusCopy[language] ?? statusCopy.en!;

    return latest.pauseReason === 'technical-failure'
        ? failed
        : latest.pauseReason === 'stopped'
          ? stopped
          : '';
}

export function learningRunStatus(language: string, latest?: LatestGeneration) {
    const [idle, running, completed, paused] =
        runStatusMessages[language] ?? runStatusMessages.en!;

    switch (latest?.state) {
        case 'running':
            return running;
        case 'completed':
            return completed;
        case 'paused':
            return [vocabularyPause(language, latest), paused]
                .filter(Boolean)
                .join(' ');
        default:
            return idle;
    }
}

export function learningAllowanceStatus(
    language: string,
    offered: number | undefined,
    latest?: LatestGeneration,
) {
    const [waiting] = statusCopy[language] ?? statusCopy.en!;
    const prior = vocabularyPause(language, latest);

    return [waiting, prior, learningAllowanceCopy(language, offered)]
        .filter(Boolean)
        .join(' ');
}

export function learningAllowanceCopy(
    language: string,
    suggestedCount?: number,
) {
    const [reason, offer] =
        allowanceMessages[language] ?? allowanceMessages.en!;

    return suggestedCount === undefined
        ? reason + ' ' + (statusCopy[language] ?? statusCopy.en!)[3]
        : reason + ' ' + offer.replaceAll('{n}', String(suggestedCount));
}
