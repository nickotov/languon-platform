import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { RouteRecovery } from './route-recovery';

const meta = {
    title: 'Pages/Route recovery',
    component: RouteRecovery,
    args: { locale: 'en', retry: fn() },
} satisfies Meta<typeof RouteRecovery>;

export default meta;

export const English: StoryObj<typeof meta> = {};
export const Russian: StoryObj<typeof meta> = { args: { locale: 'ru' } };
