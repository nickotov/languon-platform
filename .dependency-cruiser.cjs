module.exports = {
    forbidden: [
        {
            name: 'no-runtime-cycles',
            severity: 'error',
            from: {},
            to: { circular: true },
        },
    ],
    options: {
        doNotFollow: { path: 'node_modules' },
        includeOnly: '^(apps/[^/]+/src|packages/[^/]+/src|web-dev-panel/src)/',
        exclude: '\\.(stories|test|spec)\\.[cm]?[jt]sx?$',
        tsConfig: {
            fileName:
                process.env.LANGUON_CRUISE_TSCONFIG ?? 'tsconfig.base.json',
        },
    },
};
