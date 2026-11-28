import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { WorkbookExercisesPage } from './workbook-exercises-page';

const meta = {
    component: WorkbookExercisesPage,
    title: 'Pages/Workbook/Exercise catalog',
} satisfies Meta<typeof WorkbookExercisesPage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const VocabularyRecall: Story = {
    args: { locale: 'en', activity: 'V02' },
};
export const Listening: Story = { args: { locale: 'en', activity: 'L01' } };
export const Writing: Story = { args: { locale: 'ru', activity: 'W01' } };
