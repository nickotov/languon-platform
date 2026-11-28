import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { ThemeProvider } from '@/fsd/shared/theme';
import {
    storyApi,
    storyId,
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
