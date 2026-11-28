import type { TextSelectionRequest } from '@languon/contracts';
import type { DictionaryPrincipal } from './dictionary-principal';
import type { TextSelectionStore } from './ports/text-selection-store';

export class TextSelectionService {
    constructor(private readonly store: TextSelectionStore) {}

    enqueue(
        principal: DictionaryPrincipal,
        request: TextSelectionRequest,
        shareKey?: string,
    ) {
        return this.store.enqueue(principal.userId, request, shareKey);
    }

    read(principal: DictionaryPrincipal, id: string) {
        return this.store.read(principal.userId, id);
    }

    cancel(principal: DictionaryPrincipal, id: string) {
        return this.store.cancel(principal.userId, id);
    }
}
