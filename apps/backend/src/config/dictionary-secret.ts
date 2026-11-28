import { z } from 'zod';

export const dictionarySecretSchema = z
    .string()
    .refine(
        (secret) => Buffer.byteLength(secret, 'utf8') >= 32,
        'Dictionary secrets must contain at least 32 bytes.',
    );

export function isObviousPlaceholder(secret: string): boolean {
    const normalized = secret.toLowerCase();
    const placeholderFragments = [
        'change-me',
        'development-only',
        'example',
        'local-only',
        'placeholder',
        'replace-with-',
    ];

    return (
        placeholderFragments.some((fragment) =>
            normalized.includes(fragment),
        ) || new Set(secret).size < 8
    );
}
