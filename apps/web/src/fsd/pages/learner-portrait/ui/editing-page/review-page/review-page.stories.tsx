import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PortraitReviewPage } from './review-page';
import {
    withStorySession,
    storyApi,
} from '../../../../../../../.storybook/session-fixture';

const meta = {
    component: PortraitReviewPage,
    title: 'Pages/Portrait/Review',
    args: {},
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof PortraitReviewPage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const UnavailablePortrait: Story = {};
