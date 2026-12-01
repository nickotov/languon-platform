'use client';
import { createContext, useContext } from 'react';
import type { KnowledgeContentProposal } from '@languon/contracts';
import type { KnowledgeContentProposalContext } from './types';
import type { GeneratedBlockReference } from '../../../lib/generated-block-references';
export type ProposalListContext = {
    proposals: KnowledgeContentProposal[];
    generatedBlocks?: GeneratedBlockReference[];
    history?: {
        loadEarlier?: (() => void) | undefined;
        openReview(id: string): void;
        loading: boolean;
    };
    actorId: string;
    accessDenied: boolean;
    loading?: boolean;
    context: KnowledgeContentProposalContext;
    applying: boolean;
    refresh(): void;
};
export const ProposalList = createContext<ProposalListContext | null>(null);

export function useListedContentProposals() {
    return useContext(ProposalList)?.proposals ?? [];
}

const emptyGeneratedBlocks: GeneratedBlockReference[] = [];
export function useGeneratedBlockReferences() {
    return useContext(ProposalList)?.generatedBlocks ?? emptyGeneratedBlocks;
}

export function useGeneratedBlockHistory() {
    return useContext(ProposalList)?.history;
}
