'use client';

import type { ReactNode } from 'react';
import { useDisclosureMotion } from './hooks/use-disclosure-motion';
import styles from './collapsible-panel.module.css';

export function CollapsiblePanel({
    id,
    open,
    lazy = false,
    children,
}: {
    id: string;
    open: boolean;
    /** Mount children on first expansion and preserve their state on collapse. */
    lazy?: boolean;
    children: ReactNode;
}) {
    const { panelRef, visited } = useDisclosureMotion(open);

    return (
        <div
            ref={panelRef}
            id={id}
            className={styles.panel}
            data-open={open}
            inert={!open}
            aria-hidden={!open}
        >
            <div className={styles.content}>
                {(!lazy || visited) && children}
            </div>
        </div>
    );
}
