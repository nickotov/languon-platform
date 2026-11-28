import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { InterviewMessage } from './interview-message';

const meta = {
    component: InterviewMessage,
    title: 'Pages/Portrait/Interview message',
    args: {
        locale: 'en',
        message: 'When would you like to use your new language?',
    },
} satisfies Meta<typeof InterviewMessage>;

export default meta;

export const Message: StoryObj<typeof meta> = {};
export const Typing: StoryObj<typeof meta> = { args: { typing: true } };
