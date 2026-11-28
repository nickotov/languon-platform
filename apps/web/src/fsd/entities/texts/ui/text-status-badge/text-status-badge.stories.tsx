import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TextStatusBadge } from './text-status-badge';

const meta = {
    title: 'Entities/Texts/Status badge',
    component: TextStatusBadge,
    args: { status: 'draft' },
} satisfies Meta<typeof TextStatusBadge>;

export default meta;

export const Draft: StoryObj<typeof meta> = {};
export const Translated: StoryObj<typeof meta> = {
    args: { status: 'translated' },
};
export const Edited: StoryObj<typeof meta> = { args: { status: 'edited' } };
export const Archived: StoryObj<typeof meta> = {
    args: { lifecycle: 'archived' },
};
