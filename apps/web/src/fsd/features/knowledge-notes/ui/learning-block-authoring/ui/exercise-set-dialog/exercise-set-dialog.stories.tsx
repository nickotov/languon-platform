import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, waitFor } from 'storybook/test';
import type { ExerciseLearningBlock, LearningBlock } from '@languon/contracts';
import { exerciseActivityExamples } from '@/fsd/entities/learning-blocks';
import { localizedBlockLabels } from '../../block-locales';
import { ExerciseSetDialog } from './exercise-set-dialog';

const meta = {
    component: ExerciseSetDialog,
    title: 'Knowledge/Exercise set editor',
    args: {
        exercises: [],
        labels: localizedBlockLabels('en'),
        sources: [],
        onClose: fn(),
        onApply: fn(() => true),
    },
} satisfies Meta<typeof ExerciseSetDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OptionalTitle: Story = {};

const uuid = (n: number) =>
    `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const source = {
    id: uuid(1),
    type: 'bilingual-text',
    title: 'La démocratie française aujourd’hui',
    language: 'fr',
    translations: [],
    segments: [
        'La démocratie française repose sur des élections libres, des institutions représentatives et la participation des citoyens.',
        'Mais elle fait face à une confiance fragile envers les responsables politiques et à un sentiment de distance entre les citoyens et les institutions.',
        'La participation électorale varie, et les résultats peuvent révéler une société divisée sur des questions comme le pouvoir d’achat, l’immigration ou la transition écologique.',
        'Les réseaux sociaux accélèrent la circulation des opinions, mais aussi des informations trompeuses, ce qui peut compliquer le débat public. Pour y répondre, des associations organisent des rencontres où les citoyens peuvent confronter leurs points de vue et vérifier ensemble les sources.',
    ].map((text, index) => ({ id: uuid(10 + index), text })),
} satisfies Extract<LearningBlock, { type: 'bilingual-text' }>;

const group = { id: uuid(2), title: 'Comprendre le texte' };
const frenchQuestions: ExerciseLearningBlock[] = [
    {
        id: uuid(3),
        group,
        type: 'exercise',
        format: 'multiple-choice',
        question: 'Quelle idée résume le mieux l’ensemble du texte ?',
        referenceAnswer:
            'La démocratie française dépend de plusieurs formes de participation.',
        explanation:
            'Chaque exemple montre comment les citoyens et les institutions contribuent au débat public.',
        choices: [
            {
                id: uuid(20),
                text: 'Les réseaux sociaux sont le seul espace de débat.',
            },
            {
                id: uuid(21),
                text: 'La démocratie française dépend de plusieurs formes de participation.',
            },
            {
                id: uuid(22),
                text: 'La participation citoyenne se limite aux élections.',
            },
        ],
        correctChoiceId: uuid(21),
        source: {
            blockId: source.id,
            segmentIds: source.segments.map((part) => part.id),
        },
    },
    {
        id: uuid(4),
        group,
        type: 'exercise',
        format: 'free-text',
        question:
            'Selon le texte, que peuvent faire les citoyens pour rendre le débat public plus utile ?',
        referenceAnswer:
            'Ils peuvent confronter leurs points de vue et vérifier les sources.',
        explanation: 'Ces actions sont mentionnées dans le dernier paragraphe.',
    },
];

export const FrenchReading: Story = {
    args: {
        exercises: frenchQuestions,
        sources: [source],
        labels: localizedBlockLabels('ru'),
    },
};

const named = exerciseActivityExamples('ru').find(
    ({ activity }) => activity.id === 'R01',
)!;

export const NamedActivity: Story = {
    args: {
        exercises: [named.block],
        sources: named.sources,
        labels: localizedBlockLabels('ru'),
    },
};

export const RecoverIncompleteQuestion: Story = {
    args: { exercises: frenchQuestions, sources: [source] },
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(
            canvas.getByRole('button', { name: 'Add question' }),
        );

        const prompt = canvas.getByRole('textbox', {
            name: 'Question',
        });

        await expect(prompt).toHaveFocus();
        await userEvent.type(prompt, 'Pourquoi participer au débat public ?');
        await userEvent.click(
            canvas.getByRole('button', { name: /^Question 1 / }),
        );

        await userEvent.click(
            canvas.getByRole('button', { name: 'Apply to sheet' }),
        );

        await waitFor(() =>
            expect(
                canvas.getByRole('button', { name: /^Question 3 / }),
            ).toHaveAttribute('aria-expanded', 'true'),
        );

        await expect(
            canvas.getByRole('textbox', { name: 'Question' }),
        ).toHaveValue('Pourquoi participer au débat public ?');

        await expect(
            canvas.getByRole('textbox', { name: 'Reference answer' }),
        ).toHaveFocus();
    },
};
