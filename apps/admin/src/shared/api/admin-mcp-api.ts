import {
    adminMcpAuditQuerySchema,
    adminMcpAuditResponseSchema,
    type AdminMcpAuditQuery,
    adminMcpIssueTokenSchema,
    adminMcpIssueTokenResponseSchema,
    adminMcpTokenListResponseSchema,
    adminMcpRevokeTokenResponseSchema,
    adminMcpRevokeTokenSchema,
    type AdminMcpIssueToken,
} from '@languon/contracts';
import { authorizedGenerated } from './admin-api';

export const adminMcpApi = {
    audit: (query: AdminMcpAuditQuery, signal?: AbortSignal) => {
        const filters = adminMcpAuditQuerySchema.parse(query);

        return authorizedGenerated(
            (options) =>
                listAdminMcpAuditEvents({ ...options, query: filters }),
            adminMcpAuditResponseSchema,
            signal,
        );
    },
    list: (signal?: AbortSignal) =>
        authorizedGenerated(
            listAdminMcpTokens,
            adminMcpTokenListResponseSchema,
            signal,
        ),
    issue: (body: AdminMcpIssueToken) =>
        authorizedGenerated(
            (options) =>
                issueAdminMcpToken({
                    ...options,
                    body: prepareGeneratedJsonBody(
                        adminMcpIssueTokenSchema.parse(body),
                    ),
                }),
            adminMcpIssueTokenResponseSchema,
            undefined,
            false,
        ),
    revoke: (tokenId: string, reason: string) =>
        authorizedGenerated(
            (options) =>
                revokeAdminMcpToken({
                    ...options,
                    path: { tokenId },
                    body: adminMcpRevokeTokenSchema.parse({ reason }),
                }),
            adminMcpRevokeTokenResponseSchema,
            undefined,
            false,
        ),
};
import {
    issueAdminMcpToken,
    listAdminMcpAuditEvents,
    listAdminMcpTokens,
    revokeAdminMcpToken,
} from '@languon/api-client-admin';
import { prepareGeneratedJsonBody } from '@languon/browser-auth';
