'use client';

import { useMemo, type ReactNode } from 'react';
import { Check, ListEnd, MousePointer2, TextCursorInput } from 'lucide-react';
import type { KnowledgeContentProposal } from '@languon/contracts';
import {
    Button,
    IconButton,
    PanelPage,
    useCompanionLayout,
} from '@/fsd/shared/ui';
import { ProposalMentionActions } from '../proposal-mention-actions/proposal-mention-actions';
import type { GeneratedBlockReference } from '../../../lib/generated-block-references';
import type { LearningBlockPlayback } from '@/fsd/entities/learning-blocks';
import { useI18n } from '@/fsd/shared/i18n';
import { contentProposalLabels } from '../../../lib/content-proposal-labels';
import type { LessonPlacementApplication } from './types';
import { LessonDocumentBlocks } from '../lesson-document-blocks/lesson-document-blocks';
import { LessonInsertNotice } from '../lesson-insert-notice/lesson-insert-notice';
import {
    buildSections,
    lessonPartKindLabels,
} from '../../../lib/lesson-review-sections';
import styles from './lesson-proposal-review.module.css';

export function LessonProposalReview({
    proposal,
    application,
    sources = [],
    onMention,
    materialActions,
    materialNotice,
    onClose,
    playback,
    audioUrls,
}: {
    proposal: KnowledgeContentProposal;
    application: LessonPlacementApplication;
    sources?: GeneratedBlockReference[];
    onMention?: ((source: GeneratedBlockReference) => void) | undefined;
    materialActions?: ReactNode;
    materialNotice?: ReactNode;
    audioUrls?: Record<string, string> | undefined;
    playback?: LearningBlockPlayback | undefined;
    onClose(): void;
}) {
    const { locale } = useI18n();
    const labels = contentProposalLabels(locale);
    const layout = useCompanionLayout();
    const obscured =
        layout?.workspace &&
        !layout.detached &&
        (layout.mobile || layout.overlay || layout.mode === 'chat');
    const { sections, sourceBlocks, dependenciesBody } = useMemo(
        () => buildSections(proposal),
        [proposal],
    );
    const singlePart = sections.length === 1;
    const namedBlock =
        singlePart &&
        sourceBlocks.length === 1 &&
        sourceBlocks[0]?.title?.trim();
    const allPresent =
        !application.wrongBranch &&
        Boolean(sections.length) &&
        sections.every((part) => application.isPartPresent(part.taskId));
    const canChoosePosition =
        obscured &&
        !proposal.target &&
        !allPresent &&
        !application.busy &&
        application.canInsertLesson &&
        application.canInsertLessonAtCursor;
    const kindLabels = lessonPartKindLabels(labels);

    function choosePosition() {
        if (!layout) {
            return;
        }

        if (layout.mobile) {
            layout.setMobileTab('document');
        } else {
            layout.setMode(layout.overlay ? 'focus' : 'split');
        }

        requestAnimationFrame(() => {
            document
                .getElementById(layout.contentId)
                ?.querySelector<HTMLElement>(
                    '[contenteditable="true"][role="textbox"], .tiptap[contenteditable="true"]',
                )
                ?.focus({ preventScroll: true });
        });
    }

    function placementActions(taskId?: string) {
        const disabled =
            application.busy ||
            !application.canInsertLesson ||
            (taskId ? application.isPartPresent(taskId) : allPresent);

        function insertAtCursor() {
            void application.insertLesson(taskId, 'cursor');
        }

        function appendToEnd() {
            void application.insertLesson(taskId, 'end');
        }

        const cursorLabel =
            taskId || singlePart ? labels.insertHere : labels.remainingHere;
        const endLabel =
            taskId || singlePart ? labels.insertAtEnd : labels.remainingEnd;

        return (
            <>
                {taskId ? (
                    <IconButton
                        size='compact'
                        variant='ghost'
                        label={endLabel}
                        disabled={disabled}
                        onClick={appendToEnd}
                    >
                        <ListEnd size={16} aria-hidden />
                    </IconButton>
                ) : (
                    <Button
                        size='compact'
                        disabled={disabled}
                        onClick={appendToEnd}
                        leadingIcon={<ListEnd size={16} aria-hidden />}
                    >
                        {endLabel}
                    </Button>
                )}
                <IconButton
                    size='compact'
                    variant='ghost'
                    label={cursorLabel}
                    disabled={disabled || !application.canInsertLessonAtCursor}
                    onClick={insertAtCursor}
                >
                    <TextCursorInput size={16} aria-hidden />
                </IconButton>
            </>
        );
    }

    const presentBadge = (
        <span className={styles.present} role='status'>
            <Check size={14} aria-hidden />
            {labels.inDocument}
        </span>
    );

    return (
        <PanelPage
            title={namedBlock || labels.reviewTitle}
            regionLabel={labels.reviewTitle}
            backLabel={labels.backToChat}
            onBack={onClose}
            footer={
                <>
                    <LessonInsertNotice application={application} />
                    {materialNotice}
                    <div className={styles.actions}>
                        {allPresent && presentBadge}
                        {!proposal.target && !allPresent && placementActions()}
                        {materialActions}
                        {singlePart && (
                            <ProposalMentionActions
                                sources={sources}
                                onMention={onMention}
                            />
                        )}
                        {canChoosePosition && (
                            <IconButton
                                size='compact'
                                variant='ghost'
                                label={labels.choosePosition}
                                onClick={choosePosition}
                            >
                                <MousePointer2 size={16} aria-hidden />
                            </IconButton>
                        )}
                    </div>
                </>
            }
        >
            {sections.map((part) => (
                <section
                    className={styles.part}
                    data-vocabulary={part.kind === 'vocabulary' || undefined}
                    key={part.taskId}
                    data-lesson-part={part.taskId}
                    aria-label={kindLabels[part.kind]}
                >
                    {!singlePart && (
                        <header className={styles.partHeader}>
                            <h3>{kindLabels[part.kind]}</h3>
                            {!application.wrongBranch &&
                                application.isPartPresent(part.taskId) &&
                                !allPresent &&
                                presentBadge}
                            {!proposal.target &&
                                !application.isPartPresent(part.taskId) &&
                                placementActions(part.taskId)}
                            <ProposalMentionActions
                                sources={sources.filter((source) =>
                                    part.body.document.content.some(
                                        (node) =>
                                            node.attrs?.block?.id === source.id,
                                    ),
                                )}
                                onMention={onMention}
                            />
                        </header>
                    )}
                    <LessonDocumentBlocks
                        headingInPanel={Boolean(namedBlock)}
                        body={part.body}
                        dependencies={part.dependencies}
                        audioUrls={audioUrls}
                        playback={playback}
                    />
                    {part.includesSource && (
                        <p className={styles.sourceNote}>
                            {labels.includedSources}
                        </p>
                    )}
                </section>
            ))}
            {proposal.dependencies?.length ? (
                <details className={styles.basis}>
                    <summary>{labels.sourceBasis}</summary>
                    <LessonDocumentBlocks
                        body={dependenciesBody}
                        dependencies={sourceBlocks}
                        audioUrls={audioUrls}
                        playback={playback}
                    />
                </details>
            ) : null}
        </PanelPage>
    );
}
