import config from '@tada5hi/eslint-config';

// A relative specifier without an extension survives into the emitted
// declarations, where node16/nodenext resolution cannot follow it (#1077).
// esquery regex literals cannot contain `/`, hence `\x2F`.
const RELATIVE_WITHOUT_EXTENSION = String.raw`/^\.\.?\x2F(?!.*\.(ts|vue|json)$)/`;
const RELATIVE_WITHOUT_EXTENSION_MESSAGE = 'Relative imports need an explicit extension (#1077).';

export default [
    ...await config({
        typescript: true,
        vue: true,
    }),
    {
        files: ['packages/*/src/**/*.{ts,vue}'],
        rules: {
            'no-restricted-syntax': [
                'error',
                ...[
                    'ImportDeclaration',
                    'ExportNamedDeclaration',
                    'ExportAllDeclaration',
                    'ImportExpression',
                ].map((node) => ({
                    selector: `${node}[source.value=${RELATIVE_WITHOUT_EXTENSION}]`,
                    message: RELATIVE_WITHOUT_EXTENSION_MESSAGE,
                })),
            ],
        },
    },
    {
        ignores: [
            '**/dist/**',
            '**/node_modules/**',
            '**/playground/**',
            '**/test/**',
            '**/*.d.ts',
            'docs/**',
            'packages/fs/core/**',
            'packages/vue/core/**',
            'packages/vuelidate/core/**',
            'packages/vuelidate/vue/**',
        ],
    },
];
