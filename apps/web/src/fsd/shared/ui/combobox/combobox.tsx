'use client';

import {
    type ChangeEvent,
    type InputHTMLAttributes,
    type KeyboardEvent,
    useId,
    useState,
} from 'react';

import styles from './combobox.module.css';
import { Popover, PopoverAnchor, PopoverContent } from '../popover/popover';

export type ComboboxOption = { label: string; value: string };

export function Combobox({
    defaultValue = '',
    emptyMessage = 'No options found',
    loading = false,
    loadingMessage = 'Loading options',
    onValueChange,
    options,
    value,
    ...props
}: Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'defaultValue' | 'list' | 'onChange' | 'role' | 'value'
> & {
    defaultValue?: string;
    emptyMessage?: string;
    loading?: boolean;
    loadingMessage?: string;
    onValueChange?(value: string): void;
    options: ComboboxOption[];
    value?: string;
}) {
    const listId = useId();

    const [internalValue, setInternalValue] = useState(defaultValue);

    const [open, setOpen] = useState(false);

    const [activeIndex, setActiveIndex] = useState(0);

    const query = value ?? internalValue;

    const matches = options.filter((option) =>
        `${option.label} ${option.value}`
            .toLocaleLowerCase()
            .includes(query.toLocaleLowerCase()),
    );

    const activeOption = matches[activeIndex];

    function update(next: string) {
        if (value === undefined) {
            setInternalValue(next);
        }

        onValueChange?.(next);
    }

    function change(event: ChangeEvent<HTMLInputElement>) {
        update(event.currentTarget.value);

        setActiveIndex(0);

        setOpen(true);
    }

    function select(option: ComboboxOption) {
        update(option.value);

        setOpen(false);
    }

    function keyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'Escape') {
            setOpen(false);

            return;
        }

        if (event.key === 'Enter' && open && activeOption) {
            event.preventDefault();

            select(activeOption);

            return;
        }

        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
            return;
        }

        event.preventDefault();

        setOpen(true);

        if (matches.length === 0) {
            return;
        }

        setActiveIndex((current) => {
            if (event.key === 'ArrowDown') {
                return (current + 1) % matches.length;
            }

            if (event.key === 'ArrowUp') {
                return (current - 1 + matches.length) % matches.length;
            }

            if (event.key === 'Home') {
                return 0;
            }

            return matches.length - 1;
        });
    }

    function resolveComboboxContent() {
        if (loading) {
            return (
                <div
                    aria-disabled='true'
                    className={styles.message}
                    id={`${listId}-loading`}
                    role='option'
                >
                    {loadingMessage}
                </div>
            );
        }

        if (matches.length === 0) {
            return (
                <div
                    aria-disabled='true'
                    className={styles.message}
                    role='option'
                >
                    {emptyMessage}
                </div>
            );
        }

        return matches.map((option, index) => {
            function chooseOption(event: React.MouseEvent<HTMLDivElement>) {
                event.preventDefault();

                select(option);
            }

            function highlightOption() {
                setActiveIndex(index);
            }

            return (
                <div
                    aria-selected={index === activeIndex}
                    className={styles.option}
                    id={`${listId}-option-${index}`}
                    key={option.value}
                    onMouseDown={chooseOption}
                    onMouseEnter={highlightOption}
                    role='option'
                >
                    {option.label}
                </div>
            );
        });
    }

    const resolvedComboboxContent = resolveComboboxContent();

    function closeOptions() {
        setOpen(false);
    }

    function openOptions() {
        setOpen(true);
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <div className={styles.root}>
                <PopoverAnchor asChild>
                    <input
                        {...props}
                        aria-activedescendant={
                            open && !loading && activeOption
                                ? `${listId}-option-${activeIndex}`
                                : undefined
                        }
                        aria-autocomplete='list'
                        aria-busy={loading || undefined}
                        aria-controls={listId}
                        aria-expanded={open}
                        className={styles.input}
                        onBlur={closeOptions}
                        onChange={change}
                        onFocus={openOptions}
                        onKeyDown={keyDown}
                        role='combobox'
                        value={query}
                    />
                </PopoverAnchor>
                {open ? (
                    <PopoverContent
                        autoFocus={false}
                        returnFocus={false}
                        side='bottom'
                        align='start'
                        sideOffset={4}
                        className={styles.listbox}
                        id={listId}
                        role='listbox'
                    >
                        {resolvedComboboxContent}
                    </PopoverContent>
                ) : null}
            </div>
        </Popover>
    );
}
