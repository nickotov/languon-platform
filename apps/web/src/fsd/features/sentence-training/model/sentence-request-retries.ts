import { isUncertain, toApiError } from '../lib/api-error';

export class SentenceRequestRetries {
    private waits = new Set<{
        timer: ReturnType<typeof setTimeout>;
        resolve(): void;
    }>();

    public async run<T>(
        work: () => Promise<T>,
        isCurrent: () => boolean,
    ): Promise<T> {
        for (let attempt = 0; ; attempt++) {
            try {
                return await work();
            } catch (error) {
                const failure = toApiError(error);
                const transient =
                    isUncertain(failure) ||
                    failure.code === 'capacity_unavailable';

                if (!isCurrent() || !transient || attempt >= 2) {
                    throw error;
                }

                const delay = Math.max(
                    500 * 2 ** attempt,
                    (failure.retryAt ?? 0) - Date.now(),
                );

                if (delay > 30_000) {
                    throw error;
                }

                await new Promise<void>((resolve) => {
                    const wait = {
                        timer: setTimeout(() => {
                            this.waits.delete(wait);
                            resolve();
                        }, delay),
                        resolve,
                    };

                    this.waits.add(wait);
                });

                if (!isCurrent()) {
                    throw error;
                }
            }
        }
    }

    public reset() {
        for (const wait of this.waits) {
            clearTimeout(wait.timer);
            wait.resolve();
        }

        this.waits.clear();
    }
}
