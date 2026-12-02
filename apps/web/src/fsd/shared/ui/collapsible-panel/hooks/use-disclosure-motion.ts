import { useLayoutEffect, useRef } from 'react';

export function useDisclosureMotion(open: boolean) {
    const hasOpened = useRef(open);
    const panelRef = useRef<HTMLDivElement>(null);
    const previousOpen = useRef(open);
    const motion = useRef<Animation | undefined>(undefined);

    useLayoutEffect(() => {
        const panel = panelRef.current;
        if (!panel) {
            return;
        }

        const changed = previousOpen.current !== open;
        previousOpen.current = open;
        if (open) {
            hasOpened.current = true;
        }

        function settle() {
            if (panel) {
                panel.style.height = open ? 'auto' : '0px';
            }
        }

        if (
            !changed ||
            !panel.animate ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            settle();

            return;
        }

        const contentHeight =
            panel.firstElementChild?.getBoundingClientRect().height ?? 0;
        const from =
            motion.current?.playState === 'running'
                ? panel.getBoundingClientRect().height
                : open
                  ? 0
                  : contentHeight;

        motion.current?.cancel();
        const to = open ? contentHeight : 0;
        const duration = Math.min(
            320,
            Math.max(180, 150 + Math.abs(to - from) * 0.35),
        );
        const animation = panel.animate(
            [{ height: from + 'px' }, { height: to + 'px' }],
            { duration, easing: 'ease-out' },
        );

        if (document.timeline.currentTime !== null) {
            animation.startTime = document.timeline.currentTime;
        }

        motion.current = animation;
        settle();
    }, [open]);

    return { visited: open || hasOpened.current, panelRef };
}
