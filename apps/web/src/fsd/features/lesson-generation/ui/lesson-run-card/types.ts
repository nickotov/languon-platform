import type { ReactNode } from 'react';
import type {
    ConversationActionQuote,
    GenerationRunSummary,
} from '@languon/contracts';

export type LessonRunCardProps = {
    run: GenerationRunSummary;
    busy: boolean;
    stopping: boolean;
    reconnecting: boolean;
    continueBlocked?: boolean;
    onContinue(): void;
    recordingPending?: boolean;
    recordingQuote?: ConversationActionQuote | undefined;
    onRecordingDecision?(quoteId?: string): void;
    onStop(): void;
    onAdjust(): void;
    onDiscard(): void;
    onKeepSources(): void;
    onRefreshSources(): void;
    onPreview?: (() => void) | undefined;
    onInsertPrepared?: (() => void) | undefined;
    insertingPrepared?: boolean | undefined;
    preparedInserted?: boolean | undefined;
    result?: ReactNode;
    children?: ReactNode;
};
