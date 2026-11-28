'use client';
import {
    useI18n,
    englishMessage,
    type EnglishMessageCatalog,
} from '@/fsd/shared/i18n';
const translations = {
    'Review only': {
        ru: 'Только повторение',
        es: 'Solo repaso',
        fr: 'Révision uniquement',
    },
    'New only': {
        ru: 'Только новые',
        es: 'Solo nuevos',
        fr: 'Nouveaux uniquement',
    },

    'Your answer and exercise are kept': {
        ru: 'Ваш ответ и упражнение сохраняются',
        fr: 'Votre réponse et votre exercice sont conservés',
        es: 'Tu respuesta y tu ejercicio se conservan',
    },
    'Work that already started may still use credits.': {
        ru: 'Уже начатая работа может потребовать кредиты.',
        fr: 'Le travail déjà commencé peut encore utiliser des crédits.',
        es: 'El trabajo ya iniciado puede seguir usando créditos.',
    },
    Close: { ru: 'Закрыть', fr: 'Fermer', es: 'Cerrar' },
    'AI settings': {
        ru: 'Настройки ИИ',
        fr: 'Paramètres IA',
        es: 'Ajustes de IA',
    },
    'Enter full screen': {
        ru: 'На весь экран',
        fr: 'Plein écran',
        es: 'Pantalla completa',
    },
    'Exit full screen': {
        ru: 'Выйти из полноэкранного режима',
        fr: 'Quitter le plein écran',
        es: 'Salir de pantalla completa',
    },
    'Show reference — free': {
        ru: 'Показать пример — бесплатно',
        fr: 'Afficher la référence — gratuit',
        es: 'Mostrar referencia — gratis',
    },
    'Compare with reference — free': {
        ru: 'Сравнить с примером — бесплатно',
        fr: 'Comparer à la référence — gratuit',
        es: 'Comparar con referencia — gratis',
    },
    'Checking…': { ru: 'Проверяем…', fr: 'Vérification…', es: 'Comprobando…' },
    'Revealing…': { ru: 'Открываем…', fr: 'Affichage…', es: 'Mostrando…' },
    'Preparing a sentence': {
        ru: 'Подготавливаем предложение',
        fr: 'Préparation de la phrase',
        es: 'Preparando una frase',
    },
    'Checking your answer': {
        ru: 'Проверяем ваш ответ',
        fr: 'Vérification de votre réponse',
        es: 'Comprobando tu respuesta',
    },
    'waiting to start': {
        ru: 'ожидание начала',
        fr: 'en attente du démarrage',
        es: 'esperando para empezar',
    },
    'Stop request': {
        ru: 'Остановить запрос',
        fr: 'Arrêter la demande',
        es: 'Detener solicitud',
    },
    'Uses the AI preference chosen when this check started.': {
        ru: 'Используется модель ИИ, выбранная при запуске проверки.',
        fr: 'Utilise le modèle IA choisi au démarrage de cette vérification.',
        es: 'Usa el modelo de IA elegido al iniciar esta comprobación.',
    },
    'Check with AI evaluates meaning, grammar and required words — may need credits.':
        {
            ru: 'Проверка с ИИ оценивает смысл, грамматику и обязательные слова — может потребовать кредиты.',
            fr: 'La vérification IA évalue le sens, la grammaire et les mots requis — des crédits peuvent être nécessaires.',
            es: 'La IA evalúa el significado, la gramática y las palabras requeridas — puede necesitar créditos.',
        },
    'The free reference action needs no AI.': {
        ru: 'Проверка по сохранённому примеру не использует ИИ.',
        fr: 'La référence gratuite ne nécessite aucune IA.',
        es: 'La referencia gratuita no necesita IA.',
    },
    'Reveals one saved translation. No comparison is made without an answer.': {
        ru: 'Показывает один сохранённый перевод. Без ответа сравнение не выполняется.',
        fr: 'Affiche une traduction enregistrée. Sans réponse, aucune comparaison n’est faite.',
        es: 'Muestra una traducción guardada. Sin respuesta no se realiza comparación.',
    },
    'Revealing records a manual review — no grade, no credits.': {
        ru: 'Показ примера считается ручной проверкой — без оценки и списания кредитов.',
        fr: 'Afficher la référence enregistre une révision manuelle — sans note ni crédits.',
        es: 'Mostrar la referencia registra una revisión manual — sin nota ni créditos.',
    },
    'Last sentence.': {
        ru: 'Последнее предложение.',
        fr: 'Dernière phrase.',
        es: 'Última frase.',
    },
    'Check, compare or skip this sentence to see your results.': {
        ru: 'Проверьте, сравните или пропустите это предложение, чтобы увидеть результаты.',
        fr: 'Vérifiez, comparez ou passez cette phrase pour voir vos résultats.',
        es: 'Comprueba, compara u omite esta frase para ver tus resultados.',
    },
    Sentence: { ru: 'Предложение', fr: 'Phrase', es: 'Frase' },
    'Two ways to check': {
        ru: 'Два способа проверки',
        fr: 'Deux façons de vérifier',
        es: 'Dos formas de comprobar',
    },
    'Required word': {
        ru: 'Обязательное слово',
        fr: 'Mot requis',
        es: 'Palabra obligatoria',
    },
    'Extra help': {
        ru: 'Дополнительная подсказка',
        fr: 'Aide supplémentaire',
        es: 'Ayuda adicional',
    },
    'Across your sessions: {seen} of {total} words seen.': {
        ru: 'За все занятия: просмотрено {seen} из {total} слов.',
        fr: 'Toutes vos séances : {seen} mots vus sur {total}.',
        es: 'En todas tus sesiones: {seen} de {total} palabras vistas.',
    },
    'Your unsent draft will be discarded. An AI task or reference review already started may continue and be saved to your personal history. Leaving does not cancel pending work or guarantee a refund.':
        {
            ru: 'Неотправленный ответ будет удалён. Запущенная задача ИИ или просмотр эталона могут продолжиться и сохраниться в вашей истории. Выход не отменяет работу и не гарантирует возврат кредитов.',
            fr: 'Votre brouillon non envoyé sera supprimé. Une tâche IA ou une consultation de référence déjà lancée peut continuer et être enregistrée dans votre historique. Quitter ne les annule pas et ne garantit aucun remboursement.',
            es: 'Tu borrador sin enviar se descartará. Una tarea de IA o consulta de referencia ya iniciada puede continuar y guardarse en tu historial. Salir no cancela el trabajo ni garantiza un reembolso.',
        },
    'AI checked': {
        ru: 'Проверено ИИ',
        fr: 'Vérifié par IA',
        es: 'Comprobado por IA',
    },
    Hint: { ru: 'Подсказка', fr: 'Indice', es: 'Pista' },
    'Close hint': {
        ru: 'Закрыть подсказку',
        fr: 'Fermer l’indice',
        es: 'Cerrar pista',
    },
    'Hint legend': {
        ru: 'Обозначения подсказок',
        fr: 'Légende des indices',
        es: 'Leyenda de pistas',
    },
    'Support only — not required and not added to your dictionary.': {
        ru: 'Это только помощь: слово не обязательное и не добавляется в словарь.',
        fr: 'Une aide seulement : ce mot n’est pas requis et n’est pas ajouté au dictionnaire.',
        es: 'Solo ayuda: no es obligatoria ni se añade al diccionario.',
    },
    'Use this dictionary word. Inflected forms are fine.': {
        ru: 'Используйте это слово из словаря. Можно менять его форму.',
        fr: 'Utilisez ce mot du dictionnaire. Les formes fléchies sont acceptées.',
        es: 'Usa esta palabra del diccionario. Se admiten formas flexionadas.',
    },
    'Hints are free and never lower your score.': {
        ru: 'Подсказки бесплатны и не снижают оценку.',
        fr: 'Les indices sont gratuits et ne baissent jamais la note.',
        es: 'Las pistas son gratuitas y no reducen la nota.',
    },
    'This saved example has dictionary hints only.': {
        ru: 'В этом сохранённом примере есть только словарные подсказки.',
        fr: 'Cet exemple enregistré ne contient que des indices du dictionnaire.',
        es: 'Este ejemplo guardado solo tiene pistas del diccionario.',
    },
    'Select, tap or Tab to a marked word to see its hint.': {
        ru: 'Нажмите на отмеченное слово или выберите его клавишей Tab, чтобы открыть подсказку.',
        fr: 'Sélectionnez un mot marqué, au toucher ou avec Tab, pour voir son indice.',
        es: 'Selecciona una palabra marcada, con un toque o Tab, para ver su pista.',
    },
    'Free comparison': {
        ru: 'Бесплатное сравнение',
        fr: 'Comparaison gratuite',
        es: 'Comparación gratuita',
    },
    'No AI score': {
        ru: 'Без оценки ИИ',
        fr: 'Sans note IA',
        es: 'Sin nota de IA',
    },
    'Hide reference': {
        ru: 'Скрыть пример ответа',
        fr: 'Masquer la référence',
        es: 'Ocultar referencia',
    },
    'Show reference': {
        ru: 'Показать пример ответа',
        fr: 'Afficher la référence',
        es: 'Mostrar referencia',
    },
    'Matches the saved example after normalization.': {
        ru: 'После нормализации ответ совпадает с сохранённым примером.',
        fr: 'La réponse correspond à l’exemple enregistré après normalisation.',
        es: 'La respuesta coincide con el ejemplo guardado tras normalizarla.',
    },
    'Different from this example. Another translation may still be valid.': {
        ru: 'Ответ отличается от примера. Другой перевод тоже может быть правильным.',
        fr: 'La réponse diffère de cet exemple. Une autre traduction peut être valable.',
        es: 'La respuesta difiere del ejemplo. Otra traducción también puede ser válida.',
    },
    'Reference read without an answer.': {
        ru: 'Пример просмотрен без введённого ответа.',
        fr: 'Référence consultée sans réponse saisie.',
        es: 'Referencia consultada sin escribir una respuesta.',
    },
    'Comparison ignores case, spacing, punctuation and apostrophe style. Accents and word order matter.':
        {
            ru: 'При сравнении учитываются только значимые различия: регистр, лишние пробелы, пунктуация и вид апострофов игнорируются. Диакритика и порядок слов важны.',
            fr: 'La comparaison ignore la casse, les espaces, la ponctuation et le style des apostrophes. Les accents et l’ordre des mots comptent.',
            es: 'La comparación ignora mayúsculas, espacios, puntuación y estilo de apóstrofes. Los acentos y el orden de palabras importan.',
        },
    'No answer entered.': {
        ru: 'Ответ не введён.',
        fr: 'Aucune réponse saisie.',
        es: 'No se ha escrito una respuesta.',
    },
    'Reference translation — one valid answer': {
        ru: 'Пример перевода — один из возможных ответов',
        fr: 'Traduction de référence — une réponse valable',
        es: 'Traducción de referencia: una respuesta válida',
    },
    'Compare current answer again': {
        ru: 'Сравнить текущий ответ ещё раз',
        fr: 'Comparer à nouveau la réponse actuelle',
        es: 'Comparar de nuevo la respuesta actual',
    },
    'Works without AI or credits. A match is a text comparison, not a language-quality grade.':
        {
            ru: 'Работает без ИИ и кредитов. Совпадение текста не является оценкой качества перевода.',
            fr: 'Fonctionne sans IA ni crédits. Une correspondance de texte n’est pas une note de qualité linguistique.',
            es: 'Funciona sin IA ni créditos. La coincidencia de texto no es una nota de calidad lingüística.',
        },
    'Saved replay': {
        ru: 'Повтор сохранённых примеров',
        fr: 'Répétition enregistrée',
        es: 'Repetición guardada',
    },
    'Practice round': {
        ru: 'Раунд практики',
        fr: 'Séance de pratique',
        es: 'Ronda de práctica',
    },
    'Replay complete': {
        ru: 'Повтор завершён',
        fr: 'Répétition terminée',
        es: 'Repetición completada',
    },
    'Examples presented': {
        ru: 'Показано примеров',
        fr: 'Exemples présentés',
        es: 'Ejemplos presentados',
    },
    'Selected words seen': {
        ru: 'Показано выбранных слов',
        fr: 'Mots sélectionnés rencontrés',
        es: 'Palabras seleccionadas vistas',
    },
    Skipped: { ru: 'Пропущено', fr: 'Ignorés', es: 'Omitidos' },
    'AI ratings this round': {
        ru: 'Оценки ИИ в этом раунде',
        fr: 'Notes IA de cette séance',
        es: 'Notas de IA de esta ronda',
    },
    'Every example was skipped. The round is complete but ungraded.': {
        ru: 'Все примеры пропущены. Раунд завершён без оценки.',
        fr: 'Tous les exemples ont été ignorés. La séance est terminée sans note.',
        es: 'Se omitieron todos los ejemplos. La ronda terminó sin nota.',
    },
    'No AI checks this round. Manual reviews are never graded.': {
        ru: 'В этом раунде нет проверок ИИ. Самостоятельная сверка не получает оценку.',
        fr: 'Aucune vérification IA dans cette séance. Les révisions manuelles ne sont jamais notées.',
        es: 'No hay comprobaciones de IA en esta ronda. Las revisiones manuales nunca reciben nota.',
    },
    'These counts describe this round, not mastery. AI checks and manual reviews are counted separately.':
        {
            ru: 'Эти числа показывают действия в раунде, а не степень освоения. Проверки ИИ и самостоятельные сверки учитываются отдельно.',
            fr: 'Ces chiffres décrivent la séance, pas la maîtrise. Les vérifications IA et les révisions manuelles sont comptées séparément.',
            es: 'Estas cifras describen la ronda, no el dominio. Las comprobaciones de IA y revisiones manuales se cuentan por separado.',
        },
    'Last example': {
        ru: 'Последний пример',
        fr: 'Dernier exemple',
        es: 'Último ejemplo',
    },
    'Hide details': {
        ru: 'Скрыть подробности',
        fr: 'Masquer les détails',
        es: 'Ocultar detalles',
    },
    'Show details': {
        ru: 'Показать подробности',
        fr: 'Afficher les détails',
        es: 'Mostrar detalles',
    },
    'Skipped — no AI check or manual review.': {
        ru: 'Пропущено — без проверки ИИ и самостоятельной сверки.',
        fr: 'Ignoré — sans vérification IA ni révision manuelle.',
        es: 'Omitido: sin comprobación de IA ni revisión manual.',
    },
    'This round’s examples': {
        ru: 'Примеры этого раунда',
        fr: 'Exemples de cette séance',
        es: 'Ejemplos de esta ronda',
    },
    'Repeat these exact examples': {
        ru: 'Повторить эти же примеры',
        fr: 'Répéter exactement ces exemples',
        es: 'Repetir estos mismos ejemplos',
    },
    'Same examples and order, with fresh answers. Examples and hints are free; AI checks may use credits.':
        {
            ru: 'Те же примеры в том же порядке, с новыми ответами. Примеры и подсказки бесплатны; проверки ИИ могут расходовать кредиты.',
            fr: 'Les mêmes exemples dans le même ordre, avec de nouvelles réponses. Les exemples et indices sont gratuits ; les vérifications IA peuvent utiliser des crédits.',
            es: 'Los mismos ejemplos en el mismo orden, con respuestas nuevas. Los ejemplos y pistas son gratis; las comprobaciones de IA pueden usar créditos.',
        },
    'Generate new examples': {
        ru: 'Создать новые примеры',
        fr: 'Générer de nouveaux exemples',
        es: 'Generar ejemplos nuevos',
    },
    'Fresh examples for the same words. Requires AI and may use credits. Previous examples are kept.':
        {
            ru: 'Новые примеры для тех же слов. Требуется ИИ, могут расходоваться кредиты. Прежние примеры сохраняются.',
            fr: 'De nouveaux exemples pour les mêmes mots. Nécessite l’IA et peut utiliser des crédits. Les exemples précédents sont conservés.',
            es: 'Ejemplos nuevos para las mismas palabras. Requiere IA y puede usar créditos. Se conservan los ejemplos anteriores.',
        },
    'Check without AI — free': {
        ru: 'Проверить без ИИ — бесплатно',
        fr: 'Vérifier sans IA — gratuit',
        es: 'Comprobar sin IA: gratis',
    },
    'Skip and finish': {
        ru: 'Пропустить и завершить',
        fr: 'Ignorer et terminer',
        es: 'Omitir y terminar',
    },
    'Ignored differences:': {
        ru: 'Не учитываются:',
        fr: 'Différences ignorées :',
        es: 'Diferencias ignoradas:',
    },
    Case: { ru: 'Регистр', fr: 'Casse', es: 'Mayúsculas' },
    Spacing: { ru: 'Пробелы', fr: 'Espacement', es: 'Espacios' },
    Punctuation: { ru: 'Пунктуация', fr: 'Ponctuation', es: 'Puntuación' },
    'Apostrophe style': {
        ru: 'Вид апострофа',
        fr: 'Style d’apostrophe',
        es: 'Estilo del apóstrofe',
    },
    'Unicode form': {
        ru: 'Форма Unicode',
        fr: 'Forme Unicode',
        es: 'Forma Unicode',
    },
    'Dictionary batch': {
        ru: 'Слова из словаря',
        fr: 'Lot du dictionnaire',
        es: 'Lote del diccionario',
    },
    'Each round uses up to {limit} words. A dictionary batch uses the first eligible words. Choose entries to practise other words.':
        {
            ru: 'В одном раунде — до {limit} слов. Из словаря берутся первые подходящие слова. Выберите слова вручную, чтобы потренировать другие.',
            fr: 'Chaque session contient au plus {limit} mots. Un lot du dictionnaire utilise les premiers mots admissibles. Choisissez les entrées pour pratiquer d’autres mots.',
            es: 'Cada ronda incluye hasta {limit} palabras. Un lote del diccionario usa las primeras palabras válidas. Elige las entradas para practicar otras palabras.',
        },
    'Batch limit reached. Deselect a word to choose another.': {
        ru: 'Лимит слов достигнут. Снимите выбор со слова, чтобы выбрать другое.',
        fr: 'Limite du lot atteinte. Désélectionnez un mot pour en choisir un autre.',
        es: 'Límite del lote alcanzado. Desmarca una palabra para elegir otra.',
    },
    'Sentence practice': {
        ru: 'Практика предложений',
        fr: 'Pratique des phrases',
        es: 'Práctica de frases',
    },
    Direction: { ru: 'Направление', fr: 'Sens', es: 'Dirección' },
    'Explanation language': {
        ru: 'Язык пояснений',
        fr: 'Langue des explications',
        es: 'Idioma de explicación',
    },
    Vocabulary: { ru: 'Словарные слова', fr: 'Vocabulaire', es: 'Vocabulario' },
    'All eligible entries': {
        ru: 'Все подходящие слова',
        fr: 'Toutes les entrées admissibles',
        es: 'Todas las entradas válidas',
    },
    'Choose entries': {
        ru: 'Выбрать слова',
        fr: 'Choisir les entrées',
        es: 'Elegir entradas',
    },
    'Search entries': {
        ru: 'Поиск слов',
        fr: 'Rechercher des entrées',
        es: 'Buscar entradas',
    },
    'Select all shown': {
        ru: 'Выбрать показанные',
        fr: 'Sélectionner les entrées affichées',
        es: 'Seleccionar las mostradas',
    },
    Clear: { ru: 'Очистить', fr: 'Effacer', es: 'Borrar' },
    Sentences: { ru: 'Предложения', fr: 'Phrases', es: 'Frases' },
    'Saved first': {
        ru: 'Сначала сохранённые',
        fr: 'Enregistrées en premier',
        es: 'Guardadas primero',
    },
    'Generate new sentences': {
        ru: 'Генерировать новые',
        fr: 'Générer de nouvelles phrases',
        es: 'Generar frases nuevas',
    },
    'Review saved only': {
        ru: 'Только сохранённые',
        fr: 'Réviser les phrases enregistrées',
        es: 'Repasar solo las guardadas',
    },
    'Start in a dialog': {
        ru: 'Начать в диалоге',
        fr: 'Démarrer dans une fenêtre',
        es: 'Empezar en un diálogo',
    },
    'Start in full screen': {
        ru: 'Начать на весь экран',
        fr: 'Démarrer en plein écran',
        es: 'Empezar a pantalla completa',
    },
    'Loading entries': {
        ru: 'Загрузка слов',
        fr: 'Chargement des entrées',
        es: 'Cargando entradas',
    },
    'Preparing practice': {
        ru: 'Подготовка практики',
        fr: 'Préparation de la pratique',
        es: 'Preparando la práctica',
    },
    'Load more entries': {
        ru: 'Загрузить ещё слова',
        fr: 'Charger plus d’entrées',
        es: 'Cargar más entradas',
    },
    'No entries match your search.': {
        ru: 'По вашему запросу ничего не найдено.',
        fr: 'Aucune entrée ne correspond à votre recherche.',
        es: 'Ninguna entrada coincide con tu búsqueda.',
    },
    'Translate sentences using your dictionary words. Saved sentences and reference answers can be reused.':
        {
            ru: 'Переводите предложения со словами из словаря. Сохранённые предложения и эталонные переводы доступны повторно.',
            fr: 'Traduisez des phrases avec les mots de votre dictionnaire. Les phrases et réponses de référence enregistrées sont réutilisables.',
            es: 'Traduce frases con las palabras de tu diccionario. Puedes reutilizar frases y respuestas de referencia guardadas.',
        },
    'Use saved, uncompleted sentences first; generate more when needed.': {
        ru: 'Сначала используйте сохранённые незавершённые предложения, затем создавайте новые.',
        fr: 'Utilisez d’abord les phrases enregistrées non terminées ; générez-en ensuite si nécessaire.',
        es: 'Usa primero las frases guardadas sin completar; genera más cuando sea necesario.',
    },
    'Add fresh sentences. Earlier generations stay saved.': {
        ru: 'Добавляйте новые предложения. Предыдущие сохраняются.',
        fr: 'Ajoutez de nouvelles phrases. Les générations précédentes restent enregistrées.',
        es: 'Añade frases nuevas. Las generaciones anteriores siguen guardadas.',
    },
    'Reuse saved sentences, including completed ones. No generation.': {
        ru: 'Повторяйте сохранённые предложения, включая завершённые. Без генерации.',
        fr: 'Réutilisez les phrases enregistrées, même terminées. Aucune génération.',
        es: 'Reutiliza frases guardadas, incluidas las completadas. Sin generación.',
    },
    'Exposure counts are not mastery scores. Generating sentences and checking with AI use credits. Showing a saved reference answer is free.':
        {
            ru: 'Число встреч со словами не оценивает их знание. Генерация и проверка ИИ используют кредиты. Показ сохранённого эталона бесплатен.',
            fr: 'Ces compteurs ne mesurent pas la maîtrise. La génération et la vérification IA utilisent des crédits. Afficher une réponse de référence enregistrée est gratuit.',
            es: 'Estos recuentos no miden el dominio. Generar y comprobar con IA usa créditos. Mostrar una referencia guardada es gratis.',
        },
    'No eligible entries. Add complete translations to your dictionary first.':
        {
            ru: 'Нет подходящих слов. Сначала добавьте в словарь полные переводы.',
            fr: 'Aucune entrée admissible. Ajoutez d’abord des traductions complètes à votre dictionnaire.',
            es: 'No hay entradas válidas. Añade primero traducciones completas a tu diccionario.',
        },
    'No saved sentences yet. Choose Saved first or Generate new sentences to create them.':
        {
            ru: 'Сохранённых предложений пока нет. Выберите «Сначала сохранённые» или «Генерировать новые».',
            fr: 'Aucune phrase enregistrée. Choisissez « Enregistrées en premier » ou « Générer de nouvelles phrases ».',
            es: 'Aún no hay frases guardadas. Elige «Guardadas primero» o «Generar frases nuevas».',
        },
    Summary: { ru: 'Итоги', fr: 'Résumé', es: 'Resumen' },
    History: { ru: 'История', fr: 'Historique', es: 'Historial' },
    Fullscreen: {
        ru: 'На весь экран',
        fr: 'Plein écran',
        es: 'Pantalla completa',
    },
    'Switch to dialog': {
        ru: 'Перейти в диалог',
        fr: 'Passer en fenêtre',
        es: 'Cambiar a diálogo',
    },
    'Close practice': {
        ru: 'Закрыть практику',
        fr: 'Fermer la pratique',
        es: 'Cerrar práctica',
    },
    'Check with AI': {
        ru: 'Проверить с ИИ',
        fr: 'Vérifier avec l’IA',
        es: 'Comprobar con IA',
    },
    'Show reference answer': {
        ru: 'Показать эталон',
        fr: 'Afficher la réponse de référence',
        es: 'Mostrar respuesta de referencia',
    },
    'Next sentence': {
        ru: 'Следующее предложение',
        fr: 'Phrase suivante',
        es: 'Siguiente frase',
    },
    'AI preferences': {
        ru: 'Настройки ИИ',
        fr: 'Préférences IA',
        es: 'Preferencias de IA',
    },
    'Round complete': {
        ru: 'Раунд завершён',
        fr: 'Tour terminé',
        es: 'Ronda completada',
    },
    'All selected words have appeared. You can finish the last answer or view your results.':
        {
            ru: 'Все выбранные слова встретились. Можно закончить последний ответ или посмотреть результаты.',
            fr: 'Tous les mots sélectionnés sont apparus. Terminez la dernière réponse ou consultez vos résultats.',
            es: 'Han aparecido todas las palabras seleccionadas. Puedes terminar la última respuesta o ver tus resultados.',
        },
    'Reuse saved sentences, including completed ones; generate only for words without saved examples.':
        {
            ru: 'Использовать сохранённые предложения, включая завершённые; генерировать только для слов без сохранённых примеров.',
            fr: 'Réutilisez les phrases enregistrées, même terminées ; générez seulement pour les mots sans exemple enregistré.',
            es: 'Reutiliza frases guardadas, incluso completadas; genera solo para palabras sin ejemplos guardados.',
        },
    'saved sentences': {
        ru: 'сохранённых предложений',
        fr: 'phrases enregistrées',
        es: 'frases guardadas',
    },
    'AI task queued': {
        ru: 'Задача ИИ в очереди',
        fr: 'Tâche IA en attente',
        es: 'Tarea de IA en cola',
    },
    'AI task running': {
        ru: 'Задача ИИ выполняется',
        fr: 'Tâche IA en cours',
        es: 'Tarea de IA en curso',
    },
    'Cancel task': {
        ru: 'Отменить задачу',
        fr: 'Annuler la tâche',
        es: 'Cancelar tarea',
    },
    'Generating a sentence. Your previous sentences stay saved.': {
        ru: 'Генерируется предложение. Предыдущие предложения сохранены.',
        fr: 'Une phrase est en cours de génération. Vos phrases précédentes restent enregistrées.',
        es: 'Se está generando una frase. Tus frases anteriores siguen guardadas.',
    },
    'Checking your submitted answer. Your answer is kept.': {
        ru: 'Проверяется отправленный ответ. Ваш ответ сохранён.',
        fr: 'Votre réponse envoyée est en cours de vérification. Elle est conservée.',
        es: 'Se está comprobando tu respuesta enviada. Tu respuesta se conserva.',
    },
    'Cancellation does not guarantee a refund for work already started.': {
        ru: 'Отмена не гарантирует возврат кредитов за уже начатую работу.',
        fr: 'L’annulation ne garantit pas le remboursement du travail déjà commencé.',
        es: 'Cancelar no garantiza el reembolso del trabajo ya iniciado.',
    },
    'Native fullscreen is unavailable. Practice fills the window; your session is preserved.':
        {
            ru: 'Полноэкранный режим браузера недоступен. Практика занимает окно; сеанс сохранён.',
            fr: 'Le plein écran natif est indisponible. La pratique remplit la fenêtre ; votre session est conservée.',
            es: 'La pantalla completa nativa no está disponible. La práctica ocupa la ventana; tu sesión se conserva.',
        },
    'The task may still be running. Recover its result before submitting again.':
        {
            ru: 'Задача может продолжать выполняться. Получите её результат перед повторной отправкой.',
            fr: 'La tâche est peut-être encore en cours. Récupérez son résultat avant de renvoyer une réponse.',
            es: 'La tarea puede seguir ejecutándose. Recupera su resultado antes de volver a enviar.',
        },
    'Loading sentence': {
        ru: 'Загрузка предложения',
        fr: 'Chargement de la phrase',
        es: 'Cargando frase',
    },
    'Saved review complete': {
        ru: 'Повторение завершено',
        fr: 'Révision terminée',
        es: 'Repaso completado',
    },
    'No eligible sentences': {
        ru: 'Нет подходящих предложений',
        fr: 'Aucune phrase admissible',
        es: 'No hay frases válidas',
    },
    'You have reached the end of this session. Start another session to change your words or sentence mode.':
        {
            ru: 'Сеанс завершён. Начните новый, чтобы изменить слова или режим предложений.',
            fr: 'Vous avez terminé cette session. Commencez-en une autre pour changer les mots ou le mode.',
            es: 'Has llegado al final de esta sesión. Inicia otra para cambiar las palabras o el modo.',
        },
    'View summary': {
        ru: 'Посмотреть итоги',
        fr: 'Afficher le résumé',
        es: 'Ver resumen',
    },
    'Use the matching dictionary words. Hints and reference use do not reduce the AI score.':
        {
            ru: 'Используйте подходящие слова из словаря. Подсказки и эталон не снижают оценку ИИ.',
            fr: 'Utilisez les mots correspondants du dictionnaire. Les indices et la référence ne réduisent pas la note IA.',
            es: 'Usa las palabras correspondientes del diccionario. Las pistas y la referencia no reducen la puntuación de IA.',
        },
    'Generating sentences and checking with AI use credits. Showing the saved reference answer is free.':
        {
            ru: 'Генерация и проверка ИИ используют кредиты. Показ сохранённого эталона бесплатен.',
            fr: 'Générer des phrases et vérifier avec l’IA utilise des crédits. Afficher la référence enregistrée est gratuit.',
            es: 'Generar frases y comprobar con IA usa créditos. Mostrar la referencia guardada es gratis.',
        },
    'Leave practice?': {
        ru: 'Выйти из практики?',
        fr: 'Quitter la pratique ?',
        es: '¿Salir de la práctica?',
    },
    'Keep practising': {
        ru: 'Продолжить практику',
        fr: 'Continuer la pratique',
        es: 'Seguir practicando',
    },
    'Leave practice': {
        ru: 'Выйти из практики',
        fr: 'Quitter la pratique',
        es: 'Salir de la práctica',
    },
    'Your unsent draft will be discarded. A task already started may continue and its result will be saved to your personal history. Leaving does not cancel the task or guarantee a refund.':
        {
            ru: 'Неотправленный черновик будет удалён. Начатая задача может продолжиться; её результат сохранится в личной истории. Выход не отменяет задачу и не гарантирует возврат кредитов.',
            fr: 'Votre brouillon non envoyé sera perdu. Une tâche commencée peut continuer et son résultat sera enregistré dans votre historique personnel. Quitter n’annule pas la tâche et ne garantit pas de remboursement.',
            es: 'Se perderá tu borrador sin enviar. Una tarea iniciada puede continuar y su resultado se guardará en tu historial personal. Salir no cancela la tarea ni garantiza un reembolso.',
        },
    'Session summary': {
        ru: 'Итоги сеанса',
        fr: 'Résumé de la session',
        es: 'Resumen de la sesión',
    },
    'Back to practice': {
        ru: 'Вернуться к практике',
        fr: 'Retour à la pratique',
        es: 'Volver a la práctica',
    },
    'This session': {
        ru: 'Этот сеанс',
        fr: 'Cette session',
        es: 'Esta sesión',
    },
    'Sentences seen': {
        ru: 'Предложений просмотрено',
        fr: 'Phrases vues',
        es: 'Frases vistas',
    },
    'AI checks': {
        ru: 'Проверки ИИ',
        fr: 'Vérifications IA',
        es: 'Comprobaciones de IA',
    },
    'Manual reviews': {
        ru: 'Ручные просмотры',
        fr: 'Révisions manuelles',
        es: 'Revisiones manuales',
    },
    'AI ratings': {
        ru: 'Оценки ИИ',
        fr: 'Notes IA',
        es: 'Calificaciones de IA',
    },
    'Manual reviews are separate from AI scores. Seeing an entry in a sentence does not mean it is mastered.':
        {
            ru: 'Ручные просмотры учитываются отдельно от оценок ИИ. Встреча со словом в предложении не означает, что оно выучено.',
            fr: 'Les révisions manuelles sont séparées des notes IA. Voir une entrée dans une phrase ne signifie pas la maîtriser.',
            es: 'Las revisiones manuales se separan de las puntuaciones de IA. Ver una entrada en una frase no significa dominarla.',
        },
    'My practice history': {
        ru: 'Моя история практики',
        fr: 'Mon historique de pratique',
        es: 'Mi historial de práctica',
    },
    'History type': {
        ru: 'Тип истории',
        fr: 'Type d’historique',
        es: 'Tipo de historial',
    },
    'Only your own results appear here. Outdated sentences remain readable and cannot be used again.':
        {
            ru: 'Здесь только ваши результаты. Устаревшие предложения доступны для чтения, но не для повторной практики.',
            fr: 'Seuls vos résultats apparaissent ici. Les phrases obsolètes restent lisibles mais ne sont plus réutilisables.',
            es: 'Aquí solo aparecen tus resultados. Las frases obsoletas siguen siendo legibles, pero no se pueden reutilizar.',
        },
    'Loading history': {
        ru: 'Загрузка истории',
        fr: 'Chargement de l’historique',
        es: 'Cargando historial',
    },
    'No AI checks yet': {
        ru: 'Проверок ИИ пока нет',
        fr: 'Aucune vérification IA',
        es: 'Aún no hay comprobaciones de IA',
    },
    'No manual reviews yet': {
        ru: 'Ручных просмотров пока нет',
        fr: 'Aucune révision manuelle',
        es: 'Aún no hay revisiones manuales',
    },
    'Results appear after you check a translation with AI.': {
        ru: 'Результаты появятся после проверки перевода ИИ.',
        fr: 'Les résultats apparaissent après une vérification IA.',
        es: 'Los resultados aparecen después de comprobar una traducción con IA.',
    },
    'Reviews appear after you choose Show reference answer.': {
        ru: 'Просмотры появятся после показа эталона.',
        fr: 'Les révisions apparaissent après l’affichage de la réponse de référence.',
        es: 'Las revisiones aparecen al mostrar la respuesta de referencia.',
    },
    'Outdated · read only': {
        ru: 'Устарело · только чтение',
        fr: 'Obsolète · lecture seule',
        es: 'Obsoleta · solo lectura',
    },
    'View details': {
        ru: 'Подробности',
        fr: 'Afficher les détails',
        es: 'Ver detalles',
    },
    'Load more': { ru: 'Загрузить ещё', fr: 'Charger plus', es: 'Cargar más' },
    'AI feedback': {
        ru: 'Обратная связь ИИ',
        fr: 'Retour IA',
        es: 'Comentarios de IA',
    },
    Perfect: { ru: 'Идеально', fr: 'Parfait', es: 'Perfecto' },
    Good: { ru: 'Хорошо', fr: 'Bien', es: 'Bien' },
    'Not bad': { ru: 'Неплохо', fr: 'Pas mal', es: 'No está mal' },
    'Practise again later': {
        ru: 'Повторите позже',
        fr: 'À pratiquer plus tard',
        es: 'Practica de nuevo más tarde',
    },
    'Reference-assisted': {
        ru: 'С использованием эталона',
        fr: 'Avec la référence',
        es: 'Con ayuda de referencia',
    },
    'Your answer': { ru: 'Ваш ответ', fr: 'Votre réponse', es: 'Tu respuesta' },
    Corrections: { ru: 'Исправления', fr: 'Corrections', es: 'Correcciones' },
    'Applies to the whole answer': {
        ru: 'Относится ко всему ответу',
        fr: 'Concerne toute la réponse',
        es: 'Se aplica a toda la respuesta',
    },
    'No corrections needed.': {
        ru: 'Исправления не нужны.',
        fr: 'Aucune correction nécessaire.',
        es: 'No se necesitan correcciones.',
    },
    'Dictionary words': {
        ru: 'Словарные слова',
        fr: 'Mots du dictionnaire',
        es: 'Palabras del diccionario',
    },
    Used: { ru: 'Использовано', fr: 'Utilisé', es: 'Usada' },
    Missing: { ru: 'Отсутствует', fr: 'Manquant', es: 'Falta' },
    'Suggested translation': {
        ru: 'Предлагаемый перевод',
        fr: 'Traduction suggérée',
        es: 'Traducción sugerida',
    },
    'Hints and reference use do not reduce your AI score.': {
        ru: 'Подсказки и эталон не снижают оценку ИИ.',
        fr: 'Les indices et la référence ne réduisent pas votre note IA.',
        es: 'Las pistas y la referencia no reducen tu puntuación de IA.',
    },
    'Reference translation': {
        ru: 'Эталонный перевод',
        fr: 'Traduction de référence',
        es: 'Traducción de referencia',
    },
    'Manually reviewed': {
        ru: 'Просмотрено вручную',
        fr: 'Révisé manuellement',
        es: 'Revisada manualmente',
    },
    Hide: { ru: 'Скрыть', fr: 'Masquer', es: 'Ocultar' },
    'Show again': {
        ru: 'Показать снова',
        fr: 'Afficher à nouveau',
        es: 'Mostrar de nuevo',
    },
    'One valid translation. Your answer may also be correct.': {
        ru: 'Один из правильных переводов. Ваш ответ тоже может быть верным.',
        fr: 'Une traduction valable. Votre réponse peut aussi être correcte.',
        es: 'Una traducción válida. Tu respuesta también puede ser correcta.',
    },
    'Recorded as manually reviewed. This sentence counts as completed for Saved first. AI statistics are unchanged. Hiding this panel does not remove the review.':
        {
            ru: 'Учтено как ручной просмотр. Предложение завершено для режима «Сначала сохранённые». Статистика ИИ не меняется. Скрытие панели не удаляет просмотр.',
            fr: 'Enregistré comme révision manuelle. Cette phrase est terminée pour « Enregistrées en premier ». Les statistiques IA restent inchangées. Masquer ce panneau ne supprime pas la révision.',
            es: 'Registrada como revisión manual. La frase cuenta como completada en «Guardadas primero». Las estadísticas de IA no cambian. Ocultar el panel no elimina la revisión.',
        },
    'Hints shown:': {
        ru: 'Показанные подсказки:',
        fr: 'Indices affichés :',
        es: 'Pistas mostradas:',
    },
    'Use the matching dictionary word. Change its form when needed.': {
        ru: 'Используйте соответствующее слово из словаря. При необходимости изменяйте его форму.',
        fr: 'Utilisez le mot correspondant du dictionnaire. Adaptez sa forme si nécessaire.',
        es: 'Usa la palabra correspondiente del diccionario. Cambia su forma cuando sea necesario.',
    },
    'Practice needs your attention': {
        ru: 'Нужно ваше внимание',
        fr: 'Votre attention est nécessaire',
        es: 'La práctica requiere atención',
    },
    'Try again': {
        ru: 'Попробовать снова',
        fr: 'Réessayer',
        es: 'Intentar de nuevo',
    },
    'Practice could not finish this request. Your existing answers are kept.': {
        ru: 'Не удалось выполнить запрос. Ваши ответы сохранены.',
        fr: 'La requête n’a pas abouti. Vos réponses sont conservées.',
        es: 'No se pudo completar la solicitud. Tus respuestas se conservan.',
    },
    'Your session expired. Sign in again to continue.': {
        ru: 'Сеанс истёк. Войдите снова.',
        fr: 'Votre session a expiré. Reconnectez-vous pour continuer.',
        es: 'Tu sesión ha caducado. Inicia sesión de nuevo.',
    },
    'This dictionary is no longer available. Close practice to return.': {
        ru: 'Словарь недоступен. Закройте практику.',
        fr: 'Ce dictionnaire n’est plus disponible. Fermez la pratique.',
        es: 'Este diccionario ya no está disponible. Cierra la práctica.',
    },
    'Access to this dictionary has changed. Close practice to return.': {
        ru: 'Доступ к словарю изменился. Закройте практику.',
        fr: 'L’accès à ce dictionnaire a changé. Fermez la pratique.',
        es: 'El acceso a este diccionario ha cambiado. Cierra la práctica.',
    },
    'Sentence practice is not available right now.': {
        ru: 'Практика предложений сейчас недоступна.',
        fr: 'La pratique des phrases est actuellement indisponible.',
        es: 'La práctica de frases no está disponible ahora.',
    },
    'These dictionary entries changed. Reload practice to use current sentences.':
        {
            ru: 'Слова в словаре изменились. Перезапустите практику.',
            fr: 'Ces entrées ont changé. Rechargez la pratique pour obtenir des phrases actuelles.',
            es: 'Estas entradas han cambiado. Recarga la práctica para usar frases actuales.',
        },
    'AI is unavailable right now. Try again later or continue with saved reference answers.':
        {
            ru: 'ИИ сейчас недоступен. Повторите позже или используйте сохранённые эталоны.',
            fr: 'L’IA est indisponible. Réessayez plus tard ou utilisez les références enregistrées.',
            es: 'La IA no está disponible. Reinténtalo más tarde o usa referencias guardadas.',
        },
    'AI tasks are at capacity. Wait a moment and try again.': {
        ru: 'Достигнут предел задач ИИ. Подождите и повторите.',
        fr: 'La capacité des tâches IA est atteinte. Patientez puis réessayez.',
        es: 'Se ha alcanzado la capacidad de tareas de IA. Espera y vuelve a intentarlo.',
    },
    'You have no AI credits available. Saved reference answers remain free.': {
        ru: 'Кредиты ИИ закончились. Сохранённые эталоны остаются бесплатными.',
        fr: 'Vous n’avez plus de crédits IA. Les références enregistrées restent gratuites.',
        es: 'No tienes créditos de IA disponibles. Las referencias guardadas siguen siendo gratis.',
    },
    'Your daily AI limit has been reached. Saved reference answers remain free.':
        {
            ru: 'Дневной лимит ИИ достигнут. Сохранённые эталоны остаются бесплатными.',
            fr: 'Votre limite IA quotidienne est atteinte. Les références enregistrées restent gratuites.',
            es: 'Has alcanzado tu límite diario de IA. Las referencias guardadas siguen siendo gratis.',
        },
    'The request could not be confirmed. Recover its result before starting another task.':
        {
            ru: 'Запрос не удалось подтвердить. Получите результат перед новой задачей.',
            fr: 'La requête n’a pas pu être confirmée. Récupérez son résultat avant une autre tâche.',
            es: 'No se pudo confirmar la solicitud. Recupera su resultado antes de otra tarea.',
        },
    'The task result could not be confirmed. Try to recover the task.': {
        ru: 'Результат задачи не удалось подтвердить. Попробуйте восстановить задачу.',
        fr: 'Le résultat de la tâche n’a pas pu être confirmé. Essayez de la récupérer.',
        es: 'No se pudo confirmar el resultado de la tarea. Intenta recuperarla.',
    },
    selected: { ru: 'выбрано', fr: 'sélectionnées', es: 'seleccionadas' },
    'eligible entries': {
        ru: 'подходящих слов',
        fr: 'entrées admissibles',
        es: 'entradas válidas',
    },
    skipped: { ru: 'пропущено', fr: 'ignorées', es: 'omitidas' },
    'seen in sentences': {
        ru: 'встречались в предложениях',
        fr: 'vues dans des phrases',
        es: 'vistas en frases',
    },
    'not seen yet': {
        ru: 'ещё не встречались',
        fr: 'pas encore vues',
        es: 'sin ver todavía',
    },
    'saved, uncompleted': {
        ru: 'сохранено, не завершено',
        fr: 'enregistrées non terminées',
        es: 'guardadas sin completar',
    },
    'saved for review': {
        ru: 'сохранено для повторения',
        fr: 'enregistrées pour révision',
        es: 'guardadas para repasar',
    },
    'entries seen': {
        ru: 'слов просмотрено',
        fr: 'entrées vues',
        es: 'entradas vistas',
    },
    'words have hints — select an underlined word.': {
        ru: 'слов с подсказками — выберите подчёркнутое слово.',
        fr: 'mots ont un indice — sélectionnez un mot souligné.',
        es: 'palabras tienen pistas: selecciona una palabra subrayada.',
    },
    'show hint': {
        ru: 'показать подсказку',
        fr: 'afficher l’indice',
        es: 'mostrar pista',
    },
    correction: { ru: 'исправление', fr: 'correction', es: 'corrección' },
    meaning: { ru: 'смысл', fr: 'sens', es: 'significado' },
    grammar: { ru: 'грамматика', fr: 'grammaire', es: 'gramática' },
    target: {
        ru: 'словарное слово',
        fr: 'mot du dictionnaire',
        es: 'palabra del diccionario',
    },
    'Try again in {seconds}s': {
        ru: 'Повторить через {seconds} с',
        fr: 'Réessayer dans {seconds} s',
        es: 'Reintentar en {seconds} s',
    },
    'Your translation ({language})': {
        ru: 'Ваш перевод ({language})',
        fr: 'Votre traduction ({language})',
        es: 'Tu traducción ({language})',
    },
    'Check new answer': {
        ru: 'Проверить новый ответ',
        fr: 'Vérifier une nouvelle réponse',
        es: 'Comprobar nueva respuesta',
    },
    'Show reference answer — free': {
        ru: 'Показать эталон — бесплатно',
        fr: 'Afficher la réponse de référence — gratuit',
        es: 'Mostrar respuesta de referencia — gratis',
    },
    Skip: { ru: 'Пропустить', fr: 'Passer', es: 'Omitir' },
    'Skip sentence': {
        ru: 'Пропустить предложение',
        fr: 'Passer la phrase',
        es: 'Saltar frase',
    },
    'Restart saved review': {
        ru: 'Повторить сохранённые снова',
        fr: 'Recommencer la révision',
        es: 'Reiniciar repaso guardado',
    },
    'Earlier attempts for this sentence': {
        ru: 'Ранее отправленные ответы',
        fr: 'Tentatives précédentes pour cette phrase',
        es: 'Intentos anteriores para esta frase',
    },
    'No earlier attempts yet.': {
        ru: 'Предыдущих ответов пока нет.',
        fr: 'Aucune tentative précédente.',
        es: 'Aún no hay intentos anteriores.',
    },
    'Task cancelled. Credits depend on work already performed. Your existing answers are kept.':
        {
            ru: 'Задача отменена. Списание кредитов зависит от уже выполненной работы. Ваши ответы сохранены.',
            fr: 'Tâche annulée. Les crédits dépendent du travail déjà effectué. Vos réponses sont conservées.',
            es: 'Tarea cancelada. Los créditos dependen del trabajo ya realizado. Tus respuestas se conservan.',
        },
    'Reference-assisted AI checks': {
        ru: 'проверок ИИ с эталоном',
        fr: 'vérifications IA avec référence',
        es: 'comprobaciones de IA con referencia',
    },
    'Hint-assisted': {
        ru: 'С подсказками',
        fr: 'Avec des indices',
        es: 'Con pistas',
    },
    'Assisted AI checks': {
        ru: 'проверок ИИ с подсказками или эталоном',
        fr: 'vérifications IA avec assistance',
        es: 'comprobaciones de IA con ayuda',
    },
    'Choose at least one entry to start.': {
        ru: 'Выберите хотя бы одно слово.',
        fr: 'Choisissez au moins une entrée pour commencer.',
        es: 'Elige al menos una entrada para empezar.',
    },
    'Why entries are skipped': {
        ru: 'Почему слова пропущены',
        fr: 'Pourquoi des entrées sont ignorées',
        es: 'Por qué se omiten entradas',
    },
    'Entries without a complete source and translation are skipped.': {
        ru: 'Слова без полного исходного текста и перевода пропускаются.',
        fr: 'Les entrées sans texte source et traduction complets sont ignorées.',
        es: 'Se omiten las entradas sin texto original y traducción completos.',
    },
    'Feedback in {language}': {
        ru: 'Объяснения: {language}',
        fr: 'Explications en {language}',
        es: 'Explicaciones en {language}',
    },
    'Loading progress…': {
        ru: 'Загрузка прогресса…',
        fr: 'Chargement de la progression…',
        es: 'Cargando el progreso…',
    },
    'Progress unavailable': {
        ru: 'Прогресс недоступен',
        fr: 'Progression indisponible',
        es: 'Progreso no disponible',
    },
    'Showing the last loaded progress.': {
        ru: 'Показан последний загруженный прогресс.',
        fr: 'La dernière progression chargée est affichée.',
        es: 'Se muestra el último progreso cargado.',
    },
    'Your progress could not be loaded. Your draft is kept.': {
        ru: 'Не удалось загрузить прогресс. Ваш черновик сохранён.',
        fr: 'La progression n’a pas pu être chargée. Votre brouillon est conservé.',
        es: 'No se pudo cargar el progreso. Se conserva tu borrador.',
    },
    'Stopping…': { ru: 'Остановка…', fr: 'Arrêt en cours…', es: 'Deteniendo…' },
    'Your answer is over the 4,000-character limit.': {
        ru: 'В ответе превышен лимит в 4000 символов.',
        fr: 'Votre réponse dépasse la limite de 4000 caractères.',
        es: 'Tu respuesta supera el límite de 4000 caracteres.',
    },
} satisfies EnglishMessageCatalog;

export type SentenceMessage = keyof typeof translations;

export function useSentenceCopy() {
    const { locale } = useI18n();

    return {
        t(text: keyof typeof translations) {
            return englishMessage(translations, text, locale);
        },
        languageName(code: string) {
            return (
                new Intl.DisplayNames([locale], { type: 'language' }).of(
                    code,
                ) ?? code
            );
        },
    };
}
