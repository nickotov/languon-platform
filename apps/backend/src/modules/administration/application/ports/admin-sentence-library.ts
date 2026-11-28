import type { SentenceLibraryStore } from '../../../learning';

/** Learning owns saved sentence semantics; administration owns actor authorization and audit. */
export type AdminSentenceLibrary = Pick<
    SentenceLibraryStore,
    | 'adminDictionaries'
    | 'adminList'
    | 'adminDetail'
    | 'adminSnapshot'
    | 'adminMutate'
>;
