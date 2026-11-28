import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { WorkbookGuidePage } from './guide-page';

const meta = {
    component: WorkbookGuidePage,
    title: 'Pages/Workbook/Guide',
} satisfies Meta<typeof WorkbookGuidePage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const English: Story = { args: { locale: 'en' } };
export const Spanish: Story = { args: { locale: 'es' } };
