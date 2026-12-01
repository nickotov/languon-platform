import type { ReactNode } from 'react';
import type {
    ConversationPromptMention,
    ExerciseActivityId,
    SubmitConversationTurnRequest,
} from '@languon/contracts';
import type { Locale } from '@/fsd/shared/i18n';
import type { KnowledgeBlockReference } from '@/fsd/features/knowledge-notes';
import type { PromptValue } from '../../../../lib/prompt-document';
export type WorkspacePromptInputProps = {
    content: string;
    mentions: ConversationPromptMention[];
    onChange(value: PromptValue): void;
    label: string;
    placeholder?: string;
    locale: Locale;
    canSend: boolean;
    onSend(): void;
    contextOpen: boolean;
    onPreviewOpenChange?: ((open: boolean) => void) | undefined;
    contextDisabled?: boolean;
    onContext(): void;
    onClose(): void;
    texts: ReactNode;
    blocks: KnowledgeBlockReference[];
    selectedBlocks: KnowledgeBlockReference[];
    externalRequest?:
        | { id: string; exerciseActivityId?: ExerciseActivityId | undefined }
        | undefined;
    exerciseRequest?: SubmitConversationTurnRequest['exerciseRequest'];
};
