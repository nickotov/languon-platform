import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { type KeyboardEvent, useRef, useState } from 'react';
import { expect, within } from 'storybook/test';
import storyStyles from './popover.stories.module.css';
import {
    Popover,
    PopoverAnchor,
    PopoverClose,
    PopoverHeader,
    PopoverSeparator,
    PopoverItem,
    PopoverContent,
    PopoverTrigger,
} from './popover';

const meta = { component: Popover, title: 'UI/Popover' } satisfies Meta<
    typeof Popover
>;

export default meta;

export const Default: StoryObj<typeof meta> = {
    args: {
        children: (
            <>
                <PopoverTrigger aria-label='Open practice information'>
                    Practice info
                </PopoverTrigger>
                <PopoverContent
                    aria-label='Open practice information'
                    align='end'
                >
                    <p>Choose a calm pace now; you can change it later.</p>
                    <button type='button'>Use calm pace</button>
                </PopoverContent>
            </>
        ),
    },
};

export const ViewportCollision: StoryObj<typeof meta> = {
    args: {
        children: (
            <>
                <PopoverTrigger aria-label='Open edge-aware information'>
                    Open at the edge
                </PopoverTrigger>
                <PopoverContent
                    aria-label='Open edge-aware information'
                    side='bottom'
                    align='end'
                >
                    <p>
                        This panel flips and shifts instead of leaving the
                        viewport.
                    </p>
                    <button type='button'>Keep this visible</button>
                </PopoverContent>
            </>
        ),
    },
    decorators: [
        (Story) => (
            <div className={storyStyles.viewport}>
                <Story />
            </div>
        ),
    ],
    globals: { viewport: { value: 'phone', isRotated: false } },
};

function ModalContainerExample() {
    const dialogRef = useRef<HTMLDialogElement | null>(null);
    const [open, setOpen] = useState(false);

    function openDialog() {
        dialogRef.current?.showModal();
    }

    function closeDialog() {
        setOpen(false);
        dialogRef.current?.close();
    }

    function resetPopover() {
        setOpen(false);
    }

    return (
        <>
            <button onClick={openDialog} type='button'>
                Open modal example
            </button>
            <dialog
                aria-label='Modal popover example'
                onClose={resetPopover}
                ref={dialogRef}
            >
                <button onClick={closeDialog} type='button'>
                    Close modal
                </button>
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger>Open preferences</PopoverTrigger>
                    <PopoverContent aria-label='Preferences'>
                        <label>
                            Appearance
                            <select defaultValue='system'>
                                <option value='system'>System</option>
                                <option value='light'>Light</option>
                                <option value='dark'>Dark</option>
                            </select>
                        </label>
                    </PopoverContent>
                </Popover>
            </dialog>
        </>
    );
}

export const InsideModal: StoryObj<typeof meta> = {
    args: { children: null },
    render: () => <ModalContainerExample />,
};

export const OversizedContent: StoryObj<typeof meta> = {
    args: {
        children: (
            <>
                <PopoverTrigger aria-label='Open scrollable preferences'>
                    Scrollable preferences
                </PopoverTrigger>
                <PopoverContent
                    aria-label='Open scrollable preferences'
                    align='end'
                >
                    {Array.from({ length: 30 }, (_, index) => (
                        <p key={index}>
                            Preference {index + 1}: keep this content reachable.
                        </p>
                    ))}
                    <button type='button'>Final action</button>
                </PopoverContent>
            </>
        ),
    },
    globals: { viewport: { value: 'phone', isRotated: false } },
};

export const NestedPanel: StoryObj<typeof meta> = {
    args: {
        children: (
            <>
                <PopoverTrigger>Open library flyout</PopoverTrigger>
                <PopoverContent aria-label='Library flyout' side='right'>
                    <p>Escape dismisses one layer at a time.</p>
                    <Popover>
                        <PopoverTrigger>Resource actions</PopoverTrigger>
                        <PopoverContent aria-label='Resource actions'>
                            <button type='button'>Pin resource</button>
                        </PopoverContent>
                    </Popover>
                </PopoverContent>
            </>
        ),
    },
};

function PracticePaces() {
    const [pace, setPace] = useState('calm');
    const calm = useRef<HTMLButtonElement>(null);
    const focused = useRef<HTMLButtonElement>(null);
    function chooseCalm() {
        setPace('calm');
    }

    function chooseFocused() {
        setPace('focused');
    }

    function move(event: KeyboardEvent<HTMLDivElement>) {
        let next: HTMLButtonElement | null;
        if (event.key === 'Home') {
            next = calm.current;
        } else if (event.key === 'End') {
            next = focused.current;
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            next =
                event.target === calm.current ? focused.current : calm.current;
        } else {
            return;
        }

        event.preventDefault();
        next?.focus();
    }

    return (
        <>
            <PopoverAnchor>
                <span>Practice pace</span>
            </PopoverAnchor>
            <PopoverTrigger>Change pace</PopoverTrigger>
            <PopoverContent aria-label='Choose practice pace'>
                <PopoverHeader>Suggested pace</PopoverHeader>
                <div role='menu' aria-label='Suggested pace' onKeyDown={move}>
                    <PopoverItem
                        ref={calm}
                        selected={pace === 'calm'}
                        tabIndex={pace === 'calm' ? 0 : -1}
                        onClick={chooseCalm}
                    >
                        Calm · 5 cards
                    </PopoverItem>
                    <PopoverItem
                        ref={focused}
                        selected={pace === 'focused'}
                        tabIndex={pace === 'focused' ? 0 : -1}
                        onClick={chooseFocused}
                    >
                        Focused · 12 cards
                    </PopoverItem>
                </div>
                <PopoverSeparator />
                <PopoverClose>Done</PopoverClose>
            </PopoverContent>
        </>
    );
}

export const PracticePacePicker: StoryObj<typeof meta> = {
    args: { children: <PracticePaces /> },
    play: async ({ canvas, canvasElement, userEvent }) => {
        await userEvent.click(
            canvas.getByRole('button', { name: 'Change pace' }),
        );

        const menu = await within(canvasElement.ownerDocument.body).findByRole(
            'menu',
            { name: 'Suggested pace' },
        );

        await userEvent.click(
            within(menu).getByRole('menuitemradio', { name: /calm/i }),
        );

        await userEvent.keyboard('{ArrowDown}{Enter}');
        await expect(
            within(menu).getByRole('menuitemradio', { name: /focused/i }),
        ).toHaveAttribute('aria-checked', 'true');
    },
};
