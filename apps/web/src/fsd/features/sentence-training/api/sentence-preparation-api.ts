import { apiRoute } from '@languon/api-client-web';
import {
    SentencePreparationStartRequestSchema,
    SentencePreparationBatchSchema,
    SentencePreparationStartResponseSchema,
    SentencePreparationResponseSchema,
    SentencePreparationCommandRequestSchema,
    SentencePreparationCommandResponseSchema,
    SentencePreparationBatchesQuerySchema,
    SentencePreparationBatchesResponseSchema,
} from '@languon/contracts';
import type { SentencePreparationApi, TrainingTarget } from '../types';
import { withApiQuery as withQuery } from '@/fsd/shared/api/transport';

type Request = <T>(
    route: { path: string; method: string },
    schema: { parse(value: unknown): T },
    body?: unknown,
) => Promise<T>;

export function createSentencePreparationApi(
    request: Request,
    target: TrainingTarget,
    pathId: (id: string) => string,
): SentencePreparationApi {
    return {
        preparedBatch: (id) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('getOwnerPreparedSentenceBatch', {
                          dictionaryId: target.dictionaryId,
                          batchId: pathId(id),
                      })
                    : apiRoute('getSharedPreparedSentenceBatch', {
                          shareId: target.shareId,
                          batchId: pathId(id),
                      }),
                SentencePreparationBatchSchema,
            ),
        startPreparation: (input) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('createOwnerSentencePreparation', {
                          dictionaryId: target.dictionaryId,
                      })
                    : apiRoute('createSharedSentencePreparation', {
                          shareId: target.shareId,
                      }),
                SentencePreparationStartResponseSchema,
                SentencePreparationStartRequestSchema.parse(input),
            ),
        getPreparation: (id) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('getOwnerSentencePreparation', {
                          dictionaryId: target.dictionaryId,
                          preparationId: pathId(id),
                      })
                    : apiRoute('getSharedSentencePreparation', {
                          shareId: target.shareId,
                          preparationId: pathId(id),
                      }),
                SentencePreparationResponseSchema,
            ),
        commandPreparation: (id, input) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('commandOwnerSentencePreparation', {
                          dictionaryId: target.dictionaryId,
                          preparationId: pathId(id),
                      })
                    : apiRoute('commandSharedSentencePreparation', {
                          shareId: target.shareId,
                          preparationId: pathId(id),
                      }),
                SentencePreparationCommandResponseSchema,
                SentencePreparationCommandRequestSchema.parse(input),
            ),
        preparationBatches: (id, input) => {
            const query = SentencePreparationBatchesQuerySchema.parse(input);

            return request(
                withQuery(
                    target.kind === 'owner'
                        ? apiRoute('listOwnerSentencePreparationBatches', {
                              dictionaryId: target.dictionaryId,
                              preparationId: pathId(id),
                          })
                        : apiRoute('listSharedSentencePreparationBatches', {
                              shareId: target.shareId,
                              preparationId: pathId(id),
                          }),
                    `?offset=${query.offset}&limit=${query.limit}`,
                ),
                SentencePreparationBatchesResponseSchema,
            );
        },
    };
}
