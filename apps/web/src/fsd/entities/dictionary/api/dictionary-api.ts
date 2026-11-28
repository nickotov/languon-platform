import { dictionaryCollection } from './dictionary-collection';
import { dictionaryGeneration } from './dictionary-generation';
import { dictionaryCards } from './dictionary-cards';
import { dictionarySharing } from './dictionary-sharing';
import { dictionaryUploads } from './dictionary-uploads';

export { resolveApiUrl as resolveDictionaryApiUrl } from '@/fsd/shared/api/api-url';
export {
    DictionaryApiError,
    type RequestWithSession,
} from './dictionary-transport';
export { DictionaryDocumentUploadError } from './dictionary-uploads';

export const dictionaryApi = {
    ...dictionaryCollection,
    ...dictionaryGeneration,
    ...dictionaryCards,
    ...dictionarySharing,
    ...dictionaryUploads,
};

export type DictionaryApi = typeof dictionaryApi;
