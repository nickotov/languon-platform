import type { SpeechSource } from '@languon/contracts';
import type {
    ResolvedSpeechSource,
    StoredSpeechSource,
} from '../application/ports';
import { SpeechError } from '../domain/speech-policy';

export function storedSpeechSource(
    source: SpeechSource | StoredSpeechSource,
    resolved: ResolvedSpeechSource,
): StoredSpeechSource {
    if (
        source.kind === 'knowledge-block' ||
        source.kind === 'knowledge-audio-draft'
    ) {
        return source;
    }

    if (source.kind === 'knowledge-snippet') {
        if (!resolved.authority) {
            throw new SpeechError('speech_source_forbidden');
        }

        return resolved.authority;
    }

    if (resolved.authority) {
        return resolved.authority;
    }

    if (source.access.kind === 'shared' && !('keyDigest' in source.access)) {
        throw new SpeechError('speech_source_forbidden');
    }

    return source as StoredSpeechSource;
}
