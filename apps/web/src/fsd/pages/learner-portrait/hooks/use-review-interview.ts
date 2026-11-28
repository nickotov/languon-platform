import { learnerPortraitKeys } from '@/fsd/entities/learner-portrait';
import { useQuery } from '@tanstack/react-query';
import { portraitApi } from '@/fsd/entities/learner-portrait';
import { useI18n } from '@/fsd/shared/i18n';

import { type PortraitManagement } from './use-portrait-management';

export function useReviewInterview(management: PortraitManagement) {
    const { locale } = useI18n();
    const state = management.query.data!;
    const interview = management.status.data?.interview;
    const session = useQuery({
        queryKey: learnerPortraitKeys.reviewInterview(
            management.ownerId,
            interview?.id,
        ),
        queryFn: () =>
            management.requestWithSession((token) =>
                portraitApi.startInterview(token, {
                    expectedVersion: state.version,
                    locale: interview?.locale ?? locale,
                }),
            ),
        enabled: Boolean(interview),
        retry: false,
        gcTime: 0,
        staleTime: Infinity,
    });

    return { locale, state, interview, session };
}
