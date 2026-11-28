import { useRef, useState } from 'react';
import { useI18n } from '@/fsd/shared/i18n';
import { hashEditorContent } from '../lib/hash-editor-content';
import { workspaceCopy } from '../lib/workspace-copy';
import type { ContextualAssistantProps } from '../types';
import type { useBlockReferences } from './use-block-references';
import type { useConversation } from './use-conversation';
import type { useExerciseComposer } from './use-exercise-composer';
import type { useWorkspacePassage } from './use-workspace-passage';

interface SubmissionOptions {
    props: Pick<
        ContextualAssistantProps,
        'workspace' | 'blocks' | 'currentDraft'
    >;
    chat: ReturnType<typeof useConversation>;
    workspaceSelection: ReturnType<typeof useWorkspacePassage>;
    blockReferences: ReturnType<typeof useBlockReferences>;
    exercises: ReturnType<typeof useExerciseComposer>;
    setAttachmentError: (message: string | null) => void;
    setLocalError: (error: unknown) => void;
}

export function useAssistantSubmission({
    props,
    chat,
    workspaceSelection,
    blockReferences,
    exercises,
    setAttachmentError,
    setLocalError,
}: SubmissionOptions) {
    const { locale } = useI18n();
    const [preparing, setPreparing] = useState(false);
    const preparationLock = useRef(false);
    const preparationFailed = useRef(false);
    const [proposalTargets, setProposalTargets] = useState(
        () => new Map<string, string>(),
    );
    const missingPromptSource = (chat.promptMentions ?? []).some(
        (mention) =>
            mention.kind === 'block' &&
            !props.blocks?.some((block) => block.id === mention.blockId),
    );
    const missingBlockReference =
        blockReferences.missing || missingPromptSource;

    function send(readingChoice?: string) {
        if (!readingChoice && missingBlockReference) {
            return;
        }

        if (props.workspace) {
            if (preparationLock.current) {
                return;
            }

            const selectedPassage = readingChoice
                ? null
                : workspaceSelection.passage;
            let snapshot;
            try {
                snapshot = props.workspace.getSnapshot(
                    selectedPassage?.targetId ?? null,
                );

                if (!snapshot.editorTarget) {
                    throw new Error('The document editor is still loading.');
                }
            } catch (error) {
                preparationFailed.current = true;
                if (selectedPassage) {
                    setAttachmentError(workspaceCopy(locale).selectionChanged);
                } else {
                    setLocalError(error);
                }

                return;
            }

            const editorLimit = props.workspace.editorLimit ?? 40_000;
            if (
                selectedPassage &&
                selectedPassage.content !== snapshot.editorTarget.originalText
            ) {
                setAttachmentError(workspaceCopy(locale).selectionChanged);

                return;
            }

            if (Array.from(snapshot.content).length > editorLimit) {
                setAttachmentError(
                    `Editor text exceeds the ${editorLimit.toLocaleString('en-US')}-character tutor limit. Shorten the document before sending.`,
                );

                return;
            }

            const targetId = snapshot.targetId;
            const question = readingChoice ?? chat.question;
            const exerciseRequest = readingChoice
                ? undefined
                : exercises.request;
            const copiedAttachments = readingChoice
                ? []
                : [...chat.attachments];
            const referencedIds = readingChoice
                ? []
                : blockReferences.selected.map((item) => item.id);

            if (!readingChoice && blockReferences.missing) {
                return;
            }

            setAttachmentError(null);
            preparationLock.current = true;
            setPreparing(true);
            void (async () => {
                let editorTarget;
                let workingBranch;
                try {
                    workingBranch = await props.workspace?.beforeSend?.();
                    if (
                        workingBranch &&
                        props.workspace?.getSnapshot(targetId ?? null)
                            .content !== snapshot.content
                    ) {
                        throw new Error(
                            'The document changed while preparing this request. Send it again using the current document.',
                        );
                    }

                    const documentHash = await hashEditorContent(
                        snapshot.content,
                    );

                    editorTarget = {
                        ...snapshot.editorTarget,
                        documentHash,
                    };
                } catch (error) {
                    preparationFailed.current = true;
                    setLocalError(error);
                    preparationLock.current = false;
                    setPreparing(false);

                    return;
                }

                preparationFailed.current = false;
                setLocalError(null);
                const firstMessage = !chat.detail.data?.conversation.title;

                try {
                    await chat.submit.mutateAsync({
                        content: question,
                        promptMentions: readingChoice
                            ? []
                            : chat.promptMentions,
                        copiedAttachments,
                        blockReferences: referencedIds,
                        exerciseRequest,
                        editorContext: {
                            ...(workingBranch ? { workingBranch } : {}),
                            content: snapshot.content,
                            selectedText: selectedPassage?.content,
                            editorTarget,
                        },
                        onAccepted(turn) {
                            if (targetId) {
                                setProposalTargets((previous) =>
                                    new Map(previous).set(turn.id, targetId),
                                );
                            }

                            props.workspace?.onSent?.(firstMessage);
                            if (readingChoice) {
                                return;
                            }

                            workspaceSelection.sent(selectedPassage?.id);
                            blockReferences.sent(referencedIds);
                            exercises.accepted(exerciseRequest);
                        },
                    });
                } catch {
                    // The mutation retains the composer and displays its error.
                } finally {
                    preparationLock.current = false;
                    setPreparing(false);
                }
            })();

            return;
        }

        chat.submit.mutate({
            content: chat.question,
            promptMentions: chat.promptMentions,
            exerciseRequest: exercises.request,
            blockReferences: blockReferences.selected.map((item) => item.id),
            onAccepted() {
                exercises.accepted(exercises.request);
                blockReferences.sent(
                    blockReferences.selected.map((item) => item.id),
                );
            },
            draftContext: chat.useDraft ? props.currentDraft : undefined,
        });
    }

    return {
        send,
        preparing,
        preparationFailed,
        proposalTargets,
        missingBlockReference,
    };
}
