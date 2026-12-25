import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { ThemeProvider } from '@/fsd/shared/theme';
import {
    storyApi,
    storyId,
    secondId,
    withStorySession,
} from '../../../../../../.storybook/session-fixture';
import { ApplicationChrome } from './application-chrome';

const recentDictionary = {
    id: storyId,
    kind: 'dictionary',
    title: 'French at the station',
    href: '/dictionaries/' + storyId,
    description: 'French → English',
    language: 'fr',
    pinned: true,
    lastOpenedAt: '2026-06-12T12:00:00Z',
};
const resources = () => Response.json({ resources: [recentDictionary] });
const meta = {
    component: ApplicationChrome,
    title: 'Widgets/Navigation/Application shell',
    globals: { locale: 'en' },
    decorators: [
        withStorySession,
        (Story) => (
            <ThemeProvider preference='light'>
                <Story />
            </ThemeProvider>
        ),
    ],
    parameters: {
        nextjs: {
            appDirectory: true,
            navigation: { pathname: '/dictionaries' },
        },
    },
    beforeEach: storyApi({
        'GET /navigation/resources': resources,
        'GET /navigation/recent': resources,
    }),
    args: {
        children: (
            <section>
                <h1>My dictionaries</h1>
                <p>French at the station</p>
            </section>
        ),
    },
} satisfies Meta<typeof ApplicationChrome>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Library: Story = {};
export const ResourceSearch: Story = {
    play: async ({ canvasElement }) => {
        const view = within(canvasElement.ownerDocument.body);
        await userEvent.keyboard('{Control>}k{/Control}');
        const field = await view.findByRole('combobox', { name: 'Search' });
        await userEvent.type(field, 'French');
        await expect(
            await within(
                await view.findByRole('grid', { name: 'Search' }),
            ).findByRole('button', { name: 'French at the station' }),
        ).toBeVisible();
    },
};

export const SimilarTitles: Story = {
    ...ResourceSearch,
    beforeEach: storyApi({
        'GET /navigation/recent': resources,
        'GET /navigation/resources': () =>
            Response.json({
                resources: [
                    {
                        ...recentDictionary,
                        title: 'French at the station — asking for a refund',
                    },
                    {
                        ...recentDictionary,
                        id: secondId,
                        href: '/dictionaries/' + secondId,
                        title: 'French at the station — changing a reservation',
                        pinned: false,
                    },
                ],
            }),
    }),
    play: async ({ canvasElement }) => {
        const view = within(canvasElement.ownerDocument.body);
        await userEvent.keyboard('{Control>}k{/Control}');
        await userEvent.type(
            await view.findByRole('combobox', { name: 'Search' }),
            'French',
        );

        await expect(
            await view.findByRole('button', { name: /changing a reservation/ }),
        ).toBeVisible();
    },
};
export const EmptyLibrary: Story = {
    beforeEach: storyApi({
        'GET /navigation/resources': () =>
            Response.json({ resources: [], total: 0 }),
        'GET /navigation/recent': () => Response.json({ resources: [] }),
    }),
};
