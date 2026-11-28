import {
    AuthenticationSuccessResponseSchema,
    type AuthenticationSuccessResponse,
} from '@languon/contracts/auth';

export type BrowserRefreshResult = AuthenticationSuccessResponse | null;

interface CoordinationMessage {
    candidateId?: string;
    outcome?: BrowserRefreshResult;
    senderId: string;
    type:
        'candidate' | 'candidate-reply' | 'outcome' | 'refreshing' | 'released';
}

interface MessageEventLike {
    data: unknown;
}

interface ChannelLike {
    addEventListener(
        type: 'message',
        listener: (event: MessageEventLike) => void,
    ): void;
    close(): void;
    postMessage(message: CoordinationMessage): void;
    removeEventListener(
        type: 'message',
        listener: (event: MessageEventLike) => void,
    ): void;
}

interface LockManagerLike {
    request<T>(name: string, callback: () => Promise<T>): Promise<T>;
}

export interface BrowserRefreshCoordinatorOptions {
    namespace: string;
    channel?: ChannelLike;
    electionDelayMs?: number;
    id?: string;
    locks?: LockManagerLike;
    outcomeTimeoutMs?: number;
}

function isCoordinationMessage(value: unknown): value is CoordinationMessage {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const message = value as Partial<CoordinationMessage>;

    return (
        typeof message.senderId === 'string' &&
        (message.type === 'candidate' ||
            message.type === 'candidate-reply' ||
            message.type === 'released' ||
            message.type === 'outcome' ||
            message.type === 'refreshing')
    );
}

function delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function browserChannel(namespace: string): ChannelLike | undefined {
    return typeof window === 'undefined' ||
        typeof BroadcastChannel === 'undefined'
        ? undefined
        : new BroadcastChannel(`${namespace}-session-v1`);
}

function browserLocks(): LockManagerLike | undefined {
    if (typeof navigator === 'undefined' || !('locks' in navigator)) {
        return undefined;
    }

    return navigator.locks;
}

function coordinatorId(): string {
    return typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `tab-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export class BrowserRefreshCoordinator {
    private readonly candidates = new Set<string>();
    private readonly channel: ChannelLike | undefined;
    private readonly electionDelayMs: number;
    private inFlight: Promise<BrowserRefreshResult> | null = null;
    private lastOutcome: BrowserRefreshResult | undefined;
    private readonly listeners = new Set<
        (outcome: BrowserRefreshResult) => void
    >();

    private readonly lockName: string;
    private readonly locks: LockManagerLike | undefined;
    private readonly outcomeTimeoutMs: number;
    private localTail: Promise<void> = Promise.resolve();
    private electing = false;
    private refreshing = false;
    private refreshingPeer = false;
    private revision = 0;
    private peerRelease = 0;
    private readonly senderId: string;

    constructor(options: BrowserRefreshCoordinatorOptions) {
        if (!/^[a-z0-9][a-z0-9._-]{2,80}$/i.test(options.namespace)) {
            throw new Error('A stable browser refresh namespace is required.');
        }

        this.lockName = `${options.namespace}-refresh-v1`;
        this.channel = options.channel ?? browserChannel(options.namespace);
        this.electionDelayMs = options.electionDelayMs ?? 50;
        this.locks = options.locks ?? browserLocks();
        this.outcomeTimeoutMs = options.outcomeTimeoutMs ?? 15_000;
        this.senderId = options.id ?? coordinatorId();
        this.channel?.addEventListener('message', this.onMessage);
    }

    subscribe(listener: (outcome: BrowserRefreshResult) => void): () => void {
        this.listeners.add(listener);

        return () => this.listeners.delete(listener);
    }

    refresh(
        action: () => Promise<AuthenticationSuccessResponse>,
    ): Promise<BrowserRefreshResult> {
        if (this.inFlight) {
            return this.inFlight;
        }

        const refresh = this.enqueue(() => this.coordinate(action)).finally(
            () => {
                if (this.inFlight === refresh) {
                    this.inFlight = null;
                }
            },
        );

        this.inFlight = refresh;

        return refresh;
    }

    private enqueue<T>(action: () => Promise<T>): Promise<T> {
        const result = this.localTail.then(action);
        // A rejected operation still releases its turn for the next local intent.
        this.localTail = result.then(
            () => undefined,
            () => undefined,
        );

        return result;
    }

    publishAuthenticated(response: AuthenticationSuccessResponse): void {
        this.publish(response);
    }

    publishSignedOut(): void {
        this.publish(null);
    }

    signOut(action: () => Promise<void>): Promise<void> {
        this.inFlight = null;

        return this.enqueue(() => this.coordinateSignOut(action));
    }

    private async coordinateSignOut(
        action: () => Promise<void>,
    ): Promise<void> {
        const execute = async () => {
            this.refreshing = true;
            this.channel?.postMessage({
                senderId: this.senderId,
                type: 'refreshing',
            });

            try {
                await action();
                this.publish(null);
            } finally {
                this.release();
            }
        };

        if (this.locks) {
            await this.locks.request(this.lockName, async () => {
                // Let the previous owner's session broadcast reach the caller's principal fence.
                await delay(0);
                await execute();
            });

            return;
        }

        if (!this.channel) {
            await execute();

            return;
        }

        // Signed-out outcomes cannot confirm the scope of the caller's revocation.
        await this.acquireBroadcastTurn(false);
        await execute();
    }

    authenticate<T>(
        action: () => Promise<T>,
        outcome: (result: T) => AuthenticationSuccessResponse | undefined,
    ): Promise<T> {
        this.inFlight = null;

        return this.enqueue(() =>
            this.coordinateAuthentication(action, outcome),
        );
    }

    private async coordinateAuthentication<T>(
        action: () => Promise<T>,
        outcome: (result: T) => AuthenticationSuccessResponse | undefined,
    ): Promise<T> {
        const execute = async () => {
            const result = await action();
            const authenticated = outcome(result);
            if (authenticated) {
                this.publish(authenticated);
            }

            return result;
        };

        if (this.locks) {
            return this.locks.request(this.lockName, execute);
        }

        if (!this.channel) {
            return execute();
        }

        await this.acquireBroadcastTurn(false);

        this.refreshing = true;
        this.channel.postMessage({
            senderId: this.senderId,
            type: 'refreshing',
        });

        try {
            return await execute();
        } finally {
            // Failed login and verification challenges do not carry a session outcome.
            this.release();
        }
    }

    private release(): void {
        this.refreshing = false;
        this.channel?.postMessage({
            senderId: this.senderId,
            type: 'released',
        });
    }

    destroy(): void {
        this.channel?.removeEventListener('message', this.onMessage);
        this.channel?.close();
        this.listeners.clear();
    }

    private readonly onMessage = (event: MessageEventLike): void => {
        if (
            !isCoordinationMessage(event.data) ||
            event.data.senderId === this.senderId
        ) {
            return;
        }

        const message = event.data;
        if (
            message.type === 'candidate' ||
            message.type === 'candidate-reply'
        ) {
            this.candidates.add(message.senderId);
            if (this.electing && message.type === 'candidate') {
                // A newly arrived contender may have missed our first announcement.
                this.channel?.postMessage({
                    senderId: this.senderId,
                    type: 'candidate-reply',
                });
            }

            if (this.refreshing) {
                this.channel?.postMessage({
                    senderId: this.senderId,
                    type: 'refreshing',
                });
            }

            return;
        }

        if (message.type === 'outcome' && 'outcome' in message) {
            if (message.outcome === null) {
                this.accept(null);

                return;
            }

            const outcome = AuthenticationSuccessResponseSchema.safeParse(
                message.outcome,
            );

            if (outcome.success) {
                this.accept(outcome.data);
            }

            return;
        }

        if (message.type === 'released') {
            this.refreshingPeer = false;
            this.peerRelease += 1;
        } else if (message.type === 'refreshing') {
            this.refreshingPeer = true;
        }
    };

    private async electLeader(): Promise<string | undefined> {
        this.candidates.clear();
        this.candidates.add(this.senderId);
        this.refreshingPeer = false;
        this.electing = true;
        try {
            this.channel?.postMessage({
                candidateId: this.senderId,
                senderId: this.senderId,
                type: 'candidate',
            });

            await delay(this.electionDelayMs);

            return [...this.candidates].sort()[0];
        } finally {
            this.electing = false;
        }
    }

    private async coordinate(
        action: () => Promise<AuthenticationSuccessResponse>,
    ): Promise<BrowserRefreshResult> {
        const revisionAtStart = this.revision;
        if (this.locks) {
            return this.locks.request(this.lockName, async () => {
                // BroadcastChannel delivery runs in a separate task after the previous lock owner.
                await delay(0);
                if (this.revision > revisionAtStart) {
                    return this.lastOutcome ?? null;
                }

                if (this.refreshingPeer) {
                    const peerOutcome =
                        await this.waitForOutcome(revisionAtStart);

                    if (peerOutcome !== undefined) {
                        return peerOutcome;
                    }
                }

                return this.perform(action);
            });
        }

        if (!this.channel) {
            return this.perform(action);
        }

        const acquired = await this.acquireBroadcastTurn(true);

        return acquired ? this.perform(action) : (this.lastOutcome ?? null);
    }

    private async acquireBroadcastTurn(
        reusePeerOutcome: boolean,
    ): Promise<boolean> {
        const initialRevision = this.revision;
        while (true) {
            const revision = this.revision;
            const leader = await this.electLeader();
            if (reusePeerOutcome && this.revision !== initialRevision) {
                return false;
            }

            if (leader === this.senderId && !this.refreshingPeer) {
                return true;
            }

            // A timeout only starts another election. A live owner answers contenders
            // while its request is outstanding. If it closed, the survivors elect one replacement.
            await this.waitForOutcome(revision);
            if (reusePeerOutcome && this.revision !== initialRevision) {
                return false;
            }
        }
    }

    private async perform(
        action: () => Promise<AuthenticationSuccessResponse>,
    ): Promise<BrowserRefreshResult> {
        const revisionAtStart = this.revision;
        this.refreshing = true;
        this.channel?.postMessage({
            senderId: this.senderId,
            type: 'refreshing',
        });

        try {
            const outcome = await action();
            if (this.revision > revisionAtStart) {
                return this.lastOutcome ?? null;
            }

            this.publish(outcome);

            return outcome;
        } catch {
            if (this.revision > revisionAtStart) {
                return this.lastOutcome ?? null;
            }

            this.publish(null);

            return null;
        } finally {
            this.refreshing = false;
        }
    }

    private publish(outcome: BrowserRefreshResult): void {
        this.accept(outcome);
        this.channel?.postMessage({
            outcome,
            senderId: this.senderId,
            type: 'outcome',
        });
    }

    private accept(outcome: BrowserRefreshResult): void {
        this.lastOutcome = outcome;
        this.refreshingPeer = false;
        this.revision += 1;
        for (const listener of this.listeners) {
            listener(outcome);
        }
    }

    private async waitForOutcome(
        revisionAtStart: number,
    ): Promise<BrowserRefreshResult | undefined> {
        const startedAt = Date.now();
        const previousRelease = this.peerRelease;
        while (Date.now() - startedAt < this.outcomeTimeoutMs) {
            if (this.revision > revisionAtStart) {
                return this.lastOutcome ?? null;
            }

            if (previousRelease !== this.peerRelease) {
                return undefined;
            }

            await delay(20);
        }

        return undefined;
    }
}
