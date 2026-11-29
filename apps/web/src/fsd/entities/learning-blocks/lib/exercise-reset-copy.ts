const copy = {
    en: {
        busy: 'An exercise check is still running. Wait for it to finish, then try again.',
        stale: 'The document has changed. Reload it and try again.',
        exercise: 'Reset exercise',
        document: 'Reset all exercises',
        exerciseTitle: 'Reset exercise?',
        documentTitle: 'Reset all exercises?',
        exerciseDetail:
            'Permanently erase your saved attempts, feedback and hint history for this exercise?',
        documentDetail:
            'Permanently erase your saved attempts, feedback and hint history for every exercise in this document?',
        erase: 'Erase attempts',
        cancel: 'Cancel',
        failed: 'Could not reset your practice. Try again.',
    },
    fr: {
        busy: 'Une vérification est en cours. Attendez la fin de la vérification, puis réessayez.',
        stale: 'Le document a changé. Rechargez-le et réessayez.',
        exercise: 'Réinitialiser l’exercice',
        document: 'Réinitialiser tous les exercices',
        exerciseTitle: 'Réinitialiser l’exercice ?',
        documentTitle: 'Réinitialiser tous les exercices ?',
        exerciseDetail:
            'Effacer définitivement vos tentatives, les commentaires et votre historique d’indices pour cet exercice ?',
        documentDetail:
            'Effacer définitivement vos tentatives, les commentaires et votre historique d’indices pour tous les exercices de ce document ?',
        erase: 'Effacer les tentatives',
        cancel: 'Annuler',
        failed: 'La réinitialisation a échoué. Réessayez.',
    },
    ru: {
        busy: 'Проверка упражнения ещё идёт. Дождитесь её завершения и попробуйте снова.',
        stale: 'Документ изменился. Обновите страницу и попробуйте снова.',
        exercise: 'Сбросить упражнение',
        document: 'Сбросить все упражнения',
        exerciseTitle: 'Сбросить упражнение?',
        documentTitle: 'Сбросить все упражнения?',
        exerciseDetail:
            'Навсегда удалить ваши попытки, результаты проверки и историю подсказок для этого упражнения?',
        documentDetail:
            'Навсегда удалить ваши попытки, результаты проверки и историю подсказок для всех упражнений в этом документе?',
        erase: 'Удалить попытки',
        cancel: 'Отмена',
        failed: 'Не удалось сбросить результаты. Попробуйте ещё раз.',
    },
    es: {
        busy: 'Hay una comprobación en curso. Espera a que termine y vuelve a intentarlo.',
        stale: 'El documento ha cambiado. Vuelve a cargarlo e inténtalo de nuevo.',
        exercise: 'Restablecer ejercicio',
        document: 'Restablecer todos los ejercicios',
        exerciseTitle: '¿Restablecer el ejercicio?',
        documentTitle: '¿Restablecer todos los ejercicios?',
        exerciseDetail:
            '¿Quieres borrar definitivamente tus intentos, los comentarios y tu historial de pistas de este ejercicio?',
        documentDetail:
            '¿Quieres borrar definitivamente tus intentos, los comentarios y tu historial de pistas de todos los ejercicios del documento?',
        erase: 'Borrar intentos',
        cancel: 'Cancelar',
        failed: 'No se pudo restablecer la práctica. Vuelve a intentarlo.',
    },
};

export function exerciseResetCopy(locale = 'en') {
    return copy[locale as keyof typeof copy] ?? copy.en;
}
