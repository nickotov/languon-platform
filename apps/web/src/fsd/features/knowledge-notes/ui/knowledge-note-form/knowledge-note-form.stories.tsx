import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { useState, type ComponentProps } from 'react';
import {
    KnowledgeBodySchema,
    type KnowledgeWorkingContent,
} from '@languon/contracts';
import {
    withStorySession,
    storyApi,
} from '../../../../../../.storybook/session-fixture';
import { KnowledgeNoteForm } from './knowledge-note-form';

const note: KnowledgeWorkingContent = {
    title: 'Buying a train ticket',
    summary: 'Useful phrases at the ticket office',
    categories: [],
    studiedLanguage: 'fr',
    explanationLanguage: 'en',
    body: KnowledgeBodySchema.parse({
        schemaVersion: 2,
        document: {
            type: 'doc',
            content: [
                {
                    type: 'paragraph',
                    content: [
                        {
                            type: 'text',
                            text: 'Je voudrais un billet pour Lyon, s’il vous plaît.',
                        },
                    ],
                },
            ],
        },
    }),
};

function EditableNote({
    value: initial,
    onChange,
    ...rest
}: ComponentProps<typeof KnowledgeNoteForm>) {
    const [value, setValue] = useState(initial);
    function change(
        update: (current: KnowledgeWorkingContent) => KnowledgeWorkingContent,
    ) {
        setValue(update);
        onChange(update);
    }

    return (
        <>
            <div id='story-note-toolbar' />
            <KnowledgeNoteForm {...rest} value={value} onChange={change} />
        </>
    );
}

const meta = {
    component: KnowledgeNoteForm,
    title: 'Features/Knowledge notes/Document editor',
    globals: { locale: 'en' },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
    render: (args) => <EditableNote {...args} />,
    args: {
        value: note,
        onChange: fn(),
        workspace: {
            toolbarRootId: 'story-note-toolbar',
            editorId: 'story-note-editor',
            proposalRootId: 'story-note-proposals',
            onAskTutor: fn(),
            onAskOutline: fn(),
        },
    },
} satisfies Meta<typeof KnowledgeNoteForm>;

export default meta;
type Story = StoryObj<typeof meta>;
export const TravelNotes: Story = {};
export const FrenchPractice: Story = {
    args: {
        value: {
            ...note,
            body: KnowledgeBodySchema.parse({
                ...note.body,
                document: {
                    type: 'doc',
                    content: [
                        ...(note.body.document.content ?? []),
                        ...[
                            {
                                id: '11111111-1111-4111-8111-111111111111',
                                format: 'multiple-choice',
                                question: 'Où souhaite aller le voyageur ?',
                                choices: [
                                    {
                                        id: '22222222-2222-4222-8222-222222222222',
                                        text: 'À Lyon.',
                                    },
                                    {
                                        id: '33333333-3333-4333-8333-333333333333',
                                        text: 'À Paris.',
                                    },
                                ],
                                correctChoiceId:
                                    '22222222-2222-4222-8222-222222222222',
                                hint: 'Repérez le nom de la ville après « pour ».',
                                referenceAnswer: 'À Lyon.',
                                explanation:
                                    'Le voyageur demande un billet pour Lyon.',
                            },
                            {
                                id: '44444444-4444-4444-8444-444444444444',
                                format: 'free-text',
                                question:
                                    'Comment demanderiez-vous un billet pour votre destination ?',
                                referenceAnswer:
                                    'Je voudrais un billet pour Lille, s’il vous plaît.',
                                explanation:
                                    'Utilisez « pour » devant la destination.',
                            },
                        ].map((question) => ({
                            type: 'learningBlock',
                            attrs: {
                                block: {
                                    ...question,
                                    type: 'exercise',
                                    group: {
                                        id: '55555555-5555-4555-8555-555555555555',
                                    },
                                },
                            },
                        })),
                    ],
                },
            }),
        },
    },
};
export const ExerciseInteraction: Story = {
    ...FrenchPractice,
    play: async ({ canvasElement }) => {
        const view = within(canvasElement);
        const toggle = await view.findByRole('button', {
            name: /Où souhaite aller/,
        });
        const panel = canvasElement.ownerDocument.getElementById(
            toggle.getAttribute('aria-controls')!,
        )!;
        const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
        const transitions: string[] = [];
        const results: string[] = [];
        panel.addEventListener('transitionend', (event) =>
            transitions.push(event.propertyName),
        );

        panel.addEventListener('animationstart', (event) =>
            results.push(event.animationName),
        );

        await userEvent.click(toggle);
        if (motion) {
            await waitFor(() =>
                expect(transitions).toContain('grid-template-rows'),
            );
        }

        const choice = view.getByRole('radio', { name: 'À Lyon.' });
        const row = choice.closest('label')!;
        const idleColor = getComputedStyle(row).backgroundColor;
        await userEvent.click(choice);
        await expect(choice).toBeChecked();
        await expect(getComputedStyle(row).backgroundColor).not.toBe(idleColor);
        await userEvent.click(view.getByRole('button', { name: 'Vérifier' }));

        await expect(
            await within(panel).findByRole('status'),
        ).toHaveTextContent('Le voyageur demande un billet pour Lyon.');

        if (motion) {
            await waitFor(() => expect(results.length).toBeGreaterThan(0));
        }
    },
};
export const DocumentProperties: Story = {
    play: async ({ canvasElement }) => {
        const view = within(canvasElement.ownerDocument.body);
        await userEvent.click(
            await view.findByRole('button', {
                name: note.summary,
            }),
        );

        await expect(
            await view.findByRole('textbox', { name: 'Summary' }),
        ).toHaveValue(note.summary);
    },
};
