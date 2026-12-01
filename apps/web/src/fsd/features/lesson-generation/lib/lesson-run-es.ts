import { conversationCopy } from '@/fsd/entities/conversation';

export const lessonRunSpanish = {
    recordingBudget:
        'Este presupuesto cubre el contenido restante de la lección y la síntesis de voz.',
    title: 'Preparando tu lección',
    complete: 'Tu lección está lista',
    planChangeNeeded: 'Debes modificar el plan de la lección',
    discarded: 'Lección descartada',
    details: 'Plan y detalles',
    continue: 'Continuar',
    partialVocabulary: 'Lista de vocabulario parcialmente preparada',
    translationIncomplete:
        'Hay que volver a intentar las traducciones pendientes. Las entradas validadas están guardadas.',
    finishEntries: (n: number) =>
        n === 1
            ? 'Completar la última entrada'
            : `Completar las ${n} entradas pendientes`,
    insertEntries: (n: number) =>
        `Insertar ${n} ${n === 1 ? 'entrada' : 'entradas'}`,
    preparedInserted: 'Insertado en el borrador',
    partialInsertNote:
        'Inserta estas entradas como una lista aparte en el borrador. Selecciona Guardar para publicar.',
    insertPreparedFailed:
        'No se pudieron insertar las entradas en el borrador. Inténtalo de nuevo.',
    invalidVocabularyAdjust:
        'No se pudieron validar algunas entradas. Ajusta el plan para volver a intentarlo.',
    invalidVocabularyRetry:
        'No se pudieron validar algunas entradas. Vuelve a intentarlo para completar esta lista.',
    stoppedVocabulary: (count: number) =>
        `Lista de vocabulario detenida (${count} entradas)`,
    failedVocabulary: (count: number) =>
        `Lista de vocabulario sin terminar (${count} entradas)`,
    resumeVocabulary: (count: number) =>
        `Reanudar la lista (${count} entradas)`,
    reviewBudget: 'Revisar el presupuesto',
    allowanceRequired:
        'Revisa el presupuesto del trabajo pendiente antes de continuar.',
    retryRemaining: 'Reintentar la parte pendiente',
    retryExercise: (index: number) => `Reanudar desde el ejercicio ${index}`,
    failedExercise: (index: number, total: number) =>
        `El ejercicio ${index} de ${total} requiere otro intento`,
    exerciseOrdinal: (index: number, total: number) =>
        `Ejercicio ${index} de ${total}`,
    repairing:
        'Se está corrigiendo esta parte automáticamente dentro del presupuesto aprobado.',
    recoveryExhausted:
        'Los reintentos automáticos no han dado un resultado válido para esta parte. El contenido preparado está guardado. Ajusta los requisitos de esta parte para continuar.',
    failureAnswerKey:
        'La clave de respuestas generada no es válida. Reanuda desde este ejercicio. Los ejercicios completados están guardados y no se cobró el intento fallido.',
    preview: 'Ver contenido preparado',
    backToChat: 'Volver al chat',
    previewTitle: 'Contenido preparado',
    previewNote:
        'La preparación sigue en curso. Aquí aparecerá más contenido a medida que esté listo. Podrás insertar y guardar la lección cuando esté completa.',
    previewLoading: 'Cargando el contenido preparado…',
    previewError:
        'No se pudo cargar el contenido preparado. Tu progreso está guardado.',
    previewRetry: 'Reintentar la vista previa',
    previewDenied: 'Esta cuenta ya no tiene acceso al contenido preparado.',
    previewEmpty: 'La primera parte aún se está preparando.',
    previewPending: 'Esta parte aún se está preparando.',
    automatic:
        'La preparación continúa automáticamente dentro del presupuesto aprobado. Puedes salir de esta página y volver más tarde.',
    unitProgress: (done: number, total: number) =>
        `Ejercicios listos: ${done} de ${total}`,
    entryProgress: (done: number, total: number) =>
        `Entradas de vocabulario listas: ${done} de ${total}`,
    failureOutput:
        'La respuesta alcanzó el límite de salida. El trabajo completado está guardado y no se cobró el intento fallido.',
    failureSchema:
        'La respuesta generada no cumple el formato requerido. El trabajo completado está guardado y no se cobró el intento fallido.',
    failureContent:
        'Un ejercicio no superó la validación. El trabajo completado está guardado y no se cobró el intento fallido.',
    failureFiltered:
        'El proveedor rechazó esta parte según su política de contenido. Modifica el plan antes de continuar.',
    failureReading:
        'El texto de lectura tenía un formato no válido y no se pudo añadir a la lección. Reanuda desde la lectura.',
    failureCheckpoint:
        'No se pudo guardar esta parte de la lección. Puedes reanudar desde la última parte guardada.',
    failureReceipt:
        'El servicio no pudo registrar el resultado de este intento. Si vuelve a ocurrir, utiliza la referencia de soporte.',
    failureRateLimited:
        'El proveedor de IA está recibiendo demasiadas solicitudes. Inténtalo más tarde. No se cobró este intento.',
    failureTransport:
        'Falló la conexión con la IA. El trabajo completado está guardado y no se cobró el intento fallido.',
    failurePublication:
        'No se pudo montar la lección. El trabajo completado está guardado y no se cobró el intento fallido.',
    failureUnknown:
        'Un error inesperado interrumpió la preparación. El trabajo completado está guardado y no se cobró el intento fallido. Vuelve a intentar la parte pendiente.',
    failureReference: 'Referencia de soporte',
    adjust: 'Modificar el plan',
    stop: 'Detener',
    discard: 'Descartar la lección',
    budget: 'Se alcanzó el presupuesto aprobado. Revisa un nuevo presupuesto para terminar el trabajo pendiente.',
    failed: 'No se pudo terminar esta parte. El trabajo completado está guardado y no se cobró el intento fallido.',
    interrupted:
        'Se interrumpió la preparación. El trabajo completado está guardado.',
    stopped:
        'Se detuvo la preparación. Las partes completadas están guardadas y se cobra el uso facturable de esta etapa.',
    stopping:
        'Deteniendo la preparación… Se conservarán las partes completadas.',
    sourceChanged:
        'El material de origen ha cambiado. Elige qué versión usar antes de continuar.',
    keepSnapshot: 'Conservar las fuentes originales',
    refreshSources: 'Usar las fuentes actuales',
    selectionRequired:
        'Selecciona el pasaje actual en el editor y vuelve a elegir «Usar las fuentes actuales».',
    sourceNote:
        'Usar las fuentes actuales puede requerir preparar de nuevo algunas partes completadas.',
    reconnecting:
        'Reconectando… Se está comprobando el progreso antes de otra acción.',
    capacity:
        'Esta parte supera los límites actuales. Ajusta el plan y vuelve a intentarlo.',
    authorizeAttempt: 'Autorizar otro intento',
    authorizeAdjustment: 'Autorizar un ajuste del plan',
    outcomeUnknown:
        'Es posible que el proveedor de IA haya procesado la última solicitud. No se pudo confirmar el resultado. Tu trabajo guardado está disponible. Si autorizas otro intento, se enviará una nueva solicitud dentro del presupuesto aprobado.',
    providerRejected:
        'El proveedor de IA rechazó esta solicitud. Revisa el plan o inténtalo más tarde.',
    authorityExpired:
        'La preparación automática está en pausa porque caducó la autorización. Continúa para autorizar el trabajo pendiente.',
    stageLimit:
        'Esta autorización alcanzó su límite de etapas. Continúa para autorizar el trabajo pendiente.',
    balance: conversationCopy('es').creditsExhausted,
    sourceUnavailable:
        'La fuente no está disponible. Restablece el acceso o actualiza las fuentes de la lección.',
    predispatchRetry:
        'El servicio está ocupado. Se volverá a intentar automáticamente dentro del presupuesto aprobado.',
    serviceCapacity:
        'El servicio de IA está al límite de su capacidad. Las partes guardadas están disponibles. Inténtalo más tarde.',
    providerCapacity: conversationCopy('es').providerCapacity,
    operatorCapacity: conversationCopy('es').operatorCapacity,
    admissionRejected:
        'Se rechazó la solicitud antes de iniciar la generación.',
    inputTooLarge:
        'El material de origen de este paso supera el límite de entrada. Acorta el material o ajusta el plan.',
    turnActive:
        'Hay otra respuesta en curso. Espera a que termine y actualiza.',
    reviewCurrent:
        'La lección ha cambiado. Actualiza y revisa el progreso actual.',
    voiceUnavailable:
        'Las voces necesarias para esta grabación no están disponibles. Pide a un administrador que revise los ajustes de voz de este idioma.',
    decoderUnavailable:
        'El procesamiento de audio no está disponible en este servidor. Un administrador debe revisar el decodificador de audio antes de que vuelvas a intentarlo.',
    recordingTooLong:
        'La grabación superó el límite de duración. Ajusta el plan para acortar el diálogo o permitir una grabación más larga.',
    authorityConfig:
        'Revisa el presupuesto de IA en Configuración antes de continuar.',
    uncertainAction:
        'No se pudo confirmar la solicitud. Actualiza para comprobar el progreso antes de volver a intentarlo.',
    readFailed: 'No se pudo cargar el progreso de la lección.',
    error: 'No se pudo completar la acción. Tu lección está guardada. Actualiza y vuelve a intentarlo.',
    refresh: 'Actualizar',
    pending: 'En espera',
    working: 'En preparación',
    done: 'Listo',
    taskFailed: 'Requiere otro intento',
    couldNotPrepare: 'No se pudo preparar',
    progress: (done: number, total: number) =>
        `Partes listas: ${done} de ${total}`,
    quoteTitle: '¿Continuar preparando esta lección?',
    quoteRevisionTitle: '¿Preparar cambios en este plan?',
    quoteRevisionDescription:
        'Preparar propuestas de cambios consume créditos del chat. Aplicar el plan revisado es gratis y mantiene la preparación en pausa.',
    quoteDescription:
        'Este presupuesto adicional cubre el resto de la lección, incluidos los reintentos automáticos. Se conservan las partes preparadas.',
    maximum: 'Máximo de créditos adicionales',
    stageOutput: 'Tokens de salida aproximados por etapa',
    expires: 'Presupuesto válido hasta',
    cancel: 'Cancelar',
    quoteExpired:
        'Este presupuesto ha caducado. Actualízalo antes de continuar.',
    refreshQuote: 'Actualizar el presupuesto',
    revision: 'Revisar los cambios del plan',
    revisionStale:
        'Esta sugerencia pertenece a un plan anterior. Conserva el plan actual y solicita una nueva propuesta.',
    resultingOrder: 'Orden en la lección',
    kept: 'Conservado',
    changed: 'Actualizado',
    added: 'Añadido',
    removed: 'Eliminado',
    revisionNote:
        'Se reutilizan las partes completadas que no han cambiado. Se vuelven a preparar las partes modificadas y las que dependen de ellas.',
    applyRevision: 'Aplicar el plan',
    keepPlan: 'Conservar el plan actual',
    applyNote:
        'Aplicar este plan es gratis y mantiene la preparación en pausa. Puedes reanudarla por separado cuando quieras.',
    adjusting: 'Modificando el plan de esta lección',
    cancelAdjust: 'Cancelar el ajuste',
    discardTitle: '¿Descartar esta lección sin terminar?',
    discardNote:
        'Se eliminará el contenido preparado. Se mantienen los cargos anteriores. Tu documento no cambiará.',
};
