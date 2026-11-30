'use client';

import { useState } from 'react';

export function useDraftDismissal(dirty: boolean, onClose: () => void) {
    const [confirming, setConfirming] = useState(false);

    function keepEditing() {
        setConfirming(false);
    }

    function requestClose() {
        if (confirming) {
            keepEditing();
        } else if (dirty) {
            setConfirming(true);
        } else {
            onClose();
        }
    }

    return { confirming, keepEditing, requestClose };
}
