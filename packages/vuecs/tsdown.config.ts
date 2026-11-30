/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { defineConfig } from 'tsdown';

/**
 * `@vuecs/locale` bridge for `@ilingo/vue`. Every peer (`@ilingo/vue`,
 * `@vuecs/locale`, `vue`) stays external.
 *
 * Declarations are bundled into one `.d.mts` (`dts: { tsc: { vue: true } }`),
 * matching the other Vue packages, so no relative specifier reaches the
 * published types (#1077).
 */
export default defineConfig({
    entry: 'src/index.ts',
    format: 'esm',
    dts: { tsc: { vue: true } },
    sourcemap: true,
    clean: true,
});
