import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { KnowledgeDraftSchema } from '@languon/contracts';
import { fn } from 'storybook/test';
import { KnowledgeDraftCard } from './knowledge-draft-card';

const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
});

client.setQueryData(['dictionary-languages'], { languages: [] });
const date = '2026-01-15T09:00:00.000Z';
const draft = KnowledgeDraftSchema.parse({
    id: '10000000-0000-4000-8000-000000000003',
    conversationId: '10000000-0000-4000-8000-000000000004',
    version: 1,
    targetNoteId: null,
    expectedNoteVersion: null,
    createdAt: date,
    updatedAt: date,
    content: {
        title: 'Buying train tickets',
        summary: 'Useful phrases at the station',
        studiedLanguage: 'es',
        explanationLanguage: 'en',
        categories: [],
        body: {
            schemaVersion: 2,
            document: {
                type: 'doc',
                content: [
                    {
                        type: 'paragraph',
                        content: [
                            {
                                type: 'text',
                                text: 'Quisiera un billete de ida.',
                            },
                        ],
                    },
                ],
            },
        },
    },
});

const meta = {
    title: 'Widgets/Contextual assistant/Knowledge draft',
    component: KnowledgeDraftCard,
    decorators: [
        (Story) => (
            <QueryClientProvider client={client}>
                <Story />
            </QueryClientProvider>
        ),
    ],
    args: {
        draft,
        request: async () => {
            throw new Error('Story data is read-only');
        },
        onChanged: fn(),
        onDirtyChange: fn(),
        onOpen: fn(),
        onBack: fn(),
        discardRevision: 0,
    },
} satisfies Meta<typeof KnowledgeDraftCard>;

export default meta;
export const Summary: StoryObj<typeof meta> = { args: { expanded: false } };
export const Editor: StoryObj<typeof meta> = {};
