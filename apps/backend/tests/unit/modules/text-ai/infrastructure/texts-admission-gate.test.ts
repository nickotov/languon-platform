import { describe, it, expect } from 'vitest';
import { loadTextsAdmissionEnvironment } from '../../../../../src/config/texts-admission-environment';
describe('Texts rollout admissions', () => {
    it('defaults closed and allows explicit local deterministic development', () => {
        expect(loadTextsAdmissionEnvironment({}).texts).toBe(false);
        expect(
            loadTextsAdmissionEnvironment({
                TEXTS_AI_ENABLED: 'true',
                APP_ENV: 'development',
            }).texts,
        ).toBe(true);
    });

    it.each(['staging', 'production'])(
        'requires every API and worker format in %s',
        (APP_ENV) => {
            const formats =
                'text-detection:v1,text-detection:v2,text-translation:v1,text-translation:v2,text-translation:v3,text-selection-card:v1';
            const environment = {
                APP_ENV,
                TEXTS_AI_ENABLED: 'true',
                DICTIONARY_JOB_API_ENQUEUED_FORMATS: formats,
                DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS: formats,
            };

            expect(loadTextsAdmissionEnvironment(environment).texts).toBe(true);
            const legacyFormats =
                'text-detection:v1,text-translation:v1,text-selection-card:v1';

            expect(
                loadTextsAdmissionEnvironment({
                    ...environment,
                    DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS: legacyFormats,
                }).texts,
            ).toBe(false);

            expect(
                loadTextsAdmissionEnvironment({
                    ...environment,
                    DICTIONARY_JOB_API_ENQUEUED_FORMATS: legacyFormats,
                }).texts,
            ).toBe(false);

            expect(
                loadTextsAdmissionEnvironment({
                    ...environment,
                    TEXTS_AI_ENABLED: 'false',
                }).texts,
            ).toBe(false);

            expect(
                loadTextsAdmissionEnvironment({
                    ...environment,
                    DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS:
                        'text-translation:v1',
                }).texts,
            ).toBe(false);

            expect(
                loadTextsAdmissionEnvironment({
                    ...environment,
                    DICTIONARY_JOB_API_ENQUEUED_FORMATS: '',
                }).texts,
            ).toBe(false);
        },
    );
});
