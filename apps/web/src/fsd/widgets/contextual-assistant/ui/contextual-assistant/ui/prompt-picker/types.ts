import type { ReactNode } from 'react';
import type { ExerciseActivityId } from '@languon/contracts';
import type { Locale } from '@/fsd/shared/i18n';
import type {
    KnowledgeBlockReference,
    GeneratedBlockReference,
} from '@/fsd/features/knowledge-notes';
export type PromptPickerProps = {
    locale: Locale;
    blocks: KnowledgeBlockReference[];
    generated?: GeneratedBlockReference[];
    texts: ReactNode;
    keepSourceFocus?: boolean;
    onResumeTyping?(text: string): void;
    onExercise(id: ExerciseActivityId): void;
    onBlock(id: string, source?: GeneratedBlockReference): void;
    onPreview(id: ExerciseActivityId): void;
    onClose(): void;
};
