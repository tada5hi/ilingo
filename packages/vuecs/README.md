<p align="center">
    <img src="https://raw.githubusercontent.com/tada5hi/ilingo/HEAD/packages/vuecs/assets/logo.svg" alt="@ilingo/vuecs" width="128" height="128" />
</p>

<h1 align="center">@ilingo/vuecs</h1>

<p align="center">
    <b>Let <a href="https://www.npmjs.com/package/@vuecs/locale">@vuecs/locale</a> drive the locale of <a href="https://www.npmjs.com/package/@ilingo/vue">@ilingo/vue</a>.</b>
</p>

<p align="center">
    <a href="https://www.npmjs.com/package/@ilingo/vuecs"><img src="https://img.shields.io/npm/v/@ilingo/vuecs" alt="npm version" /></a>
    <a href="https://github.com/tada5hi/ilingo/actions/workflows/main.yml"><img src="https://github.com/tada5hi/ilingo/actions/workflows/main.yml/badge.svg" alt="CI" /></a>
    <a href="https://bundlephobia.com/package/@ilingo/vuecs"><img src="https://img.shields.io/bundlephobia/minzip/@ilingo/vuecs" alt="minzipped size" /></a>
</p>

---

An app that uses `@vuecs/locale` as the source of truth for the locale (browser detection, a persisted override, a backend-saved preference) also has to keep the ilingo locale `Ref` in step. `syncLocale(app)` does that: it watches the vuecs manager's `resolved` locale and writes it onto the `@ilingo/vue` locale, optionally narrowed onto a locale you have a catalog for. It lives in its own package so `@ilingo/vue` keeps no dependency on `@vuecs/*`.

## Installation

```bash
npm install @ilingo/vuecs @ilingo/vue @vuecs/locale vue
```

ESM only. CommonJS code can `require()` it on Node.js 22.12 or later (Node loads the ESM build through `require(esm)`). `@ilingo/vue`, `@vuecs/locale` and `vue` are peer dependencies (`@vuecs/locale` itself needs `@vuecs/core` and `@vueuse/core`).

## Usage

Install both plugins first, then call `syncLocale` once with the app:

```ts
import { install as installIlingo } from '@ilingo/vue';
import vuecsLocale from '@vuecs/locale';
import { syncLocale } from '@ilingo/vuecs';
import { createApp } from 'vue';

const app = createApp(App);
// `supported` narrows the vuecs locale onto the locales you have catalogs
// for: 'de-AT' resolves to 'de', 'fr' to the fallback.
app.use(vuecsLocale, { initial: 'auto', supported: ['en', 'de'], fallback: 'en' });
installIlingo(app, { store });

syncLocale(app);

app.mount('#app');
```

With `supported`, the resolved vuecs locale is always one of your locales, so the vuecs side (`<html lang>`, `useLocale()`, the Nuxt server render) and ilingo agree, and `syncLocale` needs no `match`. The same option exists on the `@vuecs/nuxt` `locale` module options. It was added in [tada5hi/vuecs#1798](https://github.com/tada5hi/vuecs/pull/1798).

Without `supported` (older `@vuecs/locale`), narrow on the ilingo side with `match` instead:

```ts
syncLocale(app, {
    // 'de-AT' -> 'de'; return undefined to keep the current ilingo locale
    match: (value) => {
        const language = value.split('-')[0];
        return ['en', 'de'].includes(language) ? language : undefined;
    },
});
```

`match` only changes what ilingo sees: the vuecs locale (and `<html lang>`) still holds the unmatched tag, such as `fr`.

## Behavior

- **One-way.** vuecs is the source of truth. Writing `injectLocale().value` does not change the vuecs locale; switch locales through the vuecs manager (`useLocaleManager().set('de')`).
- **Immediate.** The first sync runs inside `syncLocale`, so the first render (including a server render) already uses the vuecs locale.
- **`match(value)`** receives the resolved BCP-47 tag and returns the ilingo locale, or `undefined` to leave the ilingo locale untouched. The default is the identity.
- **No-op without vuecs.** When the `@vuecs/locale` plugin is not installed, `syncLocale` does nothing and returns a no-op stop function. When the vuecs plugin is installed but `@ilingo/vue` is not, it throws.
- **Lifecycle.** The watcher runs in an effect scope owned by the app and stops on `app.unmount()`. `syncLocale` returns a `stop()` function to end it earlier. A second call on the same app while the bridge is active returns the first call's `stop` (the first call's options stay in effect).

## API

```ts
type SyncLocaleOptions = {
    match?: (value: string) => string | undefined;
};

function syncLocale(app: App, options?: SyncLocaleOptions): () => void;
```

## License

Made with 💚

Published under [MIT License](./LICENSE).
