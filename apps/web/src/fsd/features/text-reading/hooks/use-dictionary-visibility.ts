import { useEffect, useState } from 'react';

import { dictionaryApi } from '@/fsd/entities/dictionary';
import type { RequestWithTextSession } from '@/fsd/entities/texts';

export function useDictionaryVisibility(
    chosen: string,
    requestWithSession?: RequestWithTextSession,
) {
    const [hidden, setHidden] = useState(false);
    useEffect(() => {
        setHidden(false);
        if (!chosen || !requestWithSession) {
            return;
        }

        const control = new AbortController();
        void requestWithSession((token) =>
            dictionaryApi.readDictionary(token, chosen, control.signal),
        )
            .then((response) => {
                if (!control.signal.aborted) {
                    setHidden(
                        !response.dictionary.settings.values
                            .definitionEnabled ||
                            !response.dictionary.settings.values.exampleEnabled,
                    );
                }
            })
            .catch(() => undefined);

        return () => control.abort();
    }, [chosen, requestWithSession]);

    return { hidden };
}
