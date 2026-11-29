import { defineConfig } from 'tsdown';

export default defineConfig({
    entry: [
        'src/index.ts',
        'src/store/memory.ts',
        'src/store/loader.ts',
    ],
    format: 'esm',
    // Bundled declarations: rolldown-plugin-dts runs vue-tsc, so no
    // relative `.vue` specifier survives into the emitted .d.mts (#1077).
    dts: { tsc: { vue: true } },
    sourcemap: true,
    clean: true,
});
