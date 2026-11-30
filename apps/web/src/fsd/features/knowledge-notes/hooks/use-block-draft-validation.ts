'use client';

import { useState, type FormEvent } from 'react';
import { ZodError } from 'zod';
import type { LearningBlock } from '@languon/contracts';

/** Preview and submission surface errors. Silent reads for rendering leave feedback untouched. */
export function useBlockDraftValidation(
    read: () => LearningBlock | null,
    onApply: (block: LearningBlock) => boolean,
) {
    const [failedSubmissions, setFailedSubmissions] = useState(0);
    const [error, setError] = useState(false);
    const [issuePath, setIssuePath] = useState<string | null>(null);

    function parse(report = true) {
        try {
            const result = read();
            if (report && result) {
                setIssuePath(null);
                setError(false);
            }

            return result;
        } catch (error) {
            if (report) {
                const path =
                    error instanceof ZodError
                        ? error.issues[0]?.path
                        : undefined;

                setIssuePath(path?.join('.') ?? '');
                setError(true);
            }

            return null;
        }
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        const result = parse();
        if (result && onApply(result)) {
            return;
        }

        setError(true);
        setFailedSubmissions((count) => count + 1);
    }

    return { parse, submit, issuePath, failedSubmissions, error, setError };
}
