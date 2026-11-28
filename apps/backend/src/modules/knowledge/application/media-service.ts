import {
    KnowledgeMediaAccessSchema,
    KnowledgeMediaParamsSchema,
    type KnowledgeMediaAccess,
} from '@languon/contracts';
import { KnowledgeDomainError } from '../domain/knowledge';
import type { KnowledgeActorContext } from './actor-context';
import type {
    KnowledgeMediaStore,
    VerifiedKnowledgeAudio,
} from './media-store';

export class KnowledgeMediaService {
    constructor(
        private readonly dependencies: {
            store: KnowledgeMediaStore;
            verify(bytes: Uint8Array, mime: string): VerifiedKnowledgeAudio;
            readSpeech?: (
                actorId: string,
                playbackId: string,
                signal: AbortSignal,
            ) => Promise<{
                text: string;
                language: string;
                audio: {
                    bytes: Uint8Array;
                    mimeType: 'audio/wav' | 'audio/mpeg';
                };
            }>;
        },
    ) {}

    async importSpeech(
        context: KnowledgeActorContext,
        noteId: string,
        playbackId: string,
    ) {
        const validatedNoteId =
            KnowledgeMediaParamsSchema.shape.noteId.parse(noteId);
        const validatedPlaybackId =
            KnowledgeMediaParamsSchema.shape.assetId.parse(playbackId);

        if (!this.dependencies.readSpeech) {
            throw new KnowledgeDomainError(
                'service_unavailable',
                'Speech is unavailable.',
            );
        }

        const { audio, text, language } = await this.dependencies.readSpeech(
            context.actorId,
            validatedPlaybackId,
            context.signal,
        );
        const asset = await this.dependencies.store.upload(
            context.actorId,
            validatedNoteId,
            this.dependencies.verify(audio.bytes, audio.mimeType),
        );

        return { asset, sourceText: text, language };
    }

    async upload(
        context: KnowledgeActorContext,
        noteId: string,
        bytes: Uint8Array,
        mime: string,
    ) {
        const ids = KnowledgeMediaParamsSchema.shape.noteId.parse(noteId);
        const audio = this.dependencies.verify(bytes, mime);
        context.signal.throwIfAborted();

        return this.dependencies.store.upload(context.actorId, ids, audio);
    }

    async read(
        noteId: string,
        assetId: string,
        ownerId?: string,
        access?: KnowledgeMediaAccess,
    ) {
        const ids = KnowledgeMediaParamsSchema.parse({ noteId, assetId });

        return this.dependencies.store.read(ids.noteId, ids.assetId, {
            ...(ownerId ? { ownerId } : {}),
            ...(access
                ? { access: KnowledgeMediaAccessSchema.parse(access) }
                : {}),
        });
    }
}
