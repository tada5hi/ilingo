# vuecs Locale

`@ilingo/vuecs` connects [`@vuecs/locale`](https://www.npmjs.com/package/@vuecs/locale) to [`@ilingo/vue`](./vue). When vuecs owns the locale (browser detection, a persisted override, a backend-saved preference), `syncLocale(app)` writes its resolved locale onto the ilingo locale `Ref`, so every `useTranslation`, `<ITranslate>` and `v-t` follows it. It is a separate package so `@ilingo/vue` keeps no dependency on `@vuecs/*`.

## Install

```bash
npm install @ilingo/vuecs @ilingo/vue @vuecs/locale vue
```

`@ilingo/vue`, `@vuecs/locale` and `vue` are peer dependencies.

## Setup

Install both plugins, then call `syncLocale` once:

```typescript
import { install as installIlingo } from '@ilingo/vue';
import vuecsLocale from '@vuecs/locale';
import { syncLocale } from '@ilingo/vuecs';
import { createApp } from 'vue';

const app = createApp(App);
app.use(vuecsLocale, { initial: 'auto' });
installIlingo(app, { store });

const stop = syncLocale(app);

app.mount('#app');
```

## Narrowing with `match`

vuecs resolves a full BCP-47 tag (`de-AT`, `pt-BR`), which may not be a locale your catalogs carry. `match(value)` maps it onto one, or returns `undefined` to leave the ilingo locale where it is. Pass it in the one `syncLocale` call (in place of the plain `syncLocale(app)` above): a second call while the bridge is active returns the first bridge's stop handle and ignores the new options.


```typescript
const supported = ['en', 'de', 'fr'];

syncLocale(app, {
    match: (value) => {
        const language = value.split('-')[0];
        return supported.includes(language) ? language : undefined;
    },
});
```

The default `match` is the identity. ilingo's own [locale fallback chain](../guide/locales) still applies after the write, so passing `de-AT` through unchanged also works when the catalogs only have `de`.

## Behavior

| | |
|---|---|
| Direction | One-way: vuecs to ilingo. Writing `injectLocale().value` does not change the vuecs locale; switch through `useLocaleManager().set(...)` |
| First sync | Immediate, inside `syncLocale`, so the first render (also on the server) uses the vuecs locale |
| Without `@vuecs/locale` | No-op; returns a no-op `stop` |
| With `@vuecs/locale` but without `@ilingo/vue` | Throws: install `@ilingo/vue` first |
| Lifecycle | The watcher runs in an effect scope owned by the app and stops on `app.unmount()`, or when you call the returned `stop()` |
| Second call | While the bridge is active, returns the first call's `stop`; the first call's options stay in effect |

## API

```typescript
type SyncLocaleOptions = {
    match?: (value: string) => string | undefined;
};

function syncLocale(app: App, options?: SyncLocaleOptions): () => void;
```
