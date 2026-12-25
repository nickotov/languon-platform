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
        (Story, context) => (
            <ThemeProvider
                preference={context.globals.theme === 'dark' ? 'dark' : 'light'}
            >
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

const lessonTitles = [
    'At the station — asking for a refund',
    'At the station — changing a reservation',
    'Ordering at a restaurant',
    'Французский язык — как заказать завтрак',
    'Weekend plans',
];

export const StudyLibrary: Story = {
    parameters: {
        layout: 'fullscreen',
        nextjs: {
            appDirectory: true,
            navigation: { pathname: '/knowledge/' + secondId },
        },
    },
    beforeEach: storyApi({
        'GET /navigation/resources': (url) => {
            if (url.searchParams.get('kind') !== 'knowledge') {
                return Response.json({ resources: [], total: 0 });
            }

            const lessons = lessonTitles.map((title, index) => {
                const id =
                    index === 1 ? secondId : storyId.slice(0, -1) + index;

                return {
                    ...recentDictionary,
                    kind: 'knowledge',
                    description: undefined,
                    language: 'en',
                    href: '/knowledge/' + id,
                    id,
                    title,
                    pinned: index === 0,
                };
            });

            return Response.json({ resources: lessons, total: 12 });
        },
    }),
    args: { children: <h1>{lessonTitles[1]}</h1> },
    play: async ({ canvasElement }) => {
        const view = within(canvasElement.ownerDocument.body);
        if (window.innerWidth < 768) {
            await userEvent.click(
                await view.findByRole('button', {
                    name: /Open navigation|Открыть навигацию/,
                }),
            );
        }

        await expect(
            await view.findByRole('link', { name: /Weekend plans/ }),
        ).toBeVisible();
    },
};
export const RussianLibrary: Story = {
    ...StudyLibrary,
    parameters: { ...StudyLibrary.parameters, locale: 'ru' },
};

export const DarkLibrary: Story = {
    ...StudyLibrary,
    globals: { theme: 'dark', locale: 'en' },
};

export const RussianDisclosureTooltip: Story = {
    ...RussianLibrary,
    play: async (context) => {
        await StudyLibrary.play?.(context);
        if (window.innerWidth < 768) {
            return;
        }

        const view = within(context.canvasElement.ownerDocument.body);
        await userEvent.click(
            view.getByRole('button', { name: 'Скрыть недавние: Словари' }),
        );

        const trigger = view.getByRole('button', {
            name: 'Показать недавние: Словари',
        });

        await userEvent.keyboard('{Escape}');
        await userEvent.unhover(trigger);
        await userEvent.hover(trigger);
        const tooltip = await view.findByRole('tooltip', {
            name: 'Показать недавние: Словари',
        });

        await expect(tooltip).toBeVisible();
        if (typeof tooltip.showPopover === 'function') {
            await expect(tooltip.matches(':popover-open')).toBe(true);
        }
    },
};

export const RussianResourceTooltip: Story = {
    ...RussianLibrary,
    play: async (context) => {
        await StudyLibrary.play?.(context);
        if (window.innerWidth < 1024) {
            return;
        }

        const view = within(context.canvasElement.ownerDocument.body);
        const link = view.getByRole('link', { name: /changing a reservation/ });
        await userEvent.hover(link);
        const tooltip = await view.findByRole('tooltip', {
            name: /changing a reservation/,
        });

        await expect(tooltip).toBeVisible();
        const sidebar = view.getByRole('complementary');
        await expect(tooltip.getBoundingClientRect().left).toBeGreaterThan(
            sidebar.getBoundingClientRect().right,
        );
    },
};
