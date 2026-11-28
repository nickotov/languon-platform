import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    CardFooter,
} from '.';
import { ButtonLink } from '../button';

const meta = { component: Card, title: 'UI/Card' } satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        children: (
            <>
                <h2>Learning goal</h2>
                <p>Practice practical conversation every day.</p>
            </>
        ),
    },
};

export const SavedLesson: Story = {
    args: {
        children: (
            <>
                <CardHeader>
                    <CardTitle>At the train station</CardTitle>
                    <CardDescription>
                        French vocabulary · 12 cards
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    Practice asking about departure times and finding your
                    platform.
                </CardContent>
                <CardFooter>
                    <ButtonLink href='/knowledge'>Open my library</ButtonLink>
                </CardFooter>
            </>
        ),
    },
};
