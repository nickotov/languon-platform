export const knowledgeKeys = {
    workspace: (actorId: string | undefined, noteId: string) =>
        ['knowledge', actorId, 'workspace', noteId] as const,
    resources: () => ['library'] as const,
    navigation: (
        ...scope:
            | []
            | [actorId: string | undefined]
            | [
                  actorId: null | string,
                  kind: 'dictionary' | 'knowledge' | 'text' | undefined,
                  query: string,
                  limit: number,
                  currentId: string | undefined,
                  recent: boolean | undefined,
              ]
    ) => ['library-navigation', ...scope] as const,
    workbookLearningPrefix: (actorId: string | undefined, noteId: string) =>
        ['workbook-learning', actorId, noteId] as const,
    workbookLearning: (
        actorId: string | undefined,
        noteId: string,
        kind: 'note' | 'workbook' | undefined,
        locator: string | undefined,
        capabilityScope: string | undefined,
        version: number,
    ) =>
        [
            'workbook-learning',
            actorId,
            noteId,
            kind,
            locator,
            capabilityScope,
            version,
        ] as const,
    workbookProgress: (
        ...scope:
            | [actorId: string | undefined]
            | [
                  actorId: string | undefined,
                  workbookId: string,
                  version: number,
                  kind: 'note' | 'workbook' | undefined,
                  locator: string | undefined,
                  capabilityScope: string | undefined,
              ]
    ) => ['workbook-progress', ...scope] as const,
    proposals: (actorId: string, id: string) =>
        ['knowledge-content-proposals', actorId, id] as const,
    references: (actorId: string, conversationId: string, query: string) =>
        ['workspace-references', actorId, conversationId, query] as const,
    reference: (
        actorId: string,
        conversationId: string,
        selectedId: null | string,
    ) => ['workspace-reference', actorId, conversationId, selectedId] as const,
    comparison: (noteId: string) => ['tutor-note-comparison', noteId] as const,
    library: (
        ...scope:
            | [actorId: string | undefined]
            | [actorId: string | undefined, section: 'library']
            | [
                  actorId: string | undefined,
                  section: 'library',
                  query: string,
                  category:
                      | ''
                      | 'culture'
                      | 'etymology'
                      | 'grammar'
                      | 'learning-tips'
                      | 'pronunciation'
                      | 'usage'
                      | 'vocabulary',
                  language: string,
              ]
    ) => ['knowledge', ...scope] as const,
    translations: (
        actorId: string,
        noteId: string,
        blockId: string,
        version: number,
        locator: string | undefined,
    ) =>
        [
            'knowledge-private-translations',
            actorId,
            noteId,
            blockId,
            version,
            locator,
        ] as const,
    sentenceCapability: (identity: string) =>
        ['knowledge-sentence-capability', identity] as const,
    practice: (actorId: string | undefined, noteId: string) =>
        ['knowledge-practice', actorId, noteId] as const,
    noteRevisions: (noteId: string, section: 'revisions') =>
        ['knowledge', noteId, section] as const,
    shared: (locator: string, capabilityScope: string | undefined) =>
        ['shared-knowledge', locator, capabilityScope] as const,
    workbooks: (actorId: string | undefined) => ['workbooks', actorId] as const,
    workbook: (actorId: string | undefined, id: string) =>
        ['workbook', actorId, id] as const,
    availableNotes: (actorId: string | undefined) =>
        ['workbook-available-notes', actorId] as const,
    workbookNote: (
        actorId: string | undefined,
        noteId: string | undefined,
        version: number,
    ) => ['workbook-note', actorId, noteId, version] as const,
    sharedWorkbook: (locator: string, capabilityScope: string | undefined) =>
        ['shared-workbook', locator, capabilityScope] as const,
};
