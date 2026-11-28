import { describe, expect, it } from 'vitest';
import { loadSpeechRolloutEnvironment } from './speech-rollout-environment';

describe('speech rollout', () => {
    const versions = {
        SPEECH_API_ENQUEUED_VERSIONS: '1',
        SPEECH_WORKER_PROCESSABLE_VERSIONS: '1,2',
        AI_MODEL_PRICE_API_ADMITTED_VERSIONS: '1',
        AI_MODEL_PRICE_WORKER_PROCESSABLE_VERSIONS: '1',
    };
    const deployed = { deployed: true, generationEnabled: true };

    it('requires every admission and processing revision in deployed API composition', () => {
        const api = { ...deployed, role: 'api' as const };
        expect(loadSpeechRolloutEnvironment(versions, api)).toEqual({
            processingSupported: true,
            priceAdmissionSupported: true,
        });

        for (const key of Object.keys(versions)) {
            expect(() =>
                loadSpeechRolloutEnvironment({ ...versions, [key]: '11' }, api),
            ).toThrow(/compatible/);
        }
    });

    it('keeps compatible workers draining when API admission is disabled', () => {
        const worker = { ...deployed, role: 'worker' as const };
        const draining = {
            ...versions,
            SPEECH_API_ENQUEUED_VERSIONS: '',
            AI_MODEL_PRICE_API_ADMITTED_VERSIONS: '',
        };

        expect(loadSpeechRolloutEnvironment(draining, worker)).toEqual({
            processingSupported: true,
            priceAdmissionSupported: false,
        });

        expect(() =>
            loadSpeechRolloutEnvironment(
                { ...draining, AI_MODEL_PRICE_WORKER_PROCESSABLE_VERSIONS: '' },
                worker,
            ),
        ).toThrow(/compatible/);

        expect(
            loadSpeechRolloutEnvironment(
                {},
                { ...worker, generationEnabled: false },
            ).processingSupported,
        ).toBe(false);
    });
});
