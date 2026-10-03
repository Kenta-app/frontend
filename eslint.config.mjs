import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

export default defineConfig([
    ...nextVitals,
    {
        rules: {
            // Data-loading effects intentionally transition local UI state before
            // their asynchronous requests. This project is not using React Server
            // Components, so the blanket compiler-oriented rule is not actionable.
            'react-hooks/set-state-in-effect': 'off',
            // External publisher images use arbitrary hosts and are already lazy.
            // The deployment deliberately keeps Next image optimization disabled.
            '@next/next/no-img-element': 'off',
        },
    },
    globalIgnores([
        '.next/**',
        'out/**',
        'node_modules/**',
        '_artifact_builders/**',
    ]),
]);
