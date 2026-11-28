import type { Context } from 'hono';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { requestMetadata } from '../../../../interface/http/request-metadata';
import type {
    LearningActor,
    LearningAdmission,
    LearningTarget,
} from '../../application/learning-admission';

export type AuthenticateLearner = (token: string) => Promise<LearningActor>;

export function learningTargetGuard(
    policy: AuthHttpPolicy,
    admission: LearningAdmission,
    authenticate: AuthenticateLearner,
    shared: boolean,
) {
    return async (context: Context): Promise<LearningTarget> => {
        const authorization = context.req.header('Authorization');
        const token =
            authorization === undefined
                ? undefined
                : policy.parseBearerAuthorization(authorization);

        await admission.admitAddress(requestMetadata(context, policy));
        const actor =
            token === undefined ? undefined : await authenticate(token);

        return shared
            ? {
                  kind: 'shared',
                  shareId: context.req.param('shareId')!,
                  shareKey: context.req.header('x-languon-share-key')!,
                  ...(actor && { actor }),
              }
            : {
                  kind: 'owner',
                  dictionaryId: context.req.param('dictionaryId')!,
                  ...(actor && { actor }),
              };
    };
}
