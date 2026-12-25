import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { HomePage } from './home-page';
import {
    withStorySession,
    storyApi,
} from '../../../../../../.storybook/session-fixture';

const meta = {
    component: HomePage,
    title: 'Pages/Home',
    args: {},
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof HomePage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const StartLearning: Story = {
    beforeEach: storyApi({
        'GET /learner-portrait': () =>
            Response.json({
                version: 0,
                approvedVersion: 0,
                generation: 0,
                useEnabled: false,
                approved: null,
                draft: null,
            }),
        'GET /learner-portrait/interview/status': () =>
            Response.json({ interview: null, creditsBypass: false }),
    }),
};
export const PortraitUnavailable: Story = {};
