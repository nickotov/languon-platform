import { fn, expect } from 'storybook/test';
import {
    exerciseActivityExamples,
    exerciseExampleLabels,
} from '../../examples';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { BilingualBlock } from '../bilingual-block/bilingual-block';
import type { LearningPrivateStudy, LearningBlockLabels } from '../../types';
import { LearningBlockView } from './learning-block-view';

const labels: LearningBlockLabels = {
    kinds: {
        video: 'Video',
        audio: 'Listening',
        vocabulary: 'Vocabulary',
        'bilingual-text': 'Reading',
        grammar: 'Grammar',
        exercise: 'Exercise',
    },
    showAnswer: 'Show answer',
    hideAnswer: 'Hide answer',
    retry: 'Try again',
    answer: 'Your answer',
    checkWithAi: 'Check with AI',
    hint: 'Hint',
    showTranscript: 'Show transcript',
    hideTranscript: 'Hide transcript',
    replay: 'Replay passage',
    original: 'Original',
    bilingual: 'Bilingual',
    translationLanguage: 'Translation language',
    mediaUnavailable: 'Audio is unavailable',
    openVideoSource: 'Open video source',
    rule: 'Rule',
    pattern: 'Formation',
    examples: 'Examples',
    commonMistakes: 'Common mistakes',
    incorrect: 'Incorrect',
    correct: 'Correct',
};
const id = '11111111-1111-4111-8111-111111111111';
const meta = {
    component: LearningBlockView,
    title: 'Learning/Reusable blocks',
    args: { labels },
} satisfies Meta<typeof LearningBlockView>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Grammar: Story = {
    args: {
        block: {
            id,
            type: 'grammar',
            language: 'en',
            title: 'Past simple',
            rule: 'Use the **past simple** for a completed action.\n\n- **Completed time:** yesterday, last week.\n- **Sequence:** one finished action after another.',
            pattern:
                '**Affirmative**\n\n`Subject + past tense verb`\n\n**Negative**\n\n`Subject + did not + base verb`',
            examples: [
                {
                    text: 'I visited Rome last year.',
                    translation: 'Visité Roma el año pasado.',
                },
            ],
            commonMistakes: [
                {
                    incorrect: 'She did went.',
                    correct: 'She did go.',
                    explanation: 'Use the base form after did.',
                },
            ],
        },
    },
};
export const FreeTextExercise: Story = {
    args: {
        block: {
            id,
            type: 'exercise',
            format: 'free-text',
            question: 'Describe something you did yesterday.',
            referenceAnswer: 'I visited a friend.',
            explanation: 'Visited describes a completed action in the past.',
        },
    },
};
export const MissingAudio: Story = {
    args: {
        block: {
            id,
            type: 'audio',
            assetId: id,
            transcript: {
                language: 'en',
                segments: [{ id, text: 'The train leaves at ten.' }],
            },
        },
    },
};

const vocabulary = {
    id,
    type: 'vocabulary' as const,
    language: 'fr',
    translationLanguage: 'ru',
    title: 'Le ménage',
    entries: [
        {
            id: '22222222-2222-4222-8222-222222222222',
            term: 'travail',
            translation: 'работа',
            pronunciation: '[tʁa.vaj]',
            example: 'Je vais au travail.',
            exampleTranslation: 'Я иду на работу.',
        },
        {
            id: '33333333-3333-4333-8333-333333333333',
            term: 'joie',
            translation: 'радость',
            pronunciation: '[ʒwa]',
        },
        {
            id: '44444444-4444-4444-8444-444444444444',
            term: 'ménage',
            translation: 'уборка',
            pronunciation: '[me.naʒ]',
        },
    ],
};

export const VocabularyCompact: Story = {
    args: { block: vocabulary, variant: 'compact', hideHeading: true },
};
export const VocabularyReview: Story = {
    args: {
        block: vocabulary,
        variant: 'review',
        hideHeading: true,
        playback: { onPlay: fn() },
    },
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(
            canvas.getByRole('button', { name: /travail работа/ }),
        );
    },
};
export const VocabularyStudy: Story = {
    args: { block: vocabulary, variant: 'learner' },
    play: async ({ canvas, userEvent }) => {
        const word = canvas.getByRole('button', {
            name: 'Show answer: travail',
        });

        await userEvent.click(word);
        await expect(word).toHaveAttribute('aria-expanded', 'true');
        await expect(word).toHaveAccessibleName('Hide answer: travail');
    },
};
export const VocabularyDocument: Story = {
    args: {
        variant: 'author',
        playback: { onPlay: fn() },
        block: {
            ...vocabulary,
            title: 'Lexique politique',
            entries: [
                ...vocabulary.entries,
                ...[
                    ['Gouvernement', 'Правительство'],
                    ['Élection', 'Выборы'],
                    ['Député européen', 'Депутат Европейского парламента'],
                    ['Circonscription', 'Избирательный округ'],
                    ['Scrutin', 'Голосование'],
                    ['Majorité', 'Большинство'],
                    ['Débat public', 'Общественная дискуссия'],
                    ['Coalition', 'Коалиция'],
                    ['Réforme', 'Реформа'],
                ].map(([term, translation], i) => ({
                    id: `11111111-0000-4000-8000-${String(i).padStart(12, '0')}`,
                    term: term ?? '',
                    translation: translation ?? '',
                })),
            ],
        },
    },
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(
            canvas.getAllByRole('button', { name: labels.showAnswer })[0]!,
        );
    },
};

export const BilingualStudy: Story = {
    args: {
        variant: 'learner',
        block: {
            id,
            type: 'bilingual-text',
            title: 'Le samedi à la maison',
            language: 'fr',
            segments: [
                { id, text: 'Le samedi, toute la famille fait le ménage.' },
            ],
            translations: [
                {
                    language: 'ru',
                    segments: [
                        {
                            sourceSegmentId: id,
                            text: 'В субботу вся семья делает уборку.',
                        },
                    ],
                },
            ],
        },
    },
};
export const VideoPreview: Story = {
    args: {
        block: {
            id,
            type: 'video',
            title: 'Un clip en français',
            source: { kind: 'youtube', videoId: 'abcdefghijk' },
            description:
                'Author-provided context. No automatic video understanding.',
        },
        variant: 'compact',
    },
};
export const UnpreparedAudio: Story = {
    args: {
        block: { id, type: 'audio', title: 'Dialogue à préparer' },
        labels: { ...labels, noRecording: 'No recording prepared yet' },
        variant: 'author',
    },
};

const listeningExamples = exerciseActivityExamples('en').filter(
    (example) => example.recording,
);

export const LibraryListeningSet: Story = {
    args: { block: listeningExamples[0]!.recording!.block },
    render() {
        const recording = listeningExamples[0]!.recording!;

        return (
            <section data-listening-document>
                <LearningBlockView
                    block={recording.block}
                    audioUrl={recording.url}
                    labels={exerciseExampleLabels('en')}
                    variant='author'
                />
                {listeningExamples.map((example) => (
                    <LearningBlockView
                        key={example.block.id}
                        block={example.block}
                        labels={exerciseExampleLabels('en')}
                        audioUrl={recording.url}
                        hintTranscript={example.recording!.excerpt}
                        disclosureOnly
                    />
                ))}
            </section>
        );
    },
};

export const BilingualPreview: Story = {
    args: { ...BilingualStudy.args, variant: 'review' },
};
const interruptedTranslation: LearningPrivateStudy = {
    targets: [{ language: 'en', label: 'English' }],
    overlays: [],
    state: 'failed',
    labels: {
        title: 'Private translation',
        notice: 'Visible only to you.',
        loading: 'Loading your translation…',
        generating: 'Translating…',
        generate: 'Translate',
        retry: 'Try translation again',
        cancel: 'Cancel translation',
        error: 'Your translation was interrupted.',
        unavailable: 'Translation is unavailable.',
        remove: 'Remove translation',
    },
    onSelectLanguage: fn(),
    onGenerate: fn(),
    onRetry: fn(),
    onCancel: fn(),
};

export const PersonalTranslationInterrupted: Story = {
    args: {
        variant: 'learner',
        block: {
            id,
            type: 'bilingual-text',
            title: 'À la gare',
            language: 'fr',
            segments: [{ id, text: 'Le train part à midi.' }],
            translations: [],
        },
        playback: { onPlay: fn() },
    },
    render(args) {
        if (args.block.type !== 'bilingual-text') {
            return <LearningBlockView {...args} />;
        }

        const content = (
            <BilingualBlock
                {...args}
                variant='learner'
                block={args.block}
                privateStudy={interruptedTranslation}
            />
        );

        return <LearningBlockView {...args} content={content} />;
    },
};
export const TranscriptReview: Story = {
    args: { ...MissingAudio.args, variant: 'review' },
};
