import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MousePointer2 } from 'lucide-react';
import { Button, IconButton, useCompanionLayout } from '@/fsd/shared/ui';
import { useI18n } from '@/fsd/shared/i18n';
import { contentProposalLabels } from '../../../../../lib/content-proposal-labels';
import { LessonInsertNotice } from '../../../lesson-insert-notice/lesson-insert-notice';
import type { LessonPlacementApplication } from '../../types';
import styles from './lesson-placement.module.css';

export function LessonPlacement({
    application,
}: {
    application: LessonPlacementApplication;
}) {
    const { locale } = useI18n();
    const labels = contentProposalLabels(locale);
    const layout = useCompanionLayout();
    const trigger = useRef<HTMLButtonElement>(null);
    const [target, setTarget] = useState<HTMLElement | null>(null);
    const previousMode = useRef(layout?.mode);
    if (!layout?.workspace || layout.detached) {
        return null;
    }

    const {
        mobile,
        overlay,
        mode,
        setMobileTab,
        setMode,
        documentPanelId,
        contentId,
    } = layout;
    const canInsert =
        application.canInsertLesson &&
        application.canInsertLessonAtCursor &&
        !application.busy;

    function choosePosition() {
        const pane =
            document.getElementById(documentPanelId) ??
            document.getElementById(contentId);

        if (!pane) {
            return;
        }

        previousMode.current = mode;
        setTarget(pane);
        if (mobile) {
            setMobileTab('document');
        } else {
            setMode(overlay ? 'focus' : 'split');
        }

        requestAnimationFrame(() =>
            pane
                .querySelector<HTMLElement>(
                    '[contenteditable="true"][role="textbox"], .tiptap[contenteditable="true"]',
                )
                ?.focus({ preventScroll: true }),
        );
    }

    function cancel() {
        setTarget(null);
        if (mobile) {
            setMobileTab('tutor');
        } else {
            setMode(previousMode.current ?? 'split');
        }

        requestAnimationFrame(() => trigger.current?.focus());
    }

    function insert() {
        void application.insertLesson(undefined, 'cursor');
    }

    if (
        target &&
        (mobile
            ? layout.mobileTab === 'document'
            : mode !== 'chat' && (!overlay || mode === 'focus'))
    ) {
        return createPortal(
            <div className={styles.placement}>
                <LessonInsertNotice application={application} />
                <span role='status'>{labels.placementHint}</span>
                <Button
                    size='compact'
                    variant='secondary'
                    disabled={application.busy}
                    onClick={cancel}
                >
                    {labels.cancelPlacement}
                </Button>
                <Button size='compact' disabled={!canInsert} onClick={insert}>
                    {labels.confirmPlacement}
                </Button>
            </div>,
            target,
        );
    }

    if (!canInsert || !(mobile || overlay || mode === 'chat')) {
        return null;
    }

    return (
        <IconButton
            ref={trigger}
            size='compact'
            variant='ghost'
            label={labels.choosePosition}
            onClick={choosePosition}
        >
            <MousePointer2 size={16} aria-hidden />
        </IconButton>
    );
}
