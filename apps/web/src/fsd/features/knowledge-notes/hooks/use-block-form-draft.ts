'use client';
import {
    useId,
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type FormEvent,
} from 'react';
import type { ExerciseLearningBlock, LearningBlock } from '@languon/contracts';
import { useBlockDraftValidation } from './use-block-draft-validation';
import { useBlockDraftChanges } from './use-block-draft-changes';
import { useDraftDismissal } from './use-draft-dismissal';
import {
    blockForm,
    readBlockForm,
    type BlockKind,
    type BlockLanguageDefaults,
} from '../lib/learning-block-form';
import { useBilingualBlockDraft } from './use-bilingual-block-draft';
import { useBlockFieldAi } from './use-block-field-ai';
import type { KnowledgeBlockFieldAiContext } from '../api/block-field-ai-api';
import type { BlockAuthoringLabels } from '../ui/learning-block-authoring/block-labels';

/** Local draft parsing/validation and dirty lifecycle shared by single and grouped block editors. */
export function useBlockFormDraft({
    kind,
    block,
    labels,
    onClose,
    onApply,
    fieldAi,
    languageDefaults,
    initialFormat,
    relatedDirty = false,
}: {
    relatedDirty?: boolean;
    initialFormat?: ExerciseLearningBlock['format'] | undefined;
    kind: BlockKind;
    block?: LearningBlock | undefined;
    labels: BlockAuthoringLabels;
    onClose(): void;
    onApply(block: LearningBlock): boolean;
    fieldAi?: KnowledgeBlockFieldAiContext | undefined;
    languageDefaults?: BlockLanguageDefaults | undefined;
}) {
    const formId = useId();
    const [, refreshMountedForm] = useState(0);
    useEffect(() => {
        refreshMountedForm((value) => value + 1);
    }, []);

    const [format, setFormat] = useState(
        block?.type === 'exercise'
            ? block.format
            : (initialFormat ?? 'free-text'),
    );
    const [preview, setPreview] = useState<LearningBlock | null>(null);
    const [definition, setDefinition] = useState(() =>
        blockForm(kind, block, languageDefaults, initialFormat),
    );
    const [translationKey, setTranslationKey] = useState(0);
    const [title, setTitle] = useState(block?.title ?? labels.view.kinds[kind]);
    const form = useRef<HTMLFormElement>(null);
    const original = useRef(block);
    const changes = useBlockDraftChanges(
        form,
        original,
        kind === 'exercise' || kind === 'audio',
        !block,
    );
    const dirty = changes.dirty || relatedDirty;
    const dismissal = useDraftDismissal(dirty, onClose);
    const blockId = useRef(block?.id ?? crypto.randomUUID());
    const counts = useRef(
        Object.fromEntries(
            definition.groups.map((group) => [group.name, group.rows.length]),
        ),
    );
    const ai = useBlockFieldAi(fieldAi, blockId.current);
    function replaceDefinition(next: typeof definition) {
        setDefinition(next);
        setTranslationKey((value) => value + 1);
        setPreview(null);
    }

    const bilingual = useBilingualBlockDraft({
        kind,
        block,
        form,
        counts,
        definition,
        onDefinition: replaceDefinition,
    });

    function count(name: string, value: number) {
        counts.current[name] = value;
        changes.markChanged();
    }

    function read() {
        if (!form.current) {
            return null;
        }

        const data = new FormData(form.current);

        return readBlockForm(
            kind,
            data,
            counts.current,
            original.current,
            bilingual.read(data),
        );
    }

    const { parse, submit, issuePath, failedSubmissions, error, setError } =
        useBlockDraftValidation(read, onApply);

    function change(event: FormEvent<HTMLFormElement>) {
        if (event.target instanceof HTMLSelectElement && !event.target.name) {
            return;
        }

        changes.markChanged();
        const target = event.target;
        if (target instanceof HTMLInputElement && target.name === 'title') {
            setTitle(target.value || labels.view.kinds[kind]);
        }

        if (target instanceof HTMLSelectElement && target.name === 'format') {
            const next = target.value;
            if (
                next === 'free-text' ||
                next === 'multiple-choice' ||
                next === 'fill-in-the-blank'
            ) {
                setFormat(next);
            }
        }
    }

    function showPreview() {
        setPreview(parse());
    }

    function handlePreparedTranslationChange(
        event: ChangeEvent<HTMLSelectElement>,
    ) {
        bilingual.switchLanguage(event.currentTarget.value);
    }

    function acceptAudio(audio: Extract<LearningBlock, { type: 'audio' }>) {
        if (audio.id !== blockId.current) {
            return;
        }

        original.current = audio;
        const next = blockForm('audio', audio, languageDefaults);
        counts.current = Object.fromEntries(
            next.groups.map((group) => [group.name, group.rows.length]),
        );

        setDefinition(next);
        setTranslationKey((value) => value + 1);
        changes.markChanged();
        setError(false);
    }

    function uploaded(audio: Extract<LearningBlock, { type: 'audio' }>) {
        const current = parse(false);
        const previousAudio =
            original.current?.type === 'audio' ? original.current : undefined;
        const base = current?.type === 'audio' ? current : previousAudio;
        acceptAudio({
            ...audio,
            ...base,
            id: blockId.current,
            assetId: audio.assetId,
        });
    }

    function getAudioDraft(): Extract<LearningBlock, { type: 'audio' }> | null {
        if (kind !== 'audio') {
            return null;
        }

        const current = parse(false);
        if (current?.type === 'audio') {
            return current;
        }

        if (!form.current) {
            return original.current?.type === 'audio'
                ? original.current
                : { id: blockId.current, type: 'audio' };
        }

        return null;
    }

    return {
        formId,
        error,
        setError,
        dirty,
        ...dismissal,
        issuePath,
        failedSubmissions,
        title,
        preview,
        form,
        blockId,
        definition,
        format,
        fields: definition.fields,
        groups: definition.groups,
        preparedTranslations: bilingual.preparedTranslations,
        translationReviewNeeded: bilingual.translationReviewNeeded,
        translationKey,
        ai,
        count,
        parse,
        submit,
        change,
        showPreview,
        handlePreparedTranslationChange,
        uploaded,
        getAudioDraft,
        acceptAudio,
        markChanged: changes.markChanged,
    };
}

export type BlockFormDraft = ReturnType<typeof useBlockFormDraft>;
