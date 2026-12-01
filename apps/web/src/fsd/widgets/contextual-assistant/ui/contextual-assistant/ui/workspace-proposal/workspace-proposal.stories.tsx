import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn } from 'storybook/test';
import { WorkspaceProposal } from './workspace-proposal';

const originalText = 'Le peuple vote.';
const anchor = {
    from: 0,
    to: originalText.length,
    originalText,
    documentHash: 'a'.repeat(64),
};

const meta = {
    title: 'Widgets/Tutor/Document suggestion',
    component: WorkspaceProposal,
    parameters: { locale: 'en' },
    args: {
        content: 'Les citoyens élisent leurs représentants.',
        anchor,
        targetId: 'selection',
        turnId: 'turn',
        onAccept: fn(async () => 'applied' as const),
        workspace: {
            inlineProposalRootId: 'inline-review-story',
            getSnapshot: () => ({
                content: originalText,
                editorTarget: anchor,
            }),
            onAcceptProposal: fn(() => 'applied' as const),
            getProposalPosition: () => ({ top: 24, left: 24, width: 280 }),
            getProposalPreview: () => ({
                original: originalText,
                current: originalText,
                before: '',
                after: '',
                end: originalText,
                changed: false,
            }),
        },
    },
    decorators: [
        (Story) => (
            <div id='inline-review-story'>
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof WorkspaceProposal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Suggestion: Story = {};
export const CompareWording: Story = {
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(
            canvas.getByRole('button', { name: 'Show in text' }),
        );

        await userEvent.click(
            await canvas.findByRole('button', { name: 'Compare' }),
        );

        await expect(
            canvas.getByRole('region', { name: 'Use tutor reply in document' }),
        ).toBeVisible();
    },
};
