import type { ReactNode } from 'react';

export type WorkspaceHeaderProps = {
    resetAll?: ((operationId: string) => Promise<void>) | undefined;
    resetBusy?: boolean | undefined;
    title: string;
    blockAccents?: boolean;
    onBlockAccentsChange?: ((enabled: boolean) => void) | undefined;
    learnerPreview?: boolean;
    onLearnerPreviewChange?: ((enabled: boolean) => void) | undefined;
    practiceHref?: string | undefined;
    titleVisible?: boolean;
    stats?: string;
    savedAt?: string | undefined;
    recovery: 'saved' | 'saving' | 'unsaved' | 'error' | 'conflict';
    draft: boolean;
    dirty: boolean;
    canSave: boolean;
    canPublish: boolean;
    busy: 'save' | 'copy' | 'delete' | 'resolve' | null;
    share?:
        | ((
              open: boolean,
              onOpenChange: (open: boolean) => void,
              anchor: ReactNode,
          ) => ReactNode)
        | undefined;
    shareEnabled?: boolean;
    saveError?: boolean;
    onSave(): void;
    onSaveCopy(): void;
    onHistory(): void;
    onDelete(): void;
    onRetryRecovery(): void;
};
