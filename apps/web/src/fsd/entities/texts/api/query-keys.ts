export const textsKeys = {
    document: (...scope: [] | [actorId: string, textId: string | undefined]) =>
        ['text', ...scope] as const,
    list: (
        ...scope:
            | []
            | [actorId: string | undefined]
            | [
                  actorId: string | undefined,
                  section: 'copy-destinations' | 'destinations' | 'folders',
              ]
            | [
                  actorId: string | undefined,
                  section: 'folder',
                  folderId: null | string,
                  lifecycle: 'active' | 'archived',
              ]
    ) => ['texts', ...scope] as const,
    folders: () => ['text-folders'] as const,
    pendingJob: (actorId: string, textId: string | undefined) =>
        ['texts-pending-job', actorId, textId] as const,
    workspaceFolder: (actorId: string, folderId: null | string) =>
        ['texts-workspace-folder', actorId, folderId] as const,
    workspaceJob: (actorId: string | undefined, jobId: string | undefined) =>
        ['texts-workspace-job', actorId, jobId] as const,
    shared: (
        kind: 'folder' | 'text',
        shareId: string,
        epoch: string | undefined,
        actorId: string | undefined,
    ) => ['shared-texts', kind, shareId, epoch, actorId] as const,
};
