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
 * `dts: false` + a separate `vue-tsc` pass, matching the other Vue
 * packages (`@ilingo/vue`, `@ilingo/vuelidate`, `@ilingo/validup-vue`).
 */
export default defineConfig({
    entry: 'src/index.ts',
    format: 'esm',
    dts: false,
    sourcemap: true,
    clean: true,
});
