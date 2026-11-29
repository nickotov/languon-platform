'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import type { BlockAuthoringLabels } from '../../block-labels';
import type { EditorInsertionTarget } from '../../../../lib/editor-insertion-target';
import type { LearningBlock, ExerciseLearningBlock } from '@languon/contracts';
import type { LearningBlockViewProps } from '@/fsd/entities/learning-blocks';
import type { KnowledgeBlockFieldAiContext } from '../../../../api/block-field-ai-api';
import type { KnowledgeLibraryContext } from '../../../../api/library-copy-api';
import type { LibraryContentBlock } from '../../../../types';
import type { MenuItem } from '@/fsd/shared/ui';
import type {
    BlockKind,
    BlockLanguageDefaults,
} from '../../../../lib/learning-block-form';

export type RenderAudioPreparation = (
    block: Extract<LearningBlock, { type: 'audio' }>,
    onAccept: (block: Extract<LearningBlock, { type: 'audio' }>) => void,
) => ReactNode;

export type BlockEditingTarget = {
    kind: BlockKind;
    block?: LearningBlock;
    existing?: boolean;
    members?: LearningBlock[];
    insertion?: EditorInsertionTarget;
    exerciseSet?: boolean;
    initialFormat?: ExerciseLearningBlock['format'];
};

type BlockAuthoringContextValue = {
    enabled: boolean;
    labels?: BlockAuthoringLabels | undefined;
    documentLabels?: BlockAuthoringLabels | undefined;
    library?: KnowledgeLibraryContext | undefined;
    libraryBlock: LibraryContentBlock | null;
    setLibraryBlock(block: LibraryContentBlock | null): void;
    renderBlockMenu?:
        ((block: LearningBlock, items: MenuItem[]) => ReactNode) | undefined;
    blockAccents: boolean;
    expansions: Record<string, { open: boolean; at: number }>;
    setExpansion(ids: string[], open: boolean): void;
    fieldAi?: KnowledgeBlockFieldAiContext | undefined;
    languageDefaults?: BlockLanguageDefaults | undefined;
    renderAudioPreparation?: RenderAudioPreparation | undefined;
    blockViewOptions?:
        | ((
              block: LearningBlock,
          ) => Omit<Partial<LearningBlockViewProps>, 'block' | 'labels'>)
        | undefined;
    canDuplicateOnServer: boolean;
    editing: BlockEditingTarget | null;
    setEditing(value: BlockEditingTarget | null): void;
    copyToAnotherNote: boolean;
    setCopyToAnotherNote(value: boolean): void;
    serverDuplicate: LearningBlock | null;
    serverDuplicateMembers: LearningBlock[];
    setServerDuplicateMembers(value: LearningBlock[]): void;
    setServerDuplicate(value: LearningBlock | null): void;
    additionalActions?: ((block: LearningBlock) => MenuItem[]) | undefined;
};

const BlockAuthoringContext = createContext<BlockAuthoringContextValue | null>(
    null,
);

/** Shares authoring dialogs and extensible actions with editor node views. */
export function BlockAuthoringProvider({
    enabled,
    labels,
    documentLabels,
    library,
    renderBlockMenu,
    blockAccents = true,
    fieldAi,
    languageDefaults,
    renderAudioPreparation,
    blockViewOptions,
    canDuplicateOnServer,
    additionalActions,
    children,
}: {
    enabled: boolean;
    labels?: BlockAuthoringLabels | undefined;
    documentLabels?: BlockAuthoringLabels | undefined;
    library?: KnowledgeLibraryContext | undefined;
    renderBlockMenu?:
        ((block: LearningBlock, items: MenuItem[]) => ReactNode) | undefined;
    blockAccents?: boolean | undefined;
    fieldAi?: KnowledgeBlockFieldAiContext | undefined;
    languageDefaults?: BlockLanguageDefaults | undefined;
    renderAudioPreparation?: RenderAudioPreparation | undefined;
    blockViewOptions?:
        | ((
              block: LearningBlock,
          ) => Omit<Partial<LearningBlockViewProps>, 'block' | 'labels'>)
        | undefined;
    canDuplicateOnServer: boolean;
    additionalActions?: ((block: LearningBlock) => MenuItem[]) | undefined;
    children: ReactNode;
}) {
    const [libraryBlock, setLibraryBlock] =
        useState<LibraryContentBlock | null>(null);
    const [expansions, setExpansions] = useState<
        Record<string, { open: boolean; at: number }>
    >({});

    function setExpansion(ids: string[], open: boolean) {
        setExpansions((current) => {
            const next = { ...current };
            for (const id of ids) {
                next[id] = { open, at: (current[id]?.at ?? 0) + 1 };
            }

            return next;
        });
    }

    const [copyToAnotherNote, setCopyToAnotherNote] = useState(false);
    const [editing, setEditing] = useState<BlockEditingTarget | null>(null);
    const [serverDuplicateMembers, setServerDuplicateMembers] = useState<
        LearningBlock[]
    >([]);
    const [serverDuplicate, setServerDuplicate] =
        useState<LearningBlock | null>(null);

    return (
        <BlockAuthoringContext.Provider
            value={{
                enabled,
                labels,
                documentLabels,
                library,
                libraryBlock,
                setLibraryBlock,
                renderBlockMenu,
                blockAccents,
                expansions,
                setExpansion,
                fieldAi,
                languageDefaults,
                renderAudioPreparation,
                blockViewOptions,
                canDuplicateOnServer,
                editing,
                setEditing,
                copyToAnotherNote,
                setCopyToAnotherNote,
                serverDuplicate,
                serverDuplicateMembers,
                setServerDuplicateMembers,
                setServerDuplicate,
                additionalActions,
            }}
        >
            {children}
        </BlockAuthoringContext.Provider>
    );
}

export function useBlockAuthoring() {
    return useContext(BlockAuthoringContext);
}
