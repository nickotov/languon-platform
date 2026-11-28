import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { SentencePracticeFooter } from './sentence-practice-footer';

const meta = {
    title: 'Features/Sentence training/Practice footer',
    component: SentencePracticeFooter,
    args: {
        hasExercise: true,
        hasDraft: false,
        referenceShown: false,
        showNext: true,
        completed: false,
        nextLabel: 'Skip',
        nextDisabled: false,
        comparisonDisabled: false,
        referenceDisabled: false,
        checkDisabled: true,
        referenceLoading: false,
        checkLoading: false,
        onNext: fn(),
        onCompare: fn(),
        onRevealReference: fn(),
        onCheck: fn(),
    },
} satisfies Meta<typeof SentencePracticeFooter>;

export default meta;

export const EmptyAnswer: StoryObj<typeof meta> = {};
export const DraftAnswer: StoryObj<typeof meta> = {
    args: { hasDraft: true, checkDisabled: false },
};
export const Checking: StoryObj<typeof meta> = {
    args: {
        hasDraft: true,
        checkLoading: true,
        nextDisabled: true,
        comparisonDisabled: true,
    },
};
export const Completed: StoryObj<typeof meta> = {
    args: { completed: true, nextLabel: 'Finish', referenceShown: true },
};
