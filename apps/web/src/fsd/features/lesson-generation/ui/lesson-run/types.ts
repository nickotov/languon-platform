import type { ReactNode } from 'react';
import type {
    ConversationEditorContext,
    ConversationActionQuote,
    GenerationRunSummary,
} from '@languon/contracts';
import type { ConversationSessionRequest } from '@/fsd/entities/conversation';
import type {
    LessonRunAction,
    LessonPreviewSelection,
    CompletedLessonRenderer,
    PreparedLessonRenderer,
    PreparedVocabularyDraft,
} from '../../types';

export type LessonRunProps = {
    run: GenerationRunSummary;
    result?: ReactNode;
    actorId: string;
    request: ConversationSessionRequest;
    busy: boolean;
    reconnecting: boolean;
    stopping: boolean;
    recordingPending?: boolean;
    updatedRecordingQuote?: ConversationActionQuote | null;
    actionNotice?: ReactNode;
    continueBlocked: boolean;
    onAction(action: LessonRunAction, confirmedQuoteId?: string): void;
    onAdjust(run: GenerationRunSummary): void;
    captureSourceContext?:
        (() => Promise<ConversationEditorContext | undefined>) | undefined;
    preparedDraft?: PreparedVocabularyDraft | undefined;
    previewSelection?: LessonPreviewSelection | undefined;
    renderPreparedBody?: PreparedLessonRenderer | undefined;
    renderCompletedLesson?: CompletedLessonRenderer | undefined;
};
