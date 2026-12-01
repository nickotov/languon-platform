import { memo } from 'react';
import { canUseResponseInDocument } from '../../../../lib/response-document-use';
import { MessageBlockReferences } from '../block-reference-controls';
import type { TutorMessageProps } from './types';
import { BookOpen } from 'lucide-react';
import { KnowledgeContentProposalsForTurn } from '@/fsd/features/knowledge-notes';
import { DictionarySnippetsForTurn } from '@/fsd/features/dictionary-chat-snippets';
import { conversationCopy, CopiedMaterial } from '@/fsd/entities/conversation';
import { useI18n } from '@/fsd/shared/i18n';
import { Button } from '@/fsd/shared/ui';
import { ResponseLimitNotice } from '../response-limit-notice/response-limit-notice';
import { ResponseActions } from '../response-actions/response-actions';
import { promptCopy } from '../../../../lib/prompt-copy';
import { lessonReadyReceipts } from '../../../../lib/lesson-receipt';
import { DiscussedMaterials } from '../discussed-materials/discussed-materials';
import { ConversationErrorNotice } from '../conversation-error-notice/conversation-error-notice';
import { PromptMessage } from '../prompt-message/prompt-message';
import { ChatMarkdown } from '../chat-markdown/chat-markdown';
import { useStreamingText } from '../../../../hooks/use-streaming-text';
import { WorkspaceProposal } from '../workspace-proposal/workspace-proposal';
import {
    WorkspaceMessageMaterials,
    WorkspaceMessagePassage,
} from '../workspace-message-materials';
import styles from '../../../styles/contextual-assistant-conversation-messages-common.module.css';

export const TutorMessage = memo(function TutorMessage({
    blocks = [],
    message,
    lesson,
    groupedProposalId,
    changed,
    turn,
    active,
    hasAssistant,
    question,
    onRetry,
    onContinue,
    onChooseReading,
    onChooseBlock,
    onPropose,
    onAcceptWorkspaceProposal,
    workspaceTargetId,
    workspaceAnchor,
    proposalRootId,
    onReviewProposal,
    workspace,
    reviewingProposalId,
    onReviewingProposal,
}: TutorMessageProps) {
    const { locale } = useI18n();
    const copy = conversationCopy(locale);
    const canonical = message.metadata;
    const streaming = Boolean(
        active &&
        turn &&
        turn.status === 'running' &&
        message.role === 'assistant' &&
        canonical?.status === 'streaming',
    );
    const text = message.parts
        .filter((part) => part.type === 'text')
        .map((part) => part.text)
        .join('');
    const displayedText = useStreamingText(text, streaming);
    if (!canonical) {
        return null;
    }

    const isUser = message.role === 'user';
    const materials = message.parts.filter(
        (part) => part.type === 'data-material',
    );
    const complete = !isUser && canonical.status === 'complete';
    const hasContentProposal = canonical.toolCalls.some(
        (tool) =>
            tool.name === 'propose_learning_content' &&
            tool.state === 'succeeded',
    );
    const showAnswer =
        Boolean(text) &&
        !(lesson && hasContentProposal && lessonReadyReceipts.has(text));
    const generationRun = Boolean(turn?.generationRunId);
    const canUseInDocument =
        !generationRun && canUseResponseInDocument(canonical);
    const workspaceMaterials = isUser && Boolean(onAcceptWorkspaceProposal);
    const copiedAttachments = materials.map((material) => material.data);
    const selectedPassage = workspaceMaterials
        ? canonical.editorTarget?.originalText
        : undefined;
    const failed =
        !generationRun &&
        (turn?.status === 'failed' || turn?.status === 'cancelled');

    const failedActionOnly =
        complete &&
        !failed &&
        !lesson &&
        !text &&
        canonical.toolCalls.some((tool) => tool.state === 'failed');

    if (
        !isUser &&
        !failed &&
        !lesson &&
        canonical.status === 'streaming' &&
        !text &&
        !materials.length
    ) {
        return null;
    }

    const incomplete = !isUser && failed;
    const failedBeforeAnswer = isUser && failed && !hasAssistant;
    const failureLabel = `${copy.incomplete}: ${question}`;
    function propose() {
        onPropose?.(message);
    }

    const proposalAction = onPropose ? propose : undefined;
    function retry() {
        if (turn) {
            onRetry(turn);
        }
    }

    return (
        <article className={styles.message}>
            {changed && <div className={styles.divider}>{copy.changed}</div>}
            <div className={isUser ? styles.userGroup : styles.answer}>
                {isUser &&
                    !canonical.promptMentions?.length &&
                    (canonical.blockReferences?.length ?? 0) > 0 && (
                        <MessageBlockReferences
                            ids={canonical.blockReferences!}
                            available={blocks}
                        />
                    )}
                {selectedPassage && (
                    <WorkspaceMessagePassage content={selectedPassage} />
                )}
                {copiedAttachments.length > 0 && workspaceMaterials && (
                    <WorkspaceMessageMaterials
                        attachments={copiedAttachments}
                    />
                )}
                {isUser && materials.length > 0 && !workspaceMaterials && (
                    <details className={styles.materials}>
                        <summary>
                            {copy.copied} · {materials.length}
                        </summary>
                        {copiedAttachments.map((item) => (
                            <CopiedMaterial key={item.id} attachment={item} />
                        ))}
                    </details>
                )}
                {isUser ? (
                    <p className={styles.user} dir='auto'>
                        <PromptMessage
                            content={canonical.content}
                            mentions={canonical.promptMentions ?? []}
                            locale={locale}
                        />
                    </p>
                ) : showAnswer ? (
                    <ChatMarkdown
                        content={displayedText}
                        streaming={streaming}
                        workspace={Boolean(onAcceptWorkspaceProposal)}
                    />
                ) : null}
                {failedActionOnly && (
                    <p className={styles.notice}>{copy.failed}</p>
                )}
                {!isUser && materials.length > 0 && (
                    <DiscussedMaterials
                        attachments={copiedAttachments}
                        blocks={blocks}
                    />
                )}
                {complete &&
                !active &&
                onChooseReading &&
                canonical.responseMetadata?.kind === 'clarification' &&
                canonical.responseMetadata.readingChoices?.length ? (
                    <div className={styles.readingChoices}>
                        {canonical.responseMetadata.readingChoices.map(
                            (title) => {
                                function chooseSuggestedReading() {
                                    onChooseReading?.(title);
                                }

                                return (
                                    <Button
                                        key={title}
                                        type='button'
                                        variant='secondary'
                                        size='compact'
                                        leadingIcon={
                                            <BookOpen size={14} aria-hidden />
                                        }
                                        onClick={chooseSuggestedReading}
                                    >
                                        <span
                                            dir='auto'
                                            className={styles.readingTitle}
                                        >
                                            {title}
                                        </span>
                                    </Button>
                                );
                            },
                        )}
                    </div>
                ) : null}
                {complete &&
                    !active &&
                    canonical.responseMetadata?.chooseBlock &&
                    onChooseBlock && (
                        <Button
                            type='button'
                            variant='secondary'
                            size='compact'
                            onClick={onChooseBlock}
                        >
                            {promptCopy(locale).chooseBlock}
                        </Button>
                    )}
                {lesson}
                {!isUser && (
                    <KnowledgeContentProposalsForTurn
                        excludeProposalId={groupedProposalId}
                        turnId={canonical.turnId}
                    />
                )}
                {!isUser && (
                    <DictionarySnippetsForTurn turnId={canonical.turnId} />
                )}
                {complete &&
                    !generationRun &&
                    turn?.outputLimitReached &&
                    onContinue && (
                        <ResponseLimitNotice
                            onContinue={onContinue}
                            disabled={active}
                        />
                    )}
                {complete &&
                    onAcceptWorkspaceProposal &&
                    !hasContentProposal &&
                    canUseInDocument && (
                        <WorkspaceProposal
                            content={text}
                            targetId={workspaceTargetId}
                            anchor={workspaceAnchor}
                            turnId={canonical.turnId}
                            onAccept={onAcceptWorkspaceProposal}
                            rootId={proposalRootId}
                            onReview={onReviewProposal}
                            workspace={workspace}
                            proposalId={message.id}
                            reviewingProposalId={reviewingProposalId}
                            onReviewingProposal={onReviewingProposal}
                        />
                    )}
                {complete && showAnswer && (
                    <div className={styles.actions}>
                        <ResponseActions
                            text={text}
                            onPropose={proposalAction}
                            canPropose={
                                !onAcceptWorkspaceProposal && !generationRun
                            }
                            disabled={active}
                        />
                    </div>
                )}
            </div>
            {(incomplete || failedBeforeAnswer) && (
                <section
                    aria-label={failureLabel}
                    className={styles.incomplete}
                >
                    {turn.status === 'cancelled' && (
                        <span className={styles.notice}>{copy.stopped}</span>
                    )}
                    {turn.status === 'failed' ? (
                        <ConversationErrorNotice
                            failedTurnCode={turn.failureCode}
                            onRetry={retry}
                            disabled={active}
                        />
                    ) : (
                        <Button
                            variant='quiet'
                            size='compact'
                            onClick={retry}
                            disabled={active}
                        >
                            {copy.retry}
                        </Button>
                    )}
                </section>
            )}
        </article>
    );
});
