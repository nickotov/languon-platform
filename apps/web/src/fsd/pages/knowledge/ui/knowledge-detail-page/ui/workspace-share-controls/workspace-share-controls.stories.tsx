import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState, type ComponentProps } from 'react';
import { fn, within, expect } from 'storybook/test';
import { WorkspaceShareControls } from './workspace-share-controls';
import {
    storyApi,
    storyId,
    withStorySession,
} from '../../../../../../../../.storybook/session-fixture';
const sharePath = `/knowledge/${storyId}/share`;
const sharedLink = () =>
    Response.json({ locator: 'station-lesson', key: 'demo-key' });

function EditableSharing(args: ComponentProps<typeof WorkspaceShareControls>) {
    const [enabled, setEnabled] = useState(args.enabled);
    function update(enabled: boolean) {
        setEnabled(enabled);
        args.onChange(enabled);
    }

    return (
        <WorkspaceShareControls {...args} enabled={enabled} onChange={update} />
    );
}

const meta = {
    title: 'Pages/Knowledge/Workspace sharing',
    component: WorkspaceShareControls,
    globals: { locale: 'en' },
    args: {
        noteId: storyId,
        enabled: true,
        dirty: true,
        open: true,
        onChange: fn(),
        onOpenChange: fn(),
        anchor: <button type='button'>Share lesson</button>,
    },
    render: (args) => <EditableSharing {...args} />,
    decorators: [withStorySession],
    beforeEach: storyApi({
        [`GET ${sharePath}`]: sharedLink,
        [`POST ${sharePath}`]: sharedLink,
        [`DELETE ${sharePath}`]: () => Response.json({ disabled: true }),
    }),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof WorkspaceShareControls>;

export default meta;
type Story = StoryObj<typeof meta>;
export const KeepSharedLink: Story = {
    play: async ({ canvasElement, userEvent }) => {
        const page = within(canvasElement.ownerDocument.body);
        await expect(
            await page.findByText(/station-lesson#demo-key/),
        ).toBeVisible();

        await userEvent.click(
            page.getByRole('button', { name: 'Disable sharing' }),
        );

        await userEvent.click(
            await page.findByRole('button', { name: 'Keep sharing' }),
        );

        await expect(
            page.getByRole('button', { name: 'Disable sharing' }),
        ).toBeVisible();
    },
};
export const PrivateNote: Story = {
    args: { enabled: false, dirty: false },
    play: async ({ canvasElement, userEvent, args }) => {
        const page = within(canvasElement.ownerDocument.body);
        await userEvent.click(
            await page.findByRole('button', { name: 'Enable sharing' }),
        );

        await expect(
            await page.findByRole('button', { name: 'Disable sharing' }),
        ).toBeVisible();

        await expect(args.onChange).toHaveBeenCalledWith(true);
    },
};
