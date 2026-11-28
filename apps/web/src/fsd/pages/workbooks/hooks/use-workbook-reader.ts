import { knowledgeKeys } from '@/fsd/entities/knowledge';
import { useQuery } from '@tanstack/react-query';
import type { Workbook } from '@languon/contracts';
import { knowledgeApi } from '@/fsd/entities/knowledge';
import { useSessionStore } from '@/fsd/entities/session';
import { useAuth } from '@/fsd/features/auth';

export function useWorkbookReader(
    workbook: Workbook,
    selectedId: string | null,
) {
    const { requestWithSession } = useAuth();
    const actorId = useSessionStore((state) => state.user?.id);
    const notes = workbook.notes.filter((note) => note.status === 'saved');
    const index = Math.max(
        0,
        notes.findIndex((note) => note.id === selectedId),
    );
    const selected = notes[index];
    const query = useQuery({
        queryKey: knowledgeKeys.workbookNote(
            actorId,
            selected?.id,
            workbook.version,
        ),
        queryFn: ({ signal }) =>
            requestWithSession((token) =>
                knowledgeApi.read(token, selected!.id, signal),
            ),
        enabled: Boolean(selected),
        retry: false,
        gcTime: 0,
    });

    return { index, notes, selected, query };
}
