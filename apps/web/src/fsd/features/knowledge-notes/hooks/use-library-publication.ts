import { dictionaryKeys } from '@/fsd/entities/dictionary';
import { knowledgeKeys } from '@/fsd/entities/knowledge';
import { textsKeys } from '@/fsd/entities/texts';
import { useQueryClient } from '@tanstack/react-query';
import {
    libraryCopyApi,
    type KnowledgeLibraryContext,
} from '../api/library-copy-api';
import type { PreparedLibraryCopy } from '../types';

export function useLibraryPublication() {
    const client = useQueryClient();

    return async function publish(
        context: KnowledgeLibraryContext,
        preview: PreparedLibraryCopy,
    ) {
        if (preview.kind === 'vocabulary') {
            const result = await libraryCopyApi.copyVocabulary(
                context,
                preview.request,
            );

            await Promise.all([
                client.invalidateQueries({
                    queryKey: dictionaryKeys.cards(result.dictionary.id),
                }),
                client.invalidateQueries({
                    queryKey: dictionaryKeys.detail(result.dictionary.id),
                }),
                client.invalidateQueries({ queryKey: dictionaryKeys.list() }),
                client.invalidateQueries({
                    queryKey: dictionaryKeys.navigation(),
                }),
                client.invalidateQueries({
                    queryKey: knowledgeKeys.navigation(),
                }),
            ]);
        } else {
            const result = await libraryCopyApi.copyText(
                context,
                preview.request,
            );

            await Promise.all([
                client.invalidateQueries({
                    queryKey: textsKeys.document(),
                    predicate: (query) => query.queryKey[2] === result.text.id,
                }),
                client.invalidateQueries({ queryKey: textsKeys.list() }),
                client.invalidateQueries({ queryKey: textsKeys.folders() }),
                client.invalidateQueries({
                    queryKey: knowledgeKeys.navigation(),
                }),
            ]);
        }
    };
}
