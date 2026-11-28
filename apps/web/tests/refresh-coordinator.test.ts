import type { AuthenticationSuccessResponse } from '@languon/contracts';
import { describe, expect, it, vi } from 'vitest';

import { BrowserRefreshCoordinator } from '@languon/browser-auth';

interface EventLike {
    data: unknown;
}

type Listener = (event: EventLike) => void;

class ChannelHub {
    readonly channels = new Set<FakeChannel>();

    create(): FakeChannel {
        const channel = new FakeChannel(this);
        this.channels.add(channel);

        return channel;
    }
}

class FakeChannel {
    private readonly listeners = new Set<Listener>();
    constructor(private readonly hub: ChannelHub) {}
    addEventListener(_type: 'message', listener: Listener) {
        this.listeners.add(listener);
    }

    removeEventListener(_type: 'message', listener: Listener) {
        this.listeners.delete(listener);
    }

    close() {
        this.hub.channels.delete(this);
    }

    postMessage(data: unknown) {
        for (const channel of this.hub.channels) {
            if (channel !== this) {
                channel.deliver(data);
            }
        }
    }

    private deliver(data: unknown) {
        for (const listener of this.listeners) {
            listener({ data });
        }
    }
}

class SerialLocks {
    private tail = Promise.resolve();
    request<T>(_name: string, callback: () => Promise<T>): Promise<T> {
        const result = this.tail.then(callback);
        this.tail = result.then(
            () => undefined,
            () => undefined,
        );

        return result;
    }
}

const response: AuthenticationSuccessResponse = {
    accessToken: 'aaa.bbb.ccc',
    accessTokenExpiresAt: '2026-08-14T10:00:00.000Z',
    session: {
        authenticatedAt: '2026-08-13T10:00:00.000Z',
        createdAt: '2026-08-13T10:00:00.000Z',
        expiresAt: '2026-08-27T10:00:00.000Z',
        id: '10000000-0000-4000-8000-000000000002',
        recentAuthenticationExpiresAt: '2026-08-13T10:05:00.000Z',
    },
    status: 'authenticated',
    tokenType: 'Bearer',
    user: {
        createdAt: '2026-08-13T10:00:00.000Z',
        emailVerified: true,
        handle: null,
        id: '10000000-0000-4000-8000-000000000001',
        primaryEmail: 'learner@example.com',
        status: 'active',
    },
};

describe('RefreshCoordinator', () => {
    it('shares one in-flight refresh within a tab', async () => {
        const coordinator = new BrowserRefreshCoordinator({
            namespace: 'languon-auth',
        });
        const action = vi.fn(async () => response);

        const [first, second] = await Promise.all([
            coordinator.refresh(action),
            coordinator.refresh(action),
        ]);

        expect(action).toHaveBeenCalledOnce();
        expect(first).toEqual(response);
        expect(second).toEqual(response);
        coordinator.destroy();
    });

    it('uses a web lock and broadcast outcome to prevent two tab rotations', async () => {
        const hub = new ChannelHub();
        const locks = new SerialLocks();
        const first = new BrowserRefreshCoordinator({
            namespace: 'languon-auth',
            channel: hub.create(),
            id: 'a',
            locks,
        });
        const second = new BrowserRefreshCoordinator({
            namespace: 'languon-auth',
            channel: hub.create(),
            id: 'b',
            locks,
        });
        const firstAction = vi.fn(async () => response);
        const secondAction = vi.fn(async () => response);

        const outcomes = await Promise.all([
            first.refresh(firstAction),
            second.refresh(secondAction),
        ]);

        expect(outcomes).toEqual([response, response]);
        expect(firstAction).toHaveBeenCalledOnce();
        expect(secondAction).not.toHaveBeenCalled();
        first.destroy();
        second.destroy();
    });

    it('elects one tab when Web Locks are unavailable', async () => {
        const hub = new ChannelHub();
        const first = new BrowserRefreshCoordinator({
            namespace: 'languon-auth',
            channel: hub.create(),
            electionDelayMs: 1,
            id: 'b',
            outcomeTimeoutMs: 100,
        });
        const second = new BrowserRefreshCoordinator({
            namespace: 'languon-auth',
            channel: hub.create(),
            electionDelayMs: 1,
            id: 'a',
            outcomeTimeoutMs: 100,
        });
        const firstAction = vi.fn(async () => response);
        const secondAction = vi.fn(async () => response);

        const outcomes = await Promise.all([
            first.refresh(firstAction),
            second.refresh(secondAction),
        ]);

        expect(outcomes).toEqual([response, response]);
        expect(firstAction).not.toHaveBeenCalled();
        expect(secondAction).toHaveBeenCalledOnce();
        first.destroy();
        second.destroy();
    });

    it.each(['failed refresh', 'local logout'] as const)(
        'executes the requested global revocation after a peer %s',
        async (operation) => {
            const hub = new ChannelHub();
            const first = new BrowserRefreshCoordinator({
                namespace: 'languon-auth',
                channel: hub.create(),
                id: 'a',
                electionDelayMs: 1,
                outcomeTimeoutMs: 300,
            });
            const second = new BrowserRefreshCoordinator({
                namespace: 'languon-auth',
                channel: hub.create(),
                id: 'b',
                electionDelayMs: 1,
                outcomeTimeoutMs: 300,
            });
            const peerStarted = Promise.withResolvers<void>();
            const finishPeer = Promise.withResolvers<void>();
            const peerAction = async () => {
                peerStarted.resolve();
                await finishPeer.promise;
            };
            const peer =
                operation === 'local logout'
                    ? first.signOut(peerAction)
                    : first.refresh(async () => {
                          await peerAction();

                          throw new Error('expired');
                      });

            await peerStarted.promise;
            const failure = new Error('global revocation rejected');
            const revokeAll = vi.fn(async () => {
                throw failure;
            });
            const globalLogout = second.signOut(revokeAll);
            await new Promise((resolve) => setTimeout(resolve, 10));
            expect(revokeAll).not.toHaveBeenCalled();
            finishPeer.resolve();
            await expect(globalLogout).rejects.toBe(failure);
            await peer;
            expect(revokeAll).toHaveBeenCalledOnce();
            first.destroy();
            second.destroy();
        },
    );

    it('keeps three waiting tabs behind a live slow rotation across multiple timeouts', async () => {
        const hub = new ChannelHub();
        const open = (id: string) =>
            new BrowserRefreshCoordinator({
                namespace: 'languon-auth',
                channel: hub.create(),
                id,
                electionDelayMs: 2,
                outcomeTimeoutMs: 20,
            });
        const leader = open('leader');
        const started = Promise.withResolvers<void>();
        const completed =
            Promise.withResolvers<AuthenticationSuccessResponse>();
        const first = leader.refresh(async () => {
            started.resolve();

            return completed.promise;
        });

        await started.promise;
        const waiters = ['a', 'b', 'c'].map(open);
        const rotateAgain = vi.fn(async () => response);
        const waiting = waiters.map((tab) => tab.refresh(rotateAgain));
        await new Promise((resolve) => setTimeout(resolve, 110));
        completed.resolve(response);
        expect(await Promise.all([first, ...waiting])).toEqual([
            response,
            response,
            response,
            response,
        ]);

        expect(rotateAgain).not.toHaveBeenCalled();
        for (const tab of [leader, ...waiters]) {
            tab.destroy();
        }
    });

    it('elects one replacement when a broadcasting owner disappears', async () => {
        const hub = new ChannelHub();
        const abandoned = hub.create();
        abandoned.addEventListener('message', ({ data }) => {
            if (
                typeof data === 'object' &&
                data !== null &&
                'type' in data &&
                data.type === 'candidate'
            ) {
                abandoned.postMessage({
                    senderId: 'closed-tab',
                    type: 'refreshing',
                });
            }
        });

        const waiters = ['a', 'b', 'c'].map(
            (id) =>
                new BrowserRefreshCoordinator({
                    namespace: 'languon-auth',
                    channel: hub.create(),
                    id,
                    electionDelayMs: 2,
                    outcomeTimeoutMs: 20,
                }),
        );
        const replacement = vi.fn(async () => response);
        const requests = waiters.map((tab) => tab.refresh(replacement));
        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(replacement).not.toHaveBeenCalled();
        abandoned.close();
        expect(await Promise.all(requests)).toEqual([
            response,
            response,
            response,
        ]);

        expect(replacement).toHaveBeenCalledOnce();
        for (const tab of waiters) {
            tab.destroy();
        }
    });

    it.each([
        ['login', 'logout'],
        ['logout', 'login'],
        ['refresh', 'login'],
        ['login', 'refresh'],
        ['refresh', 'logout'],
        ['logout', 'refresh'],
    ] as const)(
        'serializes local %s then %s without Web Locks',
        async (first, second) => {
            const hub = new ChannelHub();
            const tab = new BrowserRefreshCoordinator({
                namespace: 'languon-auth',
                channel: hub.create(),
                electionDelayMs: 1,
            });
            const order: string[] = [];
            let active = 0;
            let maximum = 0;
            const execute = (operation: 'login' | 'logout' | 'refresh') => {
                const run = async () => {
                    order.push(operation);
                    active += 1;
                    maximum = Math.max(maximum, active);
                    await new Promise((resolve) => setTimeout(resolve, 4));
                    active -= 1;

                    return response;
                };

                if (operation === 'login') {
                    return tab.authenticate(run, (outcome) => outcome);
                }

                if (operation === 'refresh') {
                    return tab.refresh(run);
                }

                return tab.signOut(async () => {
                    await run();
                });
            };

            await Promise.all([execute(first), execute(second)]);
            expect(order).toEqual([first, second]);
            expect(maximum).toBe(1);
            tab.destroy();
        },
    );

    it('releases a failed login without announcing an authentication outcome', async () => {
        const hub = new ChannelHub();
        const one = new BrowserRefreshCoordinator({
            namespace: 'languon-auth',
            channel: hub.create(),
            electionDelayMs: 1,
            id: 'one',
        });
        const two = new BrowserRefreshCoordinator({
            namespace: 'languon-auth',
            channel: hub.create(),
            electionDelayMs: 1,
            id: 'two',
        });
        const listener = vi.fn();
        two.subscribe(listener);
        await expect(
            one.authenticate(
                async () => {
                    throw new Error('invalid credentials');
                },
                () => undefined,
            ),
        ).rejects.toThrow('invalid credentials');

        expect(listener).not.toHaveBeenCalled();
        one.destroy();
        two.destroy();
    });

    it('broadcasts a stable signed-out outcome after refresh failure', async () => {
        const hub = new ChannelHub();
        const first = new BrowserRefreshCoordinator({
            namespace: 'languon-auth',
            channel: hub.create(),
            id: 'a',
        });
        const second = new BrowserRefreshCoordinator({
            namespace: 'languon-auth',
            channel: hub.create(),
            id: 'b',
        });
        const listener = vi.fn();
        second.subscribe(listener);

        await expect(
            first.refresh(async () => Promise.reject(new Error('401'))),
        ).resolves.toBeNull();

        expect(listener).toHaveBeenCalledWith(null);
        first.destroy();
        second.destroy();
    });

    it('waits for an already-refreshing peer when joining late', async () => {
        const hub = new ChannelHub();
        const first = new BrowserRefreshCoordinator({
            namespace: 'languon-auth',
            channel: hub.create(),
            electionDelayMs: 1,
            id: 'a',
            outcomeTimeoutMs: 100,
        });
        let release!: (value: AuthenticationSuccessResponse) => void;
        const firstAction = vi.fn(
            () =>
                new Promise<AuthenticationSuccessResponse>((resolve) => {
                    release = resolve;
                }),
        );
        const firstRefresh = first.refresh(firstAction);
        await new Promise((resolve) => setTimeout(resolve, 5));

        const second = new BrowserRefreshCoordinator({
            namespace: 'languon-auth',
            channel: hub.create(),
            electionDelayMs: 1,
            id: 'b',
            outcomeTimeoutMs: 100,
        });
        const secondAction = vi.fn(async () => response);
        const secondRefresh = second.refresh(secondAction);
        await new Promise((resolve) => setTimeout(resolve, 5));
        release(response);

        await expect(
            Promise.all([firstRefresh, secondRefresh]),
        ).resolves.toEqual([response, response]);

        expect(firstAction).toHaveBeenCalledOnce();
        expect(secondAction).not.toHaveBeenCalled();
        first.destroy();
        second.destroy();
    });

    it.each(['failure', 'success'] as const)(
        'does not let an older refresh %s overwrite newer authentication',
        async (resolution) => {
            const hub = new ChannelHub();
            const coordinator = new BrowserRefreshCoordinator({
                namespace: 'languon-auth',
                channel: hub.create(),
                electionDelayMs: 1,
            });
            let resolve!: (value: AuthenticationSuccessResponse) => void;
            let reject!: (reason: Error) => void;
            const olderRefresh = coordinator.refresh(
                () =>
                    new Promise<AuthenticationSuccessResponse>(
                        (resolvePromise, rejectPromise) => {
                            resolve = resolvePromise;
                            reject = rejectPromise;
                        },
                    ),
            );
            const newerResponse = {
                ...response,
                accessToken: 'newer.token.value',
                user: {
                    ...response.user,
                    id: '20000000-0000-4000-8000-000000000001',
                    primaryEmail: 'newer@example.com',
                },
            } satisfies AuthenticationSuccessResponse;

            await new Promise((wait) => setTimeout(wait, 5));
            coordinator.publishAuthenticated(newerResponse);
            if (resolution === 'success') {
                resolve(response);
            } else {
                reject(new Error('old refresh failed'));
            }

            await expect(olderRefresh).resolves.toEqual(newerResponse);
            coordinator.destroy();
        },
    );
});
