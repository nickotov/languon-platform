import type {
    WorkbookLearningEvent,
    WorkbookLearningState,
} from '@languon/contracts';

export function withRecordedEvent(
    state: WorkbookLearningState | undefined,
    event: WorkbookLearningEvent,
) {
    if (
        !state ||
        state.noteId !== event.noteId ||
        state.noteVersion !== event.noteVersion ||
        state.events.some((item) => item.id === event.id)
    ) {
        return state;
    }

    const events = [event, ...state.events].sort(
        (a, b) =>
            b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id),
    );

    return {
        ...state,
        events: events.slice(0, 100),
        truncated: state.truncated || events.length > 100,
    };
}
