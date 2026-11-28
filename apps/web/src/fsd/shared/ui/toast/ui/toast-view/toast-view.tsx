'use client';

import {
    isValidElement,
    type ReactNode,
    useCallback,
    useEffect,
    useState,
} from 'react';
import styles from '../../../styles/toast-common.module.css';

import type { ToastAction, ToastProps } from '../../types';

function isToastAction(
    action: ReactNode | ToastAction | undefined,
): action is ToastAction {
    return Boolean(
        action &&
        !isValidElement(action) &&
        typeof action === 'object' &&
        'label' in action &&
        'onClick' in action,
    );
}

export function Toast({
    action,
    anchored = false,
    children,
    className,
    description,
    dismissible = true,
    dismissLabel,
    duration,
    onDismiss,
    open,
    position = 'bottom-right',
    title,
    tone = 'info',
    variant,
    hosted = false,
}: ToastProps & { hosted?: boolean }) {
    const controlled = open !== undefined;

    const [internalOpen, setInternalOpen] = useState(true);

    const visible = controlled ? open : internalOpen;

    const visualTone = variant === 'error' ? 'danger' : (variant ?? tone);

    const [paused, setPaused] = useState(false);

    function resolveEffectiveDuration() {
        if (action) {
            return null;
        }

        if (duration === undefined) {
            return 5_000 as const;
        }

        return duration;
    }

    const effectiveDuration = resolveEffectiveDuration();

    const close = useCallback(() => {
        if (!controlled) {
            setInternalOpen(false);
        }

        onDismiss?.();
    }, [controlled, onDismiss]);

    useEffect(() => {
        if (
            !visible ||
            !effectiveDuration ||
            visualTone === 'loading' ||
            paused
        ) {
            return;
        }

        const timer = setTimeout(close, effectiveDuration);

        return () => clearTimeout(timer);
    }, [close, effectiveDuration, paused, visible, visualTone]);

    if (!visible) {
        return null;
    }

    const actionConfig = isToastAction(action) ? action : null;

    const actionNode = actionConfig ? null : (action as ReactNode);

    function resolveAriaLive() {
        if (hosted) {
            return undefined;
        }

        if (visualTone === 'danger') {
            return 'assertive' as const;
        }

        return 'polite' as const;
    }

    function resolveRole() {
        if (hosted) {
            return undefined;
        }

        if (visualTone === 'danger') {
            return 'alert' as const;
        }

        return 'status' as const;
    }

    function resolveToneSymbol() {
        if (visualTone === 'success') {
            return '✓' as const;
        }

        if (visualTone === 'warning') {
            return '!' as const;
        }

        if (visualTone === 'danger') {
            return '×' as const;
        }

        if (visualTone === 'loading') {
            return '·' as const;
        }

        return 'i' as const;
    }

    function renderDescription() {
        if (description) {
            return <span className={styles.description}>{description}</span>;
        }

        if (children) {
            return children;
        }

        return null;
    }

    function renderAction() {
        if (actionConfig) {
            const { onClick } = actionConfig;
            function runToastAction() {
                onClick();

                close();
            }

            return (
                <button
                    className={styles.actionButton}
                    onClick={runToastAction}
                    type='button'
                >
                    {actionConfig.label}
                </button>
            );
        }

        if (actionNode) {
            return <span className={styles.action}>{actionNode}</span>;
        }

        return null;
    }

    const resolvedAriaLive = resolveAriaLive();

    const resolvedRole = resolveRole();

    const resolvedToneSymbol = resolveToneSymbol();

    const resolvedDescription = renderDescription();

    const resolvedAction = renderAction();

    function resumeAfterFocus(event: React.FocusEvent<HTMLDivElement>) {
        if (!event.currentTarget.contains(event.relatedTarget)) {
            setPaused(false);
        }
    }

    function pauseToast() {
        setPaused(true);
    }

    function resumeToast() {
        setPaused(false);
    }

    return (
        <div
            aria-live={resolvedAriaLive}
            className={[
                styles.toast,
                styles[visualTone],
                anchored ? styles.anchored : undefined,
                anchored ? styles[position] : undefined,
                className,
            ]
                .filter(Boolean)
                .join(' ')}
            data-tone={visualTone}
            onBlurCapture={resumeAfterFocus}
            onFocusCapture={pauseToast}
            onMouseEnter={pauseToast}
            onMouseLeave={resumeToast}
            role={resolvedRole}
        >
            <span aria-hidden='true' className={styles.icon}>
                {resolvedToneSymbol}
            </span>
            <span className={styles.content}>
                {title ? (
                    <strong className={styles.title}>{title}</strong>
                ) : null}
                {resolvedDescription}
                {resolvedAction}
            </span>
            {(onDismiss || !controlled) && dismissible ? (
                <button
                    aria-label={dismissLabel ?? 'Dismiss notification'}
                    className={styles.dismiss}
                    onClick={close}
                    type='button'
                >
                    ×
                </button>
            ) : null}
        </div>
    );
}
