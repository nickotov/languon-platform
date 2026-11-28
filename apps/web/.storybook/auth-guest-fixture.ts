import { storyApi, storyId } from './session-fixture';

const anonymous = () =>
    Response.json(
        {
            error: {
                code: 'authentication_required',
                message: 'Sign in required',
                correlationId: storyId,
            },
        },
        { status: 401 },
    );

/** Anonymous pages must complete bootstrap before their form controls enable. */
export const guestSession = storyApi({ 'POST /auth/refresh': anonymous });
