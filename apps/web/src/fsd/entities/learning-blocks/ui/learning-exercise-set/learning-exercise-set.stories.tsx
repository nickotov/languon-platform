import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
    exerciseActivityExamples,
    exerciseExampleLabels,
} from '../../examples';
import { LearningExerciseSet } from './learning-exercise-set';

const entries = exerciseActivityExamples('en')
    .slice(0, 3)
    .map(({ block }) => ({ block }));

const meta = {
    title: 'Learning/Exercise set',
    component: LearningExerciseSet,
    args: { entries, labels: exerciseExampleLabels('en') },
} satisfies Meta<typeof LearningExerciseSet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Learner: Story = {};
export const CompactPreview: Story = { args: { variant: 'compact' } };

export const FrenchReading: Story = {
    args: {
        title: 'Exercices',
        labels: {
            ...exerciseExampleLabels('fr'),
            expandAll: 'Tout développer',
            collapseAll: 'Tout réduire',
        },
        entries: [
            {
                block: {
                    id: '11111111-1111-4111-8111-111111111111',
                    type: 'exercise',
                    format: 'multiple-choice',
                    question:
                        'Quelle idée résume le mieux l’ensemble du texte ?',
                    choices: [
                        {
                            id: '31111111-1111-4111-8111-111111111111',
                            text: 'Les réseaux sociaux rendent le débat public plus difficile en diffusant des informations trompeuses.',
                        },
                        {
                            id: '31111111-1111-4111-8111-222222222222',
                            text: 'La démocratie française repose sur plusieurs acteurs et formes de participation.',
                        },
                        {
                            id: '31111111-1111-4111-8111-333333333333',
                            text: 'La démocratie française fonctionne sans conflits grâce au dialogue entre les acteurs.',
                        },
                    ],
                    explanation:
                        'Le texte décrit plusieurs formes de participation.',
                    correctChoiceId: '31111111-1111-4111-8111-222222222222',
                    referenceAnswer:
                        'La démocratie repose sur plusieurs formes de participation.',
                    hint: 'Pensez à ce qui relie les exemples du texte.',
                },
            },
            {
                block: {
                    id: '21111111-1111-4111-8111-111111111111',
                    type: 'exercise',
                    format: 'fill-in-the-blank',
                    parts: [
                        { kind: 'text', text: 'Ils peuvent participer au' },
                        {
                            kind: 'gap',
                            id: '41111111-1111-4111-8111-111111111111',
                            acceptedAnswers: ['débat public'],
                        },
                    ],
                    explanation:
                        'Participer au débat est une forme d’action citoyenne.',
                    question:
                        'Selon le texte, que peuvent faire les citoyens en réponse aux difficultés de la démocratie ?',
                    referenceAnswer: 'Ils peuvent participer au débat public.',
                },
            },
        ],
    },
};
