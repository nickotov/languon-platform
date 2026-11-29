'use client';

import {
    forwardRef,
    useEffect,
    useId,
    useState,
    type ChangeEvent,
    type MouseEvent,
    type ReactNode,
} from 'react';
import {
    KnowledgeNoteContentSchema,
    type KnowledgeWorkingContent,
    type LearningBlock,
    type ExerciseActivityId,
} from '@languon/contracts';
import type { LearningBlockViewProps } from '@/fsd/entities/learning-blocks';
import type { KnowledgeBlockFieldAiContext } from '../../api/block-field-ai-api';
import { useI18n } from '@/fsd/shared/i18n';
import type { KnowledgeBlockCopyContext } from '../../api/block-copy-api';
import type { KnowledgeLibraryContext } from '../../api/library-copy-api';
import { Input, type MenuItem } from '@/fsd/shared/ui';
import {
    KnowledgeEditor,
    type KnowledgeEditorHandle,
} from '../knowledge-editor/knowledge-editor';
import styles from '../styles/knowledge-note-form-common.module.css';
import { WorkspaceTitle } from './ui/workspace-title/workspace-title';
import { NoteMetadata } from './ui/note-metadata/note-metadata';

export type KnowledgeTutorAction =
    'explain' | 'correct' | 'translate' | 'simplify' | 'rephrase' | 'examples';

export type KnowledgeWorkspaceEditorOptions = {
    blockAccents?: boolean | undefined;
    languageDefaults?:
        | { content?: string | undefined; translation?: string | undefined }
        | undefined;
    renderBlockMenu?:
        ((block: LearningBlock, items: MenuItem[]) => ReactNode) | undefined;
    renderAudioPreparation?:
        | ((
              block: Extract<LearningBlock, { type: 'audio' }>,
              onAccept: (
                  block: Extract<LearningBlock, { type: 'audio' }>,
              ) => void,
          ) => ReactNode)
        | undefined;
    fieldAi?: KnowledgeBlockFieldAiContext | undefined;
    blockViewOptions?:
        | ((
              block: LearningBlock,
          ) => Omit<Partial<LearningBlockViewProps>, 'block' | 'labels'>)
        | undefined;
    blockCopy?: KnowledgeBlockCopyContext | undefined;
    library?: KnowledgeLibraryContext | undefined;
    uploadAudio?: ((file: File) => Promise<{ assetId: string }>) | undefined;
    preparationTools?: ReactNode;
    toolbarRootId: string;
    editorId: string;
    proposalRootId: string;
    inlineProposalRootId?: string;
    onGenerateExercise?: ((activityId: ExerciseActivityId) => void) | undefined;
    onMentionBlock?: ((blockId: string) => void) | undefined;
    onAskTutor(passage: string): void;
    onAskOutline(): void;
    onTutorAction?(action: KnowledgeTutorAction, passage: string): void;
    onTitleVisibilityChange?(visible: boolean): void;
    tutorBusy?: boolean;
};

export const KnowledgeNoteForm = forwardRef<
    KnowledgeEditorHandle,
    {
        value: KnowledgeWorkingContent;
        onChange(
            update: (
                current: KnowledgeWorkingContent,
            ) => KnowledgeWorkingContent,
        ): void;
        workspace?: KnowledgeWorkspaceEditorOptions;
        getBlockActions?: ((block: LearningBlock) => MenuItem[]) | undefined;
        disabled?: boolean;
        error?: string | undefined;
        onValidityChange?: ((valid: boolean) => void) | undefined;
    }
>(function KnowledgeNoteForm(
    {
        value,
        onChange,
        disabled = false,
        error,
        onValidityChange,
        workspace,
        getBlockActions,
    },
    ref,
) {
    const { t } = useI18n();
    const id = useId();
    const [editorValid, setEditorValid] = useState(true);
    const valid =
        editorValid && KnowledgeNoteContentSchema.safeParse(value).success;

    useEffect(() => {
        onValidityChange?.(valid);
    }, [onValidityChange, valid]);

    function field<Key extends keyof KnowledgeWorkingContent>(
        key: Key,
        next: KnowledgeWorkingContent[Key],
    ) {
        onChange((current) => ({ ...current, [key]: next }));
    }

    function changeTitle(event: ChangeEvent<HTMLInputElement>) {
        field('title', event.target.value);
    }

    function changeWorkspaceTitle(title: string) {
        field('title', title);
    }

    function changeBody(body: KnowledgeWorkingContent['body']) {
        field('body', body);
    }

    function focusDocument(event: MouseEvent<HTMLElement>) {
        if (workspace && event.target === event.currentTarget) {
            event.currentTarget
                .querySelector<HTMLElement>('[role="textbox"]')
                ?.focus();
        }
    }

    const EditorContainer = workspace ? 'article' : 'div';
    const formClassName = workspace ? styles.workspaceForm : styles.form;
    const explanationClassName = workspace
        ? styles.article
        : styles.explanation;

    return (
        <div className={formClassName}>
            {!workspace && (
                <Input
                    label={t('knowledge.noteTitle')}
                    value={value.title}
                    maxLength={200}
                    required
                    disabled={disabled}
                    onChange={changeTitle}
                />
            )}
            {!workspace && (
                <NoteMetadata
                    value={value}
                    onChange={onChange}
                    workspace={false}
                    disabled={disabled}
                />
            )}
            {workspace && (
                <div
                    id={workspace.proposalRootId}
                    className={styles.proposalRoot}
                />
            )}
            <EditorContainer
                className={explanationClassName}
                id={workspace?.editorId}
                aria-label={workspace ? t('knowledge.document') : undefined}
                onClick={focusDocument}
            >
                <div className={workspace ? styles.readingColumn : undefined}>
                    {workspace && (
                        <WorkspaceTitle
                            value={value.title}
                            disabled={disabled}
                            onChange={changeWorkspaceTitle}
                            onVisibilityChange={
                                workspace.onTitleVisibilityChange
                            }
                        />
                    )}
                    {workspace && (
                        <NoteMetadata
                            value={value}
                            onChange={onChange}
                            workspace
                            disabled={disabled}
                        />
                    )}
                    {!workspace && (
                        <span id={id} className={styles.label}>
                            {t('knowledge.document')}
                        </span>
                    )}
                    <KnowledgeEditor
                        studiedLanguage={value.studiedLanguage}
                        ref={ref}
                        workspace={workspace}
                        getBlockActions={getBlockActions}
                        value={value.body}
                        onChange={changeBody}
                        disabled={disabled}
                        label={t('knowledge.document')}
                        onValidityChange={setEditorValid}
                    />
                    {workspace?.preparationTools}
                </div>
            </EditorContainer>
            {error && (
                <p className={styles.error} role='alert'>
                    {error}
                </p>
            )}
        </div>
    );
});
