import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { ApiError } from '../../lib/api-error';
import { SentenceErrorNotice } from './sentence-errors';

const meta = {
    title: 'Features/Sentence training/Request errors',
    component: SentenceErrorNotice,
    args: {
        error: new ApiError(0, {
            code: 'service_unavailable',
            message: 'Unavailable',
            correlationId: 'synthetic-timeout',
        }),
        onRetry: fn(),
    },
} satisfies Meta<typeof SentenceErrorNotice>;

export default meta;

export const RecoverUnknownResult: StoryObj<typeof meta> = {
    play: async ({ canvas, args }) => {
        await userEvent.click(
            canvas.getByRole('button', { name: 'Try again' }),
        );

        await expect(args.onRetry).toHaveBeenCalledOnce();
    },
};
export const AccessChanged: StoryObj<typeof meta> = {
    args: {
        error: new ApiError(404, {
            code: 'shared_dictionary_not_found',
            message: 'Unavailable',
            correlationId: 'synthetic-share',
        }),
    },
    play: async ({ canvas }) => {
        await expect(
            canvas.queryByRole('button', { name: 'Try again' }),
        ).toBeNull();
    },
};
