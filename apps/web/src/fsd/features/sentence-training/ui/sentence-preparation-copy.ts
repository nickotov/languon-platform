'use client';
import { useI18n, type LocalizedValue } from '@/fsd/shared/i18n';
type Plural = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };
type Row = LocalizedValue<string | Plural>;
const PREPARATION = {
    budget: {
        en: 'Another budget needs your approval',
        es: 'Otro presupuesto requiere tu aprobación',
        fr: 'Un nouveau budget nécessite votre accord',
        ru: 'Новый бюджет требует вашего согласия',
    },
    budgetBody: {
        en: 'Saved examples are kept. Continue explicitly authorizes a new total budget; preparation does not restart automatically.',
        es: 'Se conservan los ejemplos. Continuar autoriza otro presupuesto total; la preparación no se reinicia automáticamente.',
        fr: 'Les exemples sont conservés. Continuer autorise un nouveau budget total ; la préparation ne redémarre pas automatiquement.',
        ru: 'Сохранённые примеры остаются. Продолжение явно разрешает новый общий бюджет; подготовка не возобновляется автоматически.',
    },
    continueBudget: {
        en: 'Continue with a new budget',
        es: 'Continuar con un nuevo presupuesto',
        fr: 'Continuer avec un nouveau budget',
        ru: 'Продолжить с новым бюджетом',
    },
    totalBudget: {
        en: 'Preparation uses one total budget. Continue authorizes a new budget explicitly.',
        es: 'La preparación usa un presupuesto total. Continuar autoriza otro presupuesto.',
        fr: 'La préparation utilise un budget total. Continuer autorise un nouveau budget.',
        ru: 'Подготовка использует один общий бюджет. Продолжение явно разрешает новый бюджет.',
    },
    remainingOutput: {
        en: 'Remaining output tokens: {n}',
        es: 'Tokens de salida restantes: {n}',
        fr: 'Tokens de sortie restants : {n}',
        ru: 'Осталось токенов ответа: {n}',
    },
    switchLabel: {
        en: 'Prepare sentences for the whole dictionary in advance',
        es: 'Preparar frases para todo el diccionario con antelación',
        fr: 'Préparer des phrases pour tout le dictionnaire à l’avance',
        ru: 'Подготовить предложения для всего словаря заранее',
    },
    switchDesc: {
        en: 'Off by default. Runs in the background and saves examples without counting them as practice.',
        es: 'Desactivado por defecto. Se ejecuta en segundo plano y guarda ejemplos sin contarlos como práctica.',
        fr: 'Désactivé par défaut. S’exécute en arrière-plan et enregistre des exemples sans les compter comme pratique.',
        ru: 'Выключено по умолчанию. Идёт в фоне и сохраняет примеры, не засчитывая их как практику.',
    },
    roundScope: {
        en: { one: 'Round: {n} word', other: 'Round: {n} words' },
        es: { one: 'Ronda: {n} palabra', other: 'Ronda: {n} palabras' },
        fr: { one: 'Manche : {n} mot', other: 'Manche : {n} mots' },
        ru: {
            one: 'Раунд: {n} слово',
            few: 'Раунд: {n} слова',
            many: 'Раунд: {n} слов',
            other: 'Раунд: {n} слова',
        },
    },
    prepScope: {
        en: {
            one: 'Preparation: all {n} word',
            other: 'Preparation: all {n} words',
        },
        es: {
            one: 'Preparación: {n} palabra',
            other: 'Preparación: las {n} palabras',
        },
        fr: {
            one: 'Préparation : {n} mot',
            other: 'Préparation : les {n} mots',
        },
        ru: {
            one: 'Подготовка: {n} слово',
            few: 'Подготовка: все {n} слова',
            many: 'Подготовка: все {n} слов',
            other: 'Подготовка: все {n} слова',
        },
    },
    roundVsPrep: {
        en: 'The round is what you practise next. Preparation covers the whole dictionary: your round first, then the remaining words in rounds of at most 100.',
        es: 'La ronda es lo que practicarás ahora. La preparación cubre todo el diccionario: primero tu ronda y luego el resto en rondas de hasta 100.',
        fr: 'La manche est ce que vous pratiquez ensuite. La préparation couvre tout le dictionnaire : votre manche d’abord, puis le reste par manches de 100 mots maximum.',
        ru: 'Раунд — это то, что вы будете практиковать. Подготовка охватывает весь словарь: сначала ваш раунд, затем остальные слова раундами не больше 100.',
    },
    roundPlan: {
        en: 'Rounds: {list}',
        es: 'Rondas: {list}',
        fr: 'Manches : {list}',
        ru: 'Раунды: {list}',
    },
    nameSavedFirst: {
        en: 'Saved first',
        es: 'Primero guardadas',
        fr: 'Enregistrées d’abord',
        ru: 'Сначала сохранённые',
    },
    nameNew: {
        en: 'New examples',
        es: 'Ejemplos nuevos',
        fr: 'Nouveaux exemples',
        ru: 'Новые примеры',
    },
    nameReview: {
        en: 'Saved only',
        es: 'Solo guardadas',
        fr: 'Enregistrées uniquement',
        ru: 'Только сохранённые',
    },
    modeSavedFirst: {
        en: 'Saved first: reuses saved examples (including ones you completed) and generates only for missing words — that may use AI credits.',
        es: 'Primero guardadas: reutiliza ejemplos guardados (también los completados) y genera solo para palabras que faltan; puede usar créditos de IA.',
        fr: 'Enregistrées d’abord : réutilise les exemples enregistrés (y compris terminés) et génère seulement pour les mots manquants — peut utiliser des crédits IA.',
        ru: 'Сначала сохранённые: используются сохранённые примеры (в том числе пройденные), новые создаются только для недостающих слов — это может расходовать кредиты ИИ.',
    },
    modeNew: {
        en: 'New examples: prepares fresh examples for this direction and uses AI credits. Older examples are kept.',
        es: 'Ejemplos nuevos: prepara ejemplos nuevos para esta dirección y usa créditos de IA. Los anteriores se conservan.',
        fr: 'Nouveaux exemples : prépare de nouveaux exemples pour ce sens et utilise des crédits IA. Les anciens sont conservés.',
        ru: 'Новые примеры: для этого направления создаются новые примеры, расходуются кредиты ИИ. Старые примеры сохраняются.',
    },
    modeReview: {
        en: 'Saved only: no AI and no credits. Words without saved examples stay uncovered.',
        es: 'Solo guardadas: sin IA ni créditos. Las palabras sin ejemplos quedan sin cubrir.',
        fr: 'Enregistrées uniquement : sans IA ni crédits. Les mots sans exemple restent non couverts.',
        ru: 'Только сохранённые: без ИИ и кредитов. Слова без сохранённых примеров останутся непокрытыми.',
    },
    noEstimate: {
        en: 'We can’t give an exact price or completion time in advance.',
        es: 'No podemos indicar un precio o tiempo exactos de antemano.',
        fr: 'Impossible d’indiquer à l’avance un prix ou une durée exacts.',
        ru: 'Точную стоимость и время заранее назвать нельзя.',
    },
    startWhenReady: {
        en: 'You can start practising as soon as examples are ready.',
        es: 'Puedes empezar a practicar en cuanto haya ejemplos listos.',
        fr: 'Vous pourrez pratiquer dès que des exemples seront prêts.',
        ru: 'Начать практику можно, как только появятся готовые примеры.',
    },
    startPrep: {
        en: 'Start preparation',
        es: 'Iniciar preparación',
        fr: 'Lancer la préparation',
        ru: 'Начать подготовку',
    },
    startingPrep: {
        en: 'Sending…',
        es: 'Enviando…',
        fr: 'Envoi…',
        ru: 'Отправляем…',
    },
    aiSettings: {
        en: 'AI settings',
        es: 'Ajustes de IA',
        fr: 'Paramètres IA',
        ru: 'Настройки ИИ',
    },
    aiSettingsDesc: {
        en: 'Apply to new requests. Work already started keeps its earlier choice.',
        es: 'Se aplican a solicitudes nuevas. El trabajo en curso conserva su elección.',
        fr: 'S’appliquent aux nouvelles demandes. Le travail en cours garde son choix.',
        ru: 'Применяются к новым запросам. Уже начатая работа сохраняет прежний выбор.',
    },
    savePreference: {
        en: 'Save preference',
        es: 'Guardar preferencia',
        fr: 'Enregistrer',
        ru: 'Сохранить',
    },
    preferenceSaved: {
        en: 'Saved. Applies to your next AI request.',
        es: 'Guardado. Se aplica a tu próxima solicitud.',
        fr: 'Enregistré. S’applique à la prochaine demande.',
        ru: 'Сохранено. Применится к следующему запросу.',
    },
    unsaved: {
        en: 'Unsaved change',
        es: 'Cambio sin guardar',
        fr: 'Modification non enregistrée',
        ru: 'Изменение не сохранено',
    },
    openLibrary: {
        en: 'Saved sentences',
        es: 'Frases guardadas',
        fr: 'Phrases enregistrées',
        ru: 'Сохранённые предложения',
    },
    existingTitle: {
        en: 'A preparation is already running',
        es: 'Ya hay una preparación en curso',
        fr: 'Une préparation est déjà en cours',
        ru: 'Подготовка уже идёт',
    },
    existingBody: {
        en: 'We won’t start a second one. Continue, view its progress or stop it.',
        es: 'No iniciaremos otra. Continúa, mira el progreso o detenla.',
        fr: 'Nous n’en lançons pas une seconde. Continuez, consultez la progression ou arrêtez-la.',
        ru: 'Вторую мы не запускаем. Продолжите, посмотрите прогресс или остановите её.',
    },
    continue: {
        en: 'Continue',
        es: 'Continuar',
        fr: 'Continuer',
        ru: 'Продолжить',
    },
    viewProgress: {
        en: 'View progress',
        es: 'Ver progreso',
        fr: 'Voir la progression',
        ru: 'Смотреть прогресс',
    },
    stop: {
        en: 'Stop preparation',
        es: 'Detener preparación',
        fr: 'Arrêter la préparation',
        ru: 'Остановить подготовку',
    },
    resume: {
        en: 'Resume preparation',
        es: 'Reanudar preparación',
        fr: 'Reprendre la préparation',
        ru: 'Продолжить подготовку',
    },
    title: {
        en: 'Sentence preparation',
        es: 'Preparación de frases',
        fr: 'Préparation des phrases',
        ru: 'Подготовка предложений',
    },
    readyWords: {
        en: '{done} of {total} words ready',
        es: '{done} de {total} palabras listas',
        fr: '{done} mots prêts sur {total}',
        ru: 'Готово {done} из {total} слов',
    },
    reused: {
        en: 'Saved examples reused: {n}',
        es: 'Ejemplos guardados reutilizados: {n}',
        fr: 'Exemples réutilisés : {n}',
        ru: 'Использовано сохранённых: {n}',
    },
    generated: {
        en: 'New examples generated: {n}',
        es: 'Ejemplos nuevos generados: {n}',
        fr: 'Nouveaux exemples créés : {n}',
        ru: 'Создано новых: {n}',
    },
    countsNote: {
        en: 'One sentence can cover several words, so these counts don’t add up to coverage.',
        es: 'Una frase puede cubrir varias palabras, así que estas cifras no suman la cobertura.',
        fr: 'Une phrase peut couvrir plusieurs mots : ces chiffres ne s’additionnent pas.',
        ru: 'Одно предложение может покрывать несколько слов, поэтому эти числа не складываются в покрытие.',
    },
    overall: {
        en: 'Whole dictionary',
        es: 'Todo el diccionario',
        fr: 'Tout le dictionnaire',
        ru: 'Весь словарь',
    },
    firstRound: {
        en: 'Your round',
        es: 'Tu ronda',
        fr: 'Votre manche',
        ru: 'Ваш раунд',
    },
    coverageBar: {
        en: '{done} of {total} words covered',
        es: '{done} de {total} palabras cubiertas',
        fr: '{done} mots couverts sur {total}',
        ru: 'Покрыто {done} из {total} слов',
    },
    queued: {
        en: 'Waiting to start',
        es: 'Esperando para empezar',
        fr: 'En attente',
        ru: 'Ожидает запуска',
    },
    reusing: {
        en: 'Matching saved examples…',
        es: 'Buscando ejemplos guardados…',
        fr: 'Recherche d’exemples enregistrés…',
        ru: 'Подбираем сохранённые примеры…',
    },
    generating: {
        en: 'Generating an example…',
        es: 'Generando un ejemplo…',
        fr: 'Création d’un exemple…',
        ru: 'Создаём пример…',
    },
    stopping: {
        en: 'Stopping… The current example will finish and no next one will start.',
        es: 'Deteniendo… El ejemplo actual terminará y no empezará otro.',
        fr: 'Arrêt… L’exemple en cours se termine et aucun autre ne commencera.',
        ru: 'Останавливаем… Текущий пример будет завершён, следующий не начнётся.',
    },
    noRefund: {
        en: 'A request that already started may have used credits.',
        es: 'Una solicitud ya iniciada puede haber usado créditos.',
        fr: 'Une demande déjà lancée a pu utiliser des crédits.',
        ru: 'Уже начатый запрос мог использовать кредиты.',
    },
    paused: {
        en: 'Preparation paused',
        es: 'Preparación en pausa',
        fr: 'Préparation en pause',
        ru: 'Подготовка приостановлена',
    },
    pausedBody: {
        en: 'Ready examples are saved. Resume whenever you like — nothing restarts on its own.',
        es: 'Los ejemplos listos se guardan. Reanuda cuando quieras; nada se reinicia solo.',
        fr: 'Les exemples prêts sont enregistrés. Reprenez quand vous voulez — rien ne redémarre seul.',
        ru: 'Готовые примеры сохранены. Продолжите, когда захотите, — сама подготовка не возобновится.',
    },
    completed: {
        en: 'All words are covered',
        es: 'Todas las palabras están cubiertas',
        fr: 'Tous les mots sont couverts',
        ru: 'Все слова покрыты',
    },
    completedReuseOnly: {
        en: 'Every word was covered by saved examples — nothing new was generated.',
        es: 'Todas las palabras se cubrieron con ejemplos guardados; no se generó nada.',
        fr: 'Tous les mots ont été couverts par des exemples enregistrés — rien de nouveau créé.',
        ru: 'Все слова покрыты сохранёнными примерами — новых не создавалось.',
    },
    completedPartial: {
        en: {
            one: 'Done. {n} word has no saved example and stays uncovered.',
            other: 'Done. {n} words have no saved example and stay uncovered.',
        },
        es: {
            one: 'Listo. {n} palabra no tiene ejemplo guardado.',
            other: 'Listo. {n} palabras no tienen ejemplo guardado.',
        },
        fr: {
            one: 'Terminé. {n} mot n’a pas d’exemple enregistré.',
            other: 'Terminé. {n} mots n’ont pas d’exemple enregistré.',
        },
        ru: {
            one: 'Готово. Для {n} слова нет сохранённого примера — оно осталось непокрытым.',
            few: 'Готово. Для {n} слов нет сохранённых примеров — они остались непокрытыми.',
            many: 'Готово. Для {n} слов нет сохранённых примеров — они остались непокрытыми.',
            other: 'Готово. Для {n} слова нет сохранённых примеров.',
        },
    },
    notPractice: {
        en: 'A finished preparation isn’t a finished practice — your rounds are ready to practise.',
        es: 'Una preparación terminada no es una práctica terminada: tus rondas están listas.',
        fr: 'Une préparation terminée n’est pas une pratique terminée : vos manches sont prêtes.',
        ru: 'Завершённая подготовка — ещё не пройденная практика: раунды готовы к занятиям.',
    },
    roundsTitle: { en: 'Rounds', es: 'Rondas', fr: 'Manches', ru: 'Раунды' },
    roundN: {
        en: 'Round {i}',
        es: 'Ronda {i}',
        fr: 'Manche {i}',
        ru: 'Раунд {i}',
    },
    roundWords: {
        en: { one: '{n} word', other: '{n} words' },
        es: { one: '{n} palabra', other: '{n} palabras' },
        fr: { one: '{n} mot', other: '{n} mots' },
        ru: {
            one: '{n} слово',
            few: '{n} слова',
            many: '{n} слов',
            other: '{n} слова',
        },
    },
    roundCoverage: {
        en: '{done}/{total} ready',
        es: '{done}/{total} listas',
        fr: '{done}/{total} prêts',
        ru: 'готово {done}/{total}',
    },
    statePending: {
        en: 'Pending',
        es: 'Pendiente',
        fr: 'En attente',
        ru: 'Ожидает',
    },
    stateInProgress: {
        en: 'In progress',
        es: 'En curso',
        fr: 'En cours',
        ru: 'В процессе',
    },
    statePartial: {
        en: 'Partly ready',
        es: 'Parcialmente lista',
        fr: 'Partiellement prête',
        ru: 'Частично готов',
    },
    stateReady: { en: 'Ready', es: 'Lista', fr: 'Prête', ru: 'Готов' },
    startReady: {
        en: 'Start with ready examples',
        es: 'Empezar con ejemplos listos',
        fr: 'Commencer avec les exemples prêts',
        ru: 'Начать с готовыми примерами',
    },
    startReadyPartial: {
        en: 'Only the {done} of {total} ready words are practised — no extra generation.',
        es: 'Solo se practican las {done} de {total} palabras listas, sin generar más.',
        fr: 'Seuls les {done} mots prêts sur {total} sont pratiqués — sans nouvelle génération.',
        ru: 'В раунде будут только готовые {done} из {total} слов — без дополнительной генерации.',
    },
    startReadyFull: {
        en: 'Uses exactly the prepared examples — no extra generation.',
        es: 'Usa exactamente los ejemplos preparados, sin generar más.',
        fr: 'Utilise exactement les exemples préparés — sans nouvelle génération.',
        ru: 'Используются ровно подготовленные примеры — без дополнительной генерации.',
    },
    startDisabled: {
        en: 'No examples are ready for this round yet.',
        es: 'Todavía no hay ejemplos listos para esta ronda.',
        fr: 'Aucun exemple n’est encore prêt pour cette manche.',
        ru: 'Для этого раунда пока нет готовых примеров.',
    },
    showAllRounds: {
        en: 'Show all rounds ({n})',
        es: 'Ver todas las rondas ({n})',
        fr: 'Voir toutes les manches ({n})',
        ru: 'Показать все раунды ({n})',
    },
    hideRounds: {
        en: 'Show fewer rounds',
        es: 'Ver menos rondas',
        fr: 'Voir moins de manches',
        ru: 'Свернуть раунды',
    },
    background: {
        en: 'Continue in background',
        es: 'Continuar en segundo plano',
        fr: 'Continuer en arrière-plan',
        ru: 'Продолжить в фоне',
    },
    backgroundNote: {
        en: 'You can leave — preparation continues and stays visible on the dictionary.',
        es: 'Puedes salir: la preparación sigue y se ve en el diccionario.',
        fr: 'Vous pouvez partir : la préparation continue et reste visible sur le dictionnaire.',
        ru: 'Можно уйти — подготовка продолжится, её статус виден в словаре.',
    },
    chipRunning: {
        en: 'Preparing · {done}/{total}',
        es: 'Preparando · {done}/{total}',
        fr: 'Préparation · {done}/{total}',
        ru: 'Подготовка · {done}/{total}',
    },
    chipStopping: {
        en: 'Stopping preparation',
        es: 'Deteniendo preparación',
        fr: 'Arrêt de la préparation',
        ru: 'Подготовка останавливается',
    },
    chipPaused: {
        en: 'Preparation paused · {done}/{total}',
        es: 'Preparación en pausa · {done}/{total}',
        fr: 'Préparation en pause · {done}/{total}',
        ru: 'Подготовка на паузе · {done}/{total}',
    },
    chipAttention: {
        en: 'Preparation needs attention',
        es: 'La preparación requiere atención',
        fr: 'La préparation demande votre attention',
        ru: 'Подготовке нужно внимание',
    },
    chipCredits: {
        en: 'Preparation needs credits',
        es: 'La preparación necesita créditos',
        fr: 'Crédits nécessaires',
        ru: 'Подготовке нужны кредиты',
    },
    chipDone: {
        en: 'Preparation complete',
        es: 'Preparación completa',
        fr: 'Préparation terminée',
        ru: 'Подготовка завершена',
    },
    chipExpired: {
        en: 'Preparation is outdated',
        es: 'Preparación caducada',
        fr: 'Préparation obsolète',
        ru: 'Подготовка устарела',
    },
    submittingTitle: {
        en: 'Sending your request…',
        es: 'Enviando tu solicitud…',
        fr: 'Envoi de la demande…',
        ru: 'Отправляем запрос…',
    },
    uncertainTitle: {
        en: 'We couldn’t confirm the start',
        es: 'No pudimos confirmar el inicio',
        fr: 'Démarrage non confirmé',
        ru: 'Не удалось подтвердить запуск',
    },
    uncertainBody: {
        en: 'The request may have gone through. Check its status before sending another — that avoids paying twice.',
        es: 'Puede que la solicitud se haya enviado. Comprueba el estado antes de enviar otra para no pagar dos veces.',
        fr: 'La demande est peut-être passée. Vérifiez l’état avant d’en envoyer une autre, pour ne pas payer deux fois.',
        ru: 'Запрос мог дойти. Проверьте статус, прежде чем отправлять снова, — так вы не заплатите дважды.',
    },
    checkStatus: {
        en: 'Check status',
        es: 'Comprobar estado',
        fr: 'Vérifier l’état',
        ru: 'Проверить статус',
    },
    checking: {
        en: 'Checking whether a preparation already started…',
        es: 'Comprobando si ya empezó una preparación…',
        fr: 'Vérification d’une préparation existante…',
        ru: 'Проверяем, не запущена ли уже подготовка…',
    },
    recovered: {
        en: 'Found your preparation — it was already running.',
        es: 'Encontramos tu preparación: ya estaba en curso.',
        fr: 'Votre préparation a été retrouvée : elle était déjà en cours.',
        ru: 'Подготовка найдена — она уже шла.',
    },
    slow: {
        en: 'Status updates are slow. Showing the last known progress.',
        es: 'Las actualizaciones tardan. Se muestra el último progreso conocido.',
        fr: 'Les mises à jour tardent. Dernière progression connue affichée.',
        ru: 'Обновление статуса задерживается. Показан последний известный прогресс.',
    },
    credits: {
        en: 'Not enough AI credits',
        es: 'Créditos de IA insuficientes',
        fr: 'Crédits IA insuffisants',
        ru: 'Недостаточно кредитов ИИ',
    },
    creditsBody: {
        en: 'Ready examples are saved. Top up your credits and resume — nothing prepared is lost. “Saved only” mode stays free.',
        es: 'Los ejemplos listos se guardan. Recarga créditos y reanuda. El modo «Solo guardadas» sigue siendo gratis.',
        fr: 'Les exemples prêts sont enregistrés. Rechargez vos crédits et reprenez. Le mode « Enregistrées uniquement » reste gratuit.',
        ru: 'Готовые примеры сохранены. Пополните кредиты и продолжите — подготовленное не потеряется. Режим «Только сохранённые» бесплатен.',
    },
    capacity: {
        en: 'The service is busy right now',
        es: 'El servicio está ocupado',
        fr: 'Le service est saturé',
        ru: 'Сервис временно перегружен',
    },
    capacityBody: {
        en: 'This is temporary. Ready examples are saved — resume a little later.',
        es: 'Es temporal. Los ejemplos listos se guardan; reanuda un poco más tarde.',
        fr: 'C’est temporaire. Les exemples prêts sont enregistrés — reprenez un peu plus tard.',
        ru: 'Это временно. Готовые примеры сохранены — продолжите чуть позже.',
    },
    model: {
        en: 'AI is unavailable right now',
        es: 'La IA no está disponible',
        fr: 'L’IA est indisponible',
        ru: 'ИИ сейчас недоступен',
    },
    modelBody: {
        en: 'Try again later. Ready examples are saved.',
        es: 'Reinténtalo más tarde. Los ejemplos listos se guardan.',
        fr: 'Réessayez plus tard. Les exemples prêts sont conservés.',
        ru: 'Повторите позже. Готовые примеры сохранены.',
    },
    provider: {
        en: 'An example couldn’t be generated',
        es: 'No se pudo generar un ejemplo',
        fr: 'Un exemple n’a pas pu être créé',
        ru: 'Не удалось создать пример',
    },
    providerBody: {
        en: 'The AI service failed. Ready examples are saved — resume when you’re ready.',
        es: 'Falló el servicio de IA. Los ejemplos listos se guardan; reanuda cuando quieras.',
        fr: 'Le service IA a échoué. Les exemples prêts sont enregistrés — reprenez quand vous voulez.',
        ru: 'Сбой на стороне ИИ. Готовые примеры сохранены — продолжите, когда будете готовы.',
    },
    network: {
        en: 'You’re offline',
        es: 'Sin conexión',
        fr: 'Vous êtes hors ligne',
        ru: 'Нет соединения',
    },
    networkBody: {
        en: 'Showing the last known progress. Preparation may still be running — we’ll check again when you’re back online.',
        es: 'Se muestra el último progreso. La preparación puede seguir; volveremos a comprobar al reconectar.',
        fr: 'Dernière progression affichée. La préparation continue peut-être — nouvelle vérification au retour de la connexion.',
        ru: 'Показан последний известный прогресс. Подготовка может продолжаться — проверим снова, когда появится соединение.',
    },
    reconnect: {
        en: 'Check again',
        es: 'Comprobar de nuevo',
        fr: 'Vérifier à nouveau',
        ru: 'Проверить снова',
    },
    openAiSettings: {
        en: 'Open AI settings',
        es: 'Abrir ajustes de IA',
        fr: 'Ouvrir les paramètres IA',
        ru: 'Открыть настройки ИИ',
    },
    stale: {
        en: 'Preparation is outdated',
        es: 'La preparación está desactualizada',
        fr: 'Préparation obsolète',
        ru: 'Подготовка устарела',
    },
    staleBody: {
        en: 'The dictionary words or the direction changed. Start a new “Saved first” preparation — saved examples will be reused.',
        es: 'Cambiaron las palabras o la dirección. Inicia una nueva preparación «Primero guardadas»: se reutilizarán los ejemplos.',
        fr: 'Les mots ou le sens ont changé. Lancez une nouvelle préparation « Enregistrées d’abord » — les exemples seront réutilisés.',
        ru: 'Слова словаря или направление изменились. Начните новую подготовку «Сначала сохранённые» — сохранённые примеры будут использованы.',
    },
    expiredBody: {
        en: 'This preparation is no longer available. Older inactive preparations expire after 7 days; resumable pauses are kept. Your saved examples are still in the library.',
        es: 'Esta preparación ya no está disponible. Las preparaciones inactivas antiguas caducan tras 7 días; las pausas reanudables se conservan. Tus ejemplos siguen en la biblioteca.',
        fr: 'Cette préparation n’est plus disponible. Les anciennes préparations inactives expirent après 7 jours ; les pauses reprenables sont conservées. Vos exemples restent dans la bibliothèque.',
        ru: 'Эта подготовка больше недоступна. Старые неактивные подготовки удаляются через 7 дней; паузы с возможностью продолжения сохраняются. Примеры остались в библиотеке.',
    },
    startAgain: {
        en: 'Start a new saved-first preparation',
        es: 'Nueva preparación «Primero guardadas»',
        fr: 'Nouvelle préparation « Enregistrées d’abord »',
        ru: 'Начать заново: «Сначала сохранённые»',
    },
    quota: {
        en: 'Too many saved preparations',
        es: 'Demasiadas preparaciones guardadas',
        fr: 'Trop de préparations enregistrées',
        ru: 'Слишком много сохранённых подготовок',
    },
    quotaBody: {
        en: 'You can keep up to 20 preparations with examples. Finish one or wait for older ones to expire — saved examples aren’t affected.',
        es: 'Puedes tener hasta 20 preparaciones con ejemplos. Termina alguna o espera a que caduquen; los ejemplos no se ven afectados.',
        fr: 'Vous pouvez conserver 20 préparations avec exemples. Terminez-en une ou attendez l’expiration — les exemples ne sont pas touchés.',
        ru: 'Можно хранить до 20 подготовок с примерами. Завершите одну или дождитесь окончания срока хранения — сохранённые примеры не пострадают.',
    },
    revoked: {
        en: 'Access to this dictionary was removed',
        es: 'Se retiró el acceso al diccionario',
        fr: 'L’accès à ce dictionnaire a été retiré',
        ru: 'Доступ к словарю закрыт',
    },
    revokedBody: {
        en: 'Preparation and practice for this dictionary have stopped. Your history is kept.',
        es: 'La preparación y la práctica se detuvieron. Tu historial se conserva.',
        fr: 'La préparation et la pratique sont arrêtées. Votre historique est conservé.',
        ru: 'Подготовка и практика для этого словаря остановлены. Ваша история сохранена.',
    },
    session: {
        en: 'You’ve been signed out',
        es: 'Se cerró tu sesión',
        fr: 'Vous avez été déconnecté',
        ru: 'Сеанс завершён',
    },
    sessionBody: {
        en: 'Sign in again to see this preparation. Nothing was started on your behalf.',
        es: 'Inicia sesión de nuevo para ver esta preparación. No se inició nada en tu nombre.',
        fr: 'Reconnectez-vous pour voir cette préparation. Rien n’a été lancé à votre place.',
        ru: 'Войдите снова, чтобы увидеть подготовку. Ничего не запускалось от вашего имени.',
    },
    removedDict: {
        en: 'This dictionary was removed',
        es: 'Este diccionario se eliminó',
        fr: 'Ce dictionnaire a été supprimé',
        ru: 'Словарь удалён',
    },
    removedDictBody: {
        en: 'Preparation stopped and its examples are no longer available.',
        es: 'La preparación se detuvo y sus ejemplos ya no están disponibles.',
        fr: 'La préparation s’est arrêtée et ses exemples ne sont plus disponibles.',
        ru: 'Подготовка остановлена, её примеры больше недоступны.',
    },
    toLibrary: {
        en: 'Go to my dictionaries',
        es: 'Ir a mis diccionarios',
        fr: 'Aller à mes dictionnaires',
        ru: 'К моим словарям',
    },
    signIn: {
        en: 'Sign in',
        es: 'Iniciar sesión',
        fr: 'Se connecter',
        ru: 'Войти',
    },
    close: { en: 'Close', es: 'Cerrar', fr: 'Fermer', ru: 'Закрыть' },
    savedOnlyZero: {
        en: 'No AI credits: “Saved only” still works for free.',
        es: 'Sin créditos: «Solo guardadas» sigue siendo gratis.',
        fr: 'Aucun crédit : « Enregistrées uniquement » reste gratuit.',
        ru: 'Кредитов нет — режим «Только сохранённые» работает бесплатно.',
    },
    liveProgress: {
        en: '{done} of {total} words ready',
        es: '{done} de {total} palabras listas',
        fr: '{done} mots prêts sur {total}',
        ru: 'Готово {done} из {total} слов',
    },
} satisfies Record<string, Row>;

export function usePreparationCopy() {
    const { locale } = useI18n();
    function P(
        key: keyof typeof PREPARATION,
        values: Record<string, number | string> = {},
    ) {
        const value: string | Plural = PREPARATION[key][locale];
        let text: string;
        if (typeof value === 'string') {
            text = value;
        } else {
            text =
                value[
                    new Intl.PluralRules(locale).select(Number(values.n ?? 0))
                ] ?? value.other;
        }

        return text.replace(/\{(\w+)\}/g, (_, name: string) =>
            String(values[name] ?? ''),
        );
    }

    return {
        P,
        num: (value: number) => new Intl.NumberFormat(locale).format(value),
    };
}
