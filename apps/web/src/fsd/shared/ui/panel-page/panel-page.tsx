'use client';

import { ArrowLeft } from 'lucide-react';
import {
    useLayoutEffect,
    useRef,
    type KeyboardEvent,
    type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { usePanelOutlet } from '../panel-page-host/panel-page-host';
import { IconButton } from '../icon-button/icon-button';
import styles from './panel-page.module.css';

export function PanelPage({
    title,
    backLabel,
    regionLabel = title,
    onBack,
    children,
    footer,
}: {
    title: string;
    backLabel: string;
    regionLabel?: string;
    onBack(): void;
    children: ReactNode;
    footer?: ReactNode;
}) {
    const outlet = usePanelOutlet();
    const heading = useRef<HTMLHeadingElement>(null);
    useLayoutEffect(() => {
        heading.current?.focus({ preventScroll: true });
    }, [outlet]);

    function back() {
        onBack();
        outlet?.restoreOpener();
    }

    function handleKey(event: KeyboardEvent<HTMLElement>) {
        if (event.key === 'Escape' && !event.defaultPrevented) {
            event.preventDefault();
            event.stopPropagation();
            back();
        }
    }

    const page = (
        <section
            data-panel-overlay-root
            className={styles.page}
            aria-label={regionLabel}
            onKeyDown={handleKey}
        >
            <header className={styles.header}>
                <IconButton
                    variant='ghost'
                    size='compact'
                    onClick={back}
                    label={backLabel}
                    tooltipPlacement='bottom'
                >
                    <ArrowLeft size={17} aria-hidden />
                </IconButton>
                <h2 ref={heading} tabIndex={-1}>
                    {title}
                </h2>
            </header>
            <div className={styles.body}>{children}</div>
            {footer && <footer className={styles.footer}>{footer}</footer>}
        </section>
    );

    return outlet?.element ? createPortal(page, outlet.element) : page;
}
