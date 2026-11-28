import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PortraitIntroPage } from './intro-page';
import {
    withStorySession,
    storyApi,
} from '../../../../../../.storybook/session-fixture';

const meta = {
    component: PortraitIntroPage,
    title: 'Pages/Portrait/Introduction',
    args: {},
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof PortraitIntroPage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Introduction: Story = {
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
