'use client';

import { useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Trash2 } from 'lucide-react';
import {
    AlertDialog,
    Button,
    DialogActions,
    InlineAlert,
    type MenuItem,
} from '@/fsd/shared/ui';
import {
    ExerciseResetError,
    type ExerciseResetFailure,
} from '../../lib/exercise-reset-error';
import { exerciseResetCopy } from '../../lib/exercise-reset-copy';

export function ExerciseReset({
    scope,
    onReset,
    disabled,
    locale,
    children,
}: {
    scope: 'exercise' | 'document';
    onReset?: ((operationId: string) => Promise<void>) | undefined;
    disabled?: boolean | undefined;
    locale?: string | undefined;
    children?: (action: MenuItem | undefined) => ReactNode;
}) {
    const copy = exerciseResetCopy(locale);
    const [operationId, setOperationId] = useState<string>();
    const [busy, setBusy] = useState(false);
    const [failure, setFailure] = useState<ExerciseResetFailure>();
    const pending = useRef(false);

    function request() {
        setFailure(undefined);
        setOperationId(crypto.randomUUID());
    }

    function close() {
        if (!pending.current) {
            setOperationId(undefined);
        }
    }

    async function confirm() {
        if (!onReset || !operationId || disabled || pending.current) {
            return;
        }

        pending.current = true;
        setBusy(true);
        setFailure(undefined);
        try {
            await onReset(operationId);
            setOperationId(undefined);
        } catch (error) {
            setFailure(
                error instanceof ExerciseResetError ? error.reason : 'failed',
            );
        } finally {
            pending.current = false;
            setBusy(false);
        }
    }

    const item: MenuItem | undefined = onReset
        ? {
              label: copy[scope],
              icon: <Trash2 size={16} aria-hidden />,
              tone: 'danger',
              separatorBefore: true,
              disabled: Boolean(disabled || busy),
              onSelect: request,
          }
        : undefined;

    return (
        <>
            {children
                ? children(item)
                : item && (
                      <Button
                          type='button'
                          variant='ghost'
                          disabled={item.disabled}
                          onClick={request}
                      >
                          {item.label}
                      </Button>
                  )}
            {operationId &&
                createPortal(
                    <AlertDialog
                        open
                        size='small'
                        title={
                            scope === 'document'
                                ? copy.documentTitle
                                : copy.exerciseTitle
                        }
                        description={
                            scope === 'document'
                                ? copy.documentDetail
                                : copy.exerciseDetail
                        }
                        closeLabel={copy.cancel}
                        onClose={close}
                        dismissible={!busy}
                        showCloseButton={false}
                        footer={
                            <DialogActions>
                                <Button
                                    type='button'
                                    variant='secondary'
                                    disabled={busy}
                                    onClick={close}
                                >
                                    {copy.cancel}
                                </Button>
                                <Button
                                    type='button'
                                    variant='danger'
                                    disabled={!onReset || disabled}
                                    loading={busy}
                                    onClick={confirm}
                                >
                                    {copy.erase}
                                </Button>
                            </DialogActions>
                        }
                    >
                        {failure && (
                            <InlineAlert tone='error'>
                                {copy[failure]}
                            </InlineAlert>
                        )}
                    </AlertDialog>,
                    document.body,
                )}
        </>
    );
}
