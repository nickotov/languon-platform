'use client';
import { useMemo, useState, type ReactNode } from 'react';
import { Button, InlineAlert } from '@/fsd/shared/ui';
import { useI18n } from '@/fsd/shared/i18n';
import { useContentProposals } from '../../../hooks/use-content-proposals';
import { contentProposalLabels } from '../../../lib/content-proposal-labels';
import type { KnowledgeContentProposalContext } from './types';
import { ProposalList } from './proposal-list-context';
import { ContentProposalCard } from '../content-proposal-card/content-proposal-card';
import { LessonProposalEntry } from '../lesson-proposal-entry/lesson-proposal-entry';
import { ProposalCards } from './ui/proposal-cards/proposal-cards';
import { generatedBlockReferences } from '../../../lib/generated-block-references';
export function KnowledgeContentProposals({
    context,
    actorId,
    completionKey = '',
    reconciliationKey = 0,
    children,
}: {
    context?: KnowledgeContentProposalContext | undefined;
    actorId: string;
    completionKey?: string | undefined;
    reconciliationKey?: number | undefined;
    children?: ReactNode;
}) {
    const { locale } = useI18n();
    const labels = contentProposalLabels(locale);
    const [applying, setApplying] = useState(false);
    const query = useContentProposals({
        actorId,
        conversationId: context?.conversationId,
        request: context?.requestWithSession,
        completionKey,
        reconciliationKey,
    });
    const proposals = query.data?.proposals ?? [];
    const [reviewedId, setReviewedId] = useState<string | null>(null);
    const reviewed = proposals.find((item) => item.id === reviewedId);
    function closeReview() {
        setReviewedId(null);
    }

    const branchId = context?.branchId;
    const generatedBlocks = useMemo(
        () =>
            query.data && branchId
                ? generatedBlockReferences(
                      query.data.proposals,
                      branchId,
                      locale,
                  )
                : [],
        [query.data, branchId, locale],
    );
    const error = query.isError;

    function changeApplying(value: boolean) {
        setApplying(value);
        context?.onApplyingChange?.(value);
    }

    function refresh() {
        void query.refresh();
    }

    if (!context) {
        return children;
    }

    const value = {
        proposals,
        generatedBlocks,
        history: {
            loadEarlier: query.loadEarlier,
            openReview: setReviewedId,
            loading: query.isFetching,
        },
        actorId,
        accessDenied: query.accessDenied,
        loading: query.isFetching,
        context: { ...context, onApplyingChange: changeApplying },
        applying,
        refresh,
    };
    const standalone = children === undefined;
    const fallback = standalone
        ? proposals
        : proposals.filter((proposal) => !proposal.turnId);

    return (
        <ProposalList.Provider value={value}>
            {children}
            {reviewed &&
                (reviewed.isCompletedLesson ? (
                    <LessonProposalEntry
                        proposal={reviewed}
                        value={value}
                        onClose={closeReview}
                    />
                ) : (
                    <ContentProposalCard
                        key={reviewed.id}
                        proposal={reviewed}
                        context={value.context}
                        onApplied={refresh}
                        disabled={value.applying || Boolean(context.disabled)}
                        onCloseReview={closeReview}
                    />
                ))}
            {fallback.length > 0 && (
                <section aria-label={labels.title}>
                    <ProposalCards value={value} proposals={fallback} />
                </section>
            )}
            {error && (
                <>
                    <InlineAlert tone='error'>{labels.error}</InlineAlert>
                    <Button type='button' variant='secondary' onClick={refresh}>
                        {labels.refresh}
                    </Button>
                </>
            )}
        </ProposalList.Provider>
    );
}
