import { describe, expect, it } from 'vitest';
import { loadTextsAdmissionEnvironment } from '../../../../../src/config/texts-admission-environment';

describe('knowledge structured-action rollout isolation', () => {
    const existing =
        'text-detection:v2,text-translation:v3,text-selection-card:v1';
    const production = {
        APP_ENV: 'production',
        TEXTS_AI_ENABLED: 'true',
        DICTIONARY_JOB_API_ENQUEUED_FORMATS: existing,
        DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS: existing,
    };

    it('keeps existing Texts available while the new knowledge format is not deployed', () => {
        expect(loadTextsAdmissionEnvironment(production).texts).toBe(true);
        expect(loadTextsAdmissionEnvironment(production).knowledge).toBe(false);
    });

    it('requires both API and workers to accept the new format in production', () => {
        const apiOnly = {
            ...production,
            DICTIONARY_JOB_API_ENQUEUED_FORMATS: `${existing},text-translation:v4`,
        };

        expect(loadTextsAdmissionEnvironment(apiOnly).knowledge).toBe(false);
        expect(
            loadTextsAdmissionEnvironment({
                ...apiOnly,
                DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS: `${existing},text-translation:v4`,
            }).knowledge,
        ).toBe(true);
    });

    it('never bypasses the main generation off switch', () => {
        expect(
            loadTextsAdmissionEnvironment({
                APP_ENV: 'test',
                TEXTS_AI_ENABLED: 'false',
            }).knowledge,
        ).toBe(false);

        expect(
            loadTextsAdmissionEnvironment({
                APP_ENV: 'test',
                TEXTS_AI_ENABLED: 'true',
            }).knowledge,
        ).toBe(true);
    });
});
