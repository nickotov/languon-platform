/** Identity of a user whose session was verified at the request boundary. */
export interface DictionaryPrincipal {
    readonly sessionId: string;
    readonly userId: string;
}
