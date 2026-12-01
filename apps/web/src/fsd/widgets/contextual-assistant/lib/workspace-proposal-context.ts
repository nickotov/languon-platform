import type { RefObject } from 'react';
import type { KnowledgeContentProposal } from '@languon/contracts';
import type { GeneratedBlockReference } from '@/fsd/features/knowledge-notes';
import type { Locale } from '@/fsd/shared/i18n';
import { showToast, type useCompanionLayout } from '@/fsd/shared/ui';
import type { ContextualAssistantProps } from '../types';
import type { useAssistantPanel } from '../hooks/use-assistant-panel';
import { appendGeneratedMention } from './prompt-block-selection';
import { promptCopy } from './prompt-copy';

export function preparedVocabularyDraft(
    workspace: ContextualAssistantProps['workspace'],
    props: Pick<ContextualAssistantProps, 'source' | 'blocks'>,
) {
    const context = workspace?.contentProposalContext;
    if (!context?.appendPreparedVocabulary || context.disabled) {
        return;
    }

    return {
        noteId: props.source.id,
        branchId: context.branchId,
        contains: (id: string) =>
            Boolean(props.blocks?.some((block) => block.id === id)),
        append: context.appendPreparedVocabulary,
    };
}

export function workspaceProposalContext(
    workspace: ContextualAssistantProps['workspace'],
    blocks: ContextualAssistantProps['blocks'],
    panel: ReturnType<typeof useAssistantPanel>,
    composer: RefObject<HTMLDivElement | null>,
    placement: ReturnType<typeof useCompanionLayout>,
    locale: Locale,
) {
    const { detail, chat } = panel;
    function askForBlocksAgain(proposal: KnowledgeContentProposal) {
        const question = detail?.messages.find(
            (message) =>
                message.role === 'user' && message.turnId === proposal.turnId,
        )?.content;

        if (question) {
            chat.setQuestion(question);
        }
    }

    function mentionGeneratedBlock(source: GeneratedBlockReference) {
        const next = appendGeneratedMention(
            {
                content: chat.question,
                promptMentions: chat.promptMentions ?? [],
            },
            source,
        );

        if (typeof next === 'string') {
            const text = promptCopy(locale);
            showToast({
                content: text[next],
                dismissLabel: text.close,
                tone: 'warning',
            });

            return;
        }

        panel.changePrompt(next);
        placement?.setMobileTab('tutor');
        requestAnimationFrame(() =>
            composer.current
                ?.querySelector<HTMLElement>('[contenteditable="true"]')
                ?.focus(),
        );
    }

    return workspace?.contentProposalContext && chat.id
        ? {
              ...workspace.contentProposalContext,
              requestWithSession: panel.requestWithSession,
              conversationId: chat.id,
              onAskAgain: askForBlocksAgain,
              onMentionGeneratedBlock: mentionGeneratedBlock,
              getBlockLabel: (blockId: string) =>
                  workspace.contentProposalContext?.getBlockLabel?.(blockId) ??
                  blocks?.find((block) => block.id === blockId)?.title,
          }
        : undefined;
}
