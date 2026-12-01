import type { useInsertLessonCopy } from '../../../hooks/use-insert-lesson-copy';
import type { LessonInsertFeedback } from '../lesson-insert-notice/lesson-insert-notice';

export type LessonPlacementApplication = LessonInsertFeedback &
    Pick<
        ReturnType<typeof useInsertLessonCopy>,
        | 'canInsertLesson'
        | 'canInsertLessonAtCursor'
        | 'insertLesson'
        | 'isPartPresent'
    >;
