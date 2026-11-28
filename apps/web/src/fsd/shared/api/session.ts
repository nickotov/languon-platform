export type RequestWithSession = <T>(
    operation: (accessToken: string) => Promise<T>,
) => Promise<T>;
