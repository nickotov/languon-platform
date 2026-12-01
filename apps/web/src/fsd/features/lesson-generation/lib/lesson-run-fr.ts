import { conversationCopy } from '@/fsd/entities/conversation';

export const lessonRunFrench = {
    recordingBudget:
        'Ce budget couvre le contenu restant de la leçon et la synthèse vocale.',
    title: 'Préparation de votre leçon',
    complete: 'Votre leçon est prête',
    planChangeNeeded: 'Le plan de votre leçon doit être modifié',
    discarded: 'Leçon supprimée',
    details: 'Plan et détails',
    continue: 'Continuer',
    partialVocabulary: 'Liste de vocabulaire partiellement prête',
    translationIncomplete:
        'Les traductions restantes nécessitent un nouvel essai. Les entrées validées sont enregistrées.',
    finishEntries: (n: number) =>
        n === 1
            ? 'Terminer la dernière entrée'
            : `Terminer les ${n} entrées restantes`,
    insertEntries: (n: number) =>
        `Insérer ${n} ${n === 1 ? 'entrée' : 'entrées'}`,
    preparedInserted: 'Ajouté au brouillon',
    partialInsertNote:
        'Insérez ces entrées dans le brouillon sous forme de liste distincte. Sélectionnez Enregistrer pour publier.',
    insertPreparedFailed:
        'Impossible d’insérer les entrées dans le brouillon. Réessayez.',
    invalidVocabularyAdjust:
        'Certaines entrées n’ont pas pu être validées. Modifiez le plan pour réessayer.',
    invalidVocabularyRetry:
        'Certaines entrées n’ont pas pu être validées. Réessayez pour terminer cette liste.',
    stoppedVocabulary: (count: number) =>
        `Liste de vocabulaire arrêtée (${count} entrées)`,
    failedVocabulary: (count: number) =>
        `Liste de vocabulaire inachevée (${count} entrées)`,
    resumeVocabulary: (count: number) =>
        `Reprendre la liste (${count} entrées)`,
    reviewBudget: 'Vérifier le budget',
    allowanceRequired:
        'Vérifiez le budget du travail restant avant de continuer.',
    retryRemaining: 'Réessayer la partie restante',
    retryExercise: (index: number) =>
        `Reprendre à partir de l’exercice ${index}`,
    failedExercise: (index: number, total: number) =>
        `L’exercice ${index} sur ${total} nécessite une nouvelle tentative`,
    exerciseOrdinal: (index: number, total: number) =>
        `Exercice ${index} sur ${total}`,
    repairing:
        'Correction automatique de cette partie dans les limites du budget approuvé.',
    recoveryExhausted:
        'Les nouvelles tentatives automatiques n’ont pas produit de résultat valide. Le contenu déjà préparé est enregistré. Modifiez les consignes de cette partie pour continuer.',
    failureAnswerKey:
        'Le corrigé généré est invalide. Reprenez à partir de cet exercice. Les exercices terminés sont enregistrés et la tentative échouée n’a pas été facturée.',
    preview: 'Voir le contenu préparé',
    backToChat: 'Revenir à la discussion',
    previewTitle: 'Contenu préparé',
    previewNote:
        'La préparation est en cours. Le contenu apparaîtra ici au fur et à mesure. Vous pourrez insérer et enregistrer la leçon lorsqu’elle sera prête.',
    previewLoading: 'Chargement du contenu préparé…',
    previewError:
        'Impossible de charger le contenu préparé. Votre progression est enregistrée.',
    previewRetry: 'Réessayer l’aperçu',
    previewDenied: 'Le contenu préparé n’est plus accessible à ce compte.',
    previewEmpty: 'La première partie est encore en préparation.',
    previewPending: 'Cette partie est encore en préparation.',
    automatic:
        'La préparation continue automatiquement dans les limites du budget approuvé. Vous pouvez quitter cette page et revenir plus tard.',
    unitProgress: (done: number, total: number) =>
        `Exercices prêts : ${done} sur ${total}`,
    entryProgress: (done: number, total: number) =>
        `Entrées de vocabulaire prêtes : ${done} sur ${total}`,
    failureOutput:
        'La réponse a atteint sa limite de sortie. Le travail terminé est enregistré et la tentative échouée n’a pas été facturée.',
    failureSchema:
        'La réponse générée ne respecte pas le format requis. Le travail terminé est enregistré et la tentative échouée n’a pas été facturée.',
    failureContent:
        'Un exercice a échoué à la validation. Le travail terminé est enregistré et la tentative échouée n’a pas été facturée.',
    failureFiltered:
        'Le fournisseur a refusé cette partie en application de ses règles de contenu. Modifiez le plan avant de continuer.',
    failureReading:
        'Le format du texte de lecture est invalide et empêche son ajout à la leçon. Reprenez à partir du texte.',
    failureCheckpoint:
        'Impossible d’enregistrer cette partie de la leçon. Vous pouvez reprendre à la dernière partie enregistrée.',
    failureReceipt:
        'Le service n’a pas pu enregistrer le résultat de cette tentative. Si cela se reproduit, communiquez la référence à l’assistance.',
    failureRateLimited:
        'Le fournisseur d’IA reçoit trop de demandes. Réessayez plus tard. Cette tentative n’a pas été facturée.',
    failureTransport:
        'La connexion à l’IA a échoué. Le travail terminé est enregistré et la tentative échouée n’a pas été facturée.',
    failurePublication:
        'Impossible d’assembler la leçon. Le travail terminé est enregistré et la tentative échouée n’a pas été facturée.',
    failureUnknown:
        'Une erreur inattendue a interrompu la préparation. Le travail terminé est enregistré et la tentative échouée n’a pas été facturée. Réessayez la partie restante.',
    failureReference: 'Référence pour l’assistance',
    adjust: 'Modifier le plan',
    stop: 'Arrêter',
    discard: 'Supprimer la leçon',
    budget: 'Le budget approuvé est atteint. Vérifiez un nouveau budget pour terminer le travail restant.',
    failed: 'Impossible de terminer cette partie. Le travail terminé est enregistré et la tentative échouée n’a pas été facturée.',
    interrupted:
        'La préparation a été interrompue. Le travail terminé est enregistré.',
    stopped:
        'La préparation a été arrêtée. Les parties terminées sont enregistrées. L’utilisation facturable de cette étape est décomptée.',
    stopping: 'Arrêt en cours… Les parties terminées seront conservées.',
    sourceChanged:
        'Vos sources ont changé. Choisissez la version à utiliser avant de continuer.',
    keepSnapshot: 'Conserver les sources initiales',
    refreshSources: 'Utiliser les sources actuelles',
    selectionRequired:
        'Sélectionnez le passage actuel dans l’éditeur, puis choisissez de nouveau « Utiliser les sources actuelles ».',
    sourceNote:
        'L’utilisation des sources actuelles peut nécessiter de préparer à nouveau certaines parties terminées.',
    reconnecting:
        'Reconnexion… Vérification de la progression avant toute nouvelle action.',
    capacity:
        'Cette partie dépasse les limites actuelles. Modifiez le plan et réessayez.',
    authorizeAttempt: 'Autoriser une nouvelle tentative',
    authorizeAdjustment: 'Autoriser une modification du plan',
    outcomeUnknown:
        'Le fournisseur d’IA a peut-être traité la dernière demande. Son résultat n’a pas pu être confirmé. Votre travail enregistré reste accessible. Autoriser une nouvelle tentative envoie une nouvelle demande dans les limites du budget approuvé.',
    providerRejected:
        'Le fournisseur d’IA a refusé cette demande. Vérifiez le plan ou réessayez plus tard.',
    authorityExpired:
        'La préparation automatique est en pause, car l’autorisation a expiré. Continuez pour autoriser le travail restant.',
    stageLimit:
        'Le nombre d’étapes autorisées a été atteint. Continuez pour autoriser le travail restant.',
    balance: conversationCopy('fr').creditsExhausted,
    sourceUnavailable:
        'La source est indisponible. Rétablissez son accès ou mettez à jour les sources de la leçon.',
    predispatchRetry:
        'Le service est occupé. Une nouvelle tentative sera effectuée automatiquement dans les limites du budget approuvé.',
    serviceCapacity:
        'Le service d’IA est saturé. Les parties enregistrées restent accessibles. Réessayez plus tard.',
    providerCapacity: conversationCopy('fr').providerCapacity,
    operatorCapacity: conversationCopy('fr').operatorCapacity,
    admissionRejected:
        'La demande a été refusée avant le début de la génération.',
    inputTooLarge:
        'Les sources de cette étape dépassent la limite de saisie. Raccourcissez les sources ou modifiez le plan.',
    turnActive:
        'Une autre réponse est en cours. Attendez la fin, puis actualisez.',
    reviewCurrent: 'La leçon a changé. Actualisez et vérifiez sa progression.',
    voiceUnavailable:
        'Les voix nécessaires à cet enregistrement sont indisponibles. Demandez à un administrateur de vérifier les paramètres vocaux de cette langue.',
    decoderUnavailable:
        'Le traitement audio est indisponible sur ce serveur. Un administrateur doit vérifier le décodeur audio avant votre prochaine tentative.',
    recordingTooLong:
        'L’enregistrement dépasse votre limite de durée. Modifiez le plan pour raccourcir le dialogue ou autoriser un enregistrement plus long.',
    authorityConfig:
        'Vérifiez le budget IA dans les paramètres avant de continuer.',
    uncertainAction:
        'La demande n’a pas pu être confirmée. Actualisez pour vérifier la progression avant de réessayer.',
    readFailed: 'Impossible de charger la progression de la leçon.',
    error: 'Impossible de terminer cette action. Votre leçon est enregistrée. Actualisez et réessayez.',
    refresh: 'Actualiser',
    pending: 'En attente',
    working: 'En préparation',
    done: 'Prêt',
    taskFailed: 'Nouvelle tentative nécessaire',
    couldNotPrepare: 'Échec de la préparation',
    progress: (done: number, total: number) =>
        `Parties prêtes : ${done} sur ${total}`,
    quoteTitle: 'Continuer la préparation de cette leçon ?',
    quoteRevisionTitle: 'Préparer des modifications de ce plan ?',
    quoteRevisionDescription:
        'Préparer des propositions de modification utilise des crédits de discussion. Appliquer le plan vérifié est gratuit et laisse la préparation de la leçon en pause.',
    quoteDescription:
        'Ce budget supplémentaire couvre le reste de la leçon, y compris les nouvelles tentatives automatiques. Les parties déjà préparées sont conservées.',
    maximum: 'Crédits supplémentaires maximum',
    stageOutput: 'Nombre approximatif de jetons de sortie par étape',
    expires: 'Budget valable jusqu’au',
    cancel: 'Annuler',
    quoteExpired: 'Ce budget a expiré. Actualisez-le avant de continuer.',
    refreshQuote: 'Actualiser le budget',
    revision: 'Vérifier les modifications du plan',
    revisionStale:
        'Cette suggestion concerne un plan antérieur. Gardez le plan actuel et demandez une nouvelle proposition.',
    resultingOrder: 'Ordre dans la leçon',
    kept: 'Conservé',
    changed: 'Mis à jour',
    added: 'Ajouté',
    removed: 'Retiré',
    revisionNote:
        'Les parties terminées et inchangées sont réutilisées. Les parties modifiées et celles qui en dépendent sont préparées à nouveau.',
    applyRevision: 'Appliquer le plan',
    keepPlan: 'Garder le plan actuel',
    applyNote:
        'Appliquer ce plan est gratuit et laisse la préparation en pause. Vous pourrez la relancer séparément.',
    adjusting: 'Modification du plan de cette leçon',
    cancelAdjust: 'Annuler la modification',
    discardTitle: 'Supprimer cette leçon inachevée ?',
    discardNote:
        'Le contenu préparé sera supprimé. Les frais déjà facturés restent dus. Votre document reste inchangé.',
};
