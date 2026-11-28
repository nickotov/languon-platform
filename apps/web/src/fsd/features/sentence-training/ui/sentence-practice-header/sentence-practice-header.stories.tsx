import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { SentencePracticeHeader } from './sentence-practice-header';

const meta = {
    component: SentencePracticeHeader,
    title: 'Features/Sentence training/Practice header',
    args: {
        title: 'Travel vocabulary',
        subtitle: 'Translate the sentence',
        innerView: false,
        fullscreen: false,
        onBack: fn(),
        onTogglePresentation: fn(),
        onClose: fn(),
        onOpenPreferences: fn(),
        onOpenHistory: fn(),
    },
} satisfies Meta<typeof SentencePracticeHeader>;

export default meta;

export const Practice: StoryObj<typeof meta> = {};
export const History: StoryObj<typeof meta> = { args: { innerView: true } };
