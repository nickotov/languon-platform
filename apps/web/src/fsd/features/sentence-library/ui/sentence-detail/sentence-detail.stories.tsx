import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { fn, expect, within } from 'storybook/test';
import { LibraryApiError } from '../../api/library-api';
import { SentenceDetail } from './sentence-detail';

const meta = {
    title: 'Features/Sentence library/Sentence detail',
    component: SentenceDetail,
    decorators: [
        function Cache(Story) {
            const [client] = useState(() => new QueryClient());

            return (
                <QueryClientProvider client={client}>
                    <Story />
                </QueryClientProvider>
            );
        },
    ],
    args: {
        id: '10000000-0000-4000-8000-000000000001',
        identity: 'story-learner',
        locked: false,
        onClose: fn(),
        onArchiveToggle: fn(),
        api: {
            detail: fn().mockRejectedValue(
                new LibraryApiError(404, 'sentence_not_found'),
            ),
        },
    },
} satisfies Meta<typeof SentenceDetail>;

export default meta;
export const Removed: StoryObj<typeof meta> = {
    play: async ({ canvasElement }) => {
        await expect(
            await within(canvasElement.ownerDocument.body).findByText(
                'This example is no longer available',
            ),
        ).toBeVisible();
    },
};
