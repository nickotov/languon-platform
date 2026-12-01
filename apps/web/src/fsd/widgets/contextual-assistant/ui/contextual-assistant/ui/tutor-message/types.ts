import type { ReactNode } from 'react';
import type {
    ConversationTurn,
    ConversationEditorTarget,
} from '@languon/contracts';
import type { KnowledgeBlockReference } from '@/fsd/features/knowledge-notes';
import type { ConversationUIMessage } from '@/fsd/entities/conversation';
import type {
    WorkspaceAssistantProps,
    WorkspaceProposalAction,
} from '../../../../types';
export type TutorMessageProps = {
    blocks?: KnowledgeBlockReference[] | undefined;
    message: ConversationUIMessage;
    lesson?: ReactNode;
    groupedProposalId?: string | undefined;
    changed: boolean;
    turn: ConversationTurn | undefined;
    active: boolean;
    hasAssistant: boolean;
    question: string;
    onRetry(turn: ConversationTurn): void;
    onChooseBlock?: (() => void) | undefined;
    onChooseReading?: ((title: string) => void) | undefined;
    onContinue?: (() => void) | undefined;
    onPropose?: ((message?: ConversationUIMessage) => void) | undefined;
    workspaceTargetId?: string | undefined;
    workspaceAnchor?: ConversationEditorTarget | undefined;
    proposalRootId?: string | undefined;
    onReviewProposal?: (() => void) | undefined;
    workspace?: WorkspaceAssistantProps | undefined;
    reviewingProposalId?: string | null | undefined;
    onReviewingProposal?: ((id: string | null) => void) | undefined;
    onAcceptWorkspaceProposal?:
        | ((
              text: string,
              action: WorkspaceProposalAction,
              turnId: string | null,
              anchor?: ConversationEditorTarget,
              trackedTargetId?: string,
              format?: 'markdown' | 'plain-text',
          ) => Promise<
              'applied' | 'changed' | 'missing' | 'invalid' | undefined
          >)
        | undefined;
};
