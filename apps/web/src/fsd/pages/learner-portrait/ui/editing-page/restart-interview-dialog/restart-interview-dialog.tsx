import { usePortraitRestart } from '../../../hooks/use-portrait-restart';

import { useI18n } from '@/fsd/shared/i18n';
import { Button, Dialog, DialogActions, InlineAlert } from '@/fsd/shared/ui';
import type { PortraitManagement } from '../../../hooks/use-portrait-management';
import { portraitCopy } from '../../../lib/copy';

export function RestartInterviewDialog({
    open,
    onClose,
    management,
}: {
    open: boolean;
    onClose(): void;
    management: PortraitManagement;
}) {
    const { locale } = useI18n();
    const { pending, failed, close, restart, discarded } = usePortraitRestart(
        management,
        onClose,
    );

    return (
        <Dialog
            open={open}
            onClose={close}
            size='sm'
            title={portraitCopy(locale, 'restartTitle')}
            description={portraitCopy(locale, 'restartBody')}
            dismissible={!pending}
            footer={
                <DialogActions>
                    <Button
                        variant='secondary'
                        onClick={close}
                        disabled={pending}
                    >
                        {portraitCopy(locale, 'cancel')}
                    </Button>
                    <Button
                        variant='danger'
                        onClick={restart}
                        loading={pending}
                    >
                        {portraitCopy(locale, 'restart')}
                    </Button>
                </DialogActions>
            }
        >
            {failed && (
                <InlineAlert tone='error'>
                    {portraitCopy(
                        locale,
                        discarded ? 'restartFailed' : 'actionError',
                    )}
                </InlineAlert>
            )}
        </Dialog>
    );
}
