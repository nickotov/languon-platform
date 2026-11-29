import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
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
export const OptionalTitle: StoryObj<typeof meta> = {};
