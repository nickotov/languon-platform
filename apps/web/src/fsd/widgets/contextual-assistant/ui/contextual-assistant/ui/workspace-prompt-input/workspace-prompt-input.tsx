'use client';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { Editor } from '@tiptap/react';
import { EditorContent } from '@tiptap/react';
import {
    getExerciseActivity,
    type ExerciseActivityId,
} from '@languon/contracts';
import {
    useGeneratedBlockReferences,
    type GeneratedBlockReference,
} from '@/fsd/features/knowledge-notes';
import { ExerciseActivityPreview } from '@/fsd/entities/learning-blocks';
import { Button, PopoverAnchor, PopoverContent } from '@/fsd/shared/ui';
import { serializePrompt } from '../../../../lib/prompt-document';
import {
    promptBlockKeys,
    generatedMentionLabel,
} from '../../../../lib/prompt-block-selection';
import { promptCopy } from '../../../../lib/prompt-copy';
import { usePromptSources } from '../../../../hooks/use-prompt-sources';
import { usePromptExerciseRequest } from '../../../../hooks/use-prompt-exercise-request';
import { useRichPromptEditor } from '../../../../hooks/use-rich-prompt-editor';
import { usePromptPickerOverlay } from '../../../../hooks/use-prompt-picker-overlay';
import { PromptPicker } from '../prompt-picker/prompt-picker';
import styles from '../../../styles/contextual-assistant-prompt-common.module.css';

import inputStyles from './workspace-prompt-input.module.css';
import type { WorkspacePromptInputProps } from './types';
export function WorkspacePromptInput(props: WorkspacePromptInputProps) {
    const [limit, setLimit] = useState(false);
    const lastRequest = useRef<string | null>(null);
    const selection = useRef<{ from: number; to: number } | null>(null);
    const copy = promptCopy(props.locale);
    const generated = useGeneratedBlockReferences();
    const editorRef = useRef<Editor | null>(null);
    const overlay = usePromptPickerOverlay({
        editor: editorRef,
        open: props.contextOpen,
        onOpen: props.onContext,
        onClose: props.onClose,
        onPreviewOpenChange: props.onPreviewOpenChange,
    });
    const editor = useRichPromptEditor(
        {
            ...props,
            onContext: overlay.openFromShortcut,
            onDismissContext: overlay.dismiss,
            onNavigateContext: overlay.navigate,
        },
        selection,
        overlay.showPreview,
    );

    editorRef.current = editor;
    function insertActivity(id: ExerciseActivityId, generate = false) {
        if (!editor) {
            return;
        }

        const activity = getExerciseActivity(id);
        const range = selection.current ?? editor.state.selection;
        editor
            .chain()
            .focus()
            .setTextSelection(range)
            .insertContent([
                ...(generate
                    ? [
                          {
                              type: 'text',
                              text: editor.isEmpty
                                  ? copy.generate
                                  : `\n\n${copy.generate}`,
                          },
                      ]
                    : []),
                {
                    type: 'promptMention',
                    attrs: {
                        kind: 'exercise',
                        activityId: id,
                        catalogVersion: 1,
                        label: activity.locales[props.locale].name,
                    },
                },
                { type: 'text', text: ' ' },
            ])
            .run();

        props.onClose();
    }

    function chooseExercise(id: ExerciseActivityId) {
        insertActivity(id);
    }

    function chooseBlock(id: string, source?: GeneratedBlockReference) {
        if (!editor) {
            return;
        }

        const keys = promptBlockKeys(
            serializePrompt(editor.getJSON()).promptMentions,
        );
        const key = source ? source.proposalId + '/' + id : id;
        if (keys.size >= 8 && !keys.has(key)) {
            setLimit(true);

            return;
        }

        const block = source ?? props.blocks.find((item) => item.id === id);
        if (!block) {
            return;
        }

        editor
            .chain()
            .focus()
            .setTextSelection(selection.current ?? editor.state.selection)
            .insertContent([
                {
                    type: 'promptMention',
                    attrs: {
                        kind: source ? 'proposal-block' : 'block',
                        proposalId: source?.proposalId,
                        blockId: id,
                        label: source
                            ? generatedMentionLabel(source)
                            : block.title,
                    },
                },
                { type: 'text', text: ' ' },
            ])
            .run();

        props.onClose();
        setLimit(false);
    }

    function usePreview() {
        if (overlay.preview) {
            insertActivity(overlay.preview);
        }

        overlay.setPreview(null);
    }

    const insertRequestedActivity = useEffectEvent(insertActivity);
    useEffect(() => {
        if (!editor) {
            return;
        }

        const request = props.externalRequest;
        if (request?.exerciseActivityId && request.id !== lastRequest.current) {
            selection.current = {
                from: editor.state.doc.content.size - 1,
                to: editor.state.doc.content.size - 1,
            };

            const activityId = request.exerciseActivityId;
            const frame = requestAnimationFrame(() => {
                lastRequest.current = request.id;
                insertRequestedActivity(activityId, true);
            });

            return () => cancelAnimationFrame(frame);
        }
    }, [editor, props.externalRequest]);

    usePromptSources(editor, props.selectedBlocks, props.blocks);
    usePromptExerciseRequest(
        editor,
        props.exerciseRequest,
        props.locale,
        props.selectedBlocks,
    );

    const footer = <Button onClick={usePreview}>{copy.use}</Button>;

    return (
        <div className={styles.root} ref={overlay.anchor}>
            <PopoverAnchor
                className={styles.anchor}
                virtualRef={overlay.virtualAnchor}
            />
            <PopoverContent
                ref={overlay.panel}
                side='top'
                align='start'
                autoFocus={false}
                returnFocus={false}
                closeOnFocusOut={false}
                dismissOnEscape={false}
                className={styles.overlay}
                aria-label={copy.title}
                hidden={Boolean(overlay.preview)}
            >
                <PromptPicker
                    locale={props.locale}
                    blocks={props.blocks}
                    generated={generated}
                    texts={props.texts}
                    keepSourceFocus={overlay.slash}
                    onResumeTyping={overlay.resume}
                    onExercise={chooseExercise}
                    onBlock={chooseBlock}
                    onPreview={overlay.showPreview}
                    onClose={overlay.close}
                />
            </PopoverContent>

            {limit && <p role='alert'>{copy.limit}</p>}
            <div className={inputStyles.field}>
                {!props.content && !props.mentions.length && (
                    <span aria-hidden className={inputStyles.placeholder}>
                        {props.placeholder}
                    </span>
                )}
                <EditorContent editor={editor} />
            </div>
            {overlay.preview && (
                <ExerciseActivityPreview
                    activityId={overlay.preview}
                    locale={props.locale}
                    open
                    onClose={overlay.closePreview}
                    footer={footer}
                />
            )}
        </div>
    );
}
