import type {
    KnowledgeBody,
    WorkbookLearningShareAccess,
} from '@languon/contracts';
import type { Locale } from '@/fsd/shared/i18n';

type SessionRequest = <T>(
    operation: (token: string) => Promise<T>,
) => Promise<T>;
export interface WorkbookLearningOptions {
    noteId: string;
    noteVersion: number;
    body?: KnowledgeBody | undefined;
    actorId: string | undefined;
    locale: Locale;
    studiedLanguage?: string | null | undefined;
    requestWithSession: SessionRequest;
    access?: WorkbookLearningShareAccess | undefined;
    onAiRequest?:
        ((request: { id: string; prompt: string }) => void) | undefined;
}

export type PendingWrite = {
    exerciseId?: string;
    id: string;
    execute: () => Promise<unknown>;
    updatesLearningCache?: boolean;
};
