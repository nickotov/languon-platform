// Credential issuers/verifiers implement the credential boundary. Other application
// modules receive a verified actor and may enforce ownership or recent authentication.
const message =
    'Resolve the bearer credential and live session at the HTTP boundary. Pass the verified actor to the application operation.';

export const applicationActorConfig = {
    files: ['apps/backend/src/modules/*/application/**/*.ts'],
    ignores: [
        'apps/backend/src/modules/{authentication,admin-mcp}/application/**/*.ts',
        '**/*.test.ts',
    ],
    rules: {
        'no-restricted-syntax': [
            'error',
            {
                selector:
                    'Identifier[name=/^(accessToken|bearerToken|authorizationHeader)$/]:matches([typeAnnotation], TSPropertySignature > .key)',
                message,
            },
            {
                selector:
                    'Identifier[name="token"] > TSTypeAnnotation > TSStringKeyword, TSPropertySignature[key.name="token"] > TSTypeAnnotation > TSStringKeyword',
                message,
            },
            {
                selector:
                    'CallExpression[callee.property.name=/^(authenticate|parseBearerAuthorization)$/]',
                message,
            },
        ],
    },
};
