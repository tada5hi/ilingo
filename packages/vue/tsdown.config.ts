import { defineConfig } from 'tsdown';
import Vue from 'unplugin-vue/rolldown';

export default defineConfig({
    entry: 'src/index.ts',
    format: 'esm',
    // Bundled declarations: rolldown-plugin-dts runs vue-tsc, so no
    // relative `.vue` specifier survives into the emitted .d.mts (#1077).
    dts: { tsc: { vue: true } },
    sourcemap: true,
    clean: true,
    plugins: [Vue()],
});
