/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { defineConfig } from 'tsdown';

/**
 * Vue surface for `@ilingo/validup`: the install plugin, the five
 * composables, the `<IValidup>` / `<IValidupT>` components, and the
 * `FieldTranslations` / `GroupTranslations` / `FieldValidation` Ref-shaped
 * aliases. All `@ilingo/validup` core symbols stay external — consumers
 * always have it installed alongside this package.
 *
 * Bundled declarations through rolldown-plugin-dts with vue-tsc
 * (`tsc.vue`), like `@ilingo/vue` / `@ilingo/vuelidate`: this package
 * has no SFC today, but one drops in without build-script churn, and no
 * relative specifier survives into the emitted .d.mts (#1077).
 */
export default defineConfig({
    entry: 'src/index.ts',
    format: 'esm',
    dts: { tsc: { vue: true } },
    sourcemap: true,
    clean: true,
});
