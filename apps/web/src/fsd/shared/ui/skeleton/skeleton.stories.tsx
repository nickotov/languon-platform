import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Skeleton, SkeletonCard } from '.';

const meta = { component: Skeleton, title: 'UI/Skeleton' } satisfies Meta<
    typeof Skeleton
>;

export default meta;

export const Default: StoryObj<typeof meta> = { args: { height: 48 } };

export const LoadingLessonCard: StoryObj = {
    render: () => (
        <section aria-busy='true' aria-label='Loading lesson'>
            <SkeletonCard lines={3} />
        </section>
    ),
};
