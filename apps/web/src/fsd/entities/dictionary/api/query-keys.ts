export const dictionaryKeys = {
    shared: (shareId: string, revision: number) =>
        ['shared-dictionary', shareId, revision] as const,
    sentenceLibraryList: (
        identity: string,
        filters: Readonly<Record<string, unknown>>,
    ) => ['sentence-library', identity, filters] as const,
    languages: () => ['dictionary-languages'] as const,
    cards: (
        ...scope:
            | [dictionaryId: string]
            | [
                  dictionaryId: string,
                  lifecycle: 'active' | 'archived',
                  search: string,
              ]
    ) => ['dictionary-cards', ...scope] as const,
    detail: (dictionaryId: string) => ['dictionary', dictionaryId] as const,
    list: (...scope: [] | [lifecycle: 'active' | 'archived', search: string]) =>
        ['dictionaries', ...scope] as const,
    navigation: (
        ...scope: [] | [lifecycle: 'active', actorId: null | string]
    ) => ['dictionaries-navigation', ...scope] as const,
    sentenceLibrary: (
        ...scope:
            | [scope: string]
            | [scope: string, section: 'presence']
            | [scope: string, section: 'detail', exerciseId: string]
    ) => ['sentence-library', ...scope] as const,
    authoringJob: (jobId: null | string) =>
        ['dictionary-card-authoring-job', jobId] as const,
    capabilities: () => ['dictionary-generation-capabilities'] as const,
    batchJob: (jobId: null | string) =>
        ['dictionary-batch-generation-job', jobId] as const,
    documentJob: (jobId: null | string) =>
        ['dictionary-document-generation-job', jobId] as const,
    generationJob: (
        dictionaryId: string,
        cardId: string | undefined,
        jobId: string | undefined,
    ) => ['dictionary-generation-job', dictionaryId, cardId, jobId] as const,
    generationCard: (dictionaryId: string, cardId: string | undefined) =>
        ['dictionary-generation-card', dictionaryId, cardId] as const,
    sentenceLibrarySource: (
        actorId: string | undefined,
        dictionaryId: string | undefined,
        shareId: string | undefined,
        capabilityScope: string | undefined,
    ) =>
        [
            'sentence-library-dictionary',
            actorId,
            dictionaryId,
            shareId,
            capabilityScope,
        ] as const,
};
