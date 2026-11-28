import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PublicUnavailable } from './unavailable';

const meta = {
    title: 'Pages/Texts/Unavailable share',
    component: PublicUnavailable,
} satisfies Meta<typeof PublicUnavailable>;

export default meta;

export const Unavailable: StoryObj<typeof meta> = {};
