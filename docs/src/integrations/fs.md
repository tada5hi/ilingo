# File System

The `@ilingo/fs` package provides `FSStore` — an `IStore` adapter that lazy-loads translations from disk and persists `set()` calls back as JSON.

## Install

```bash
npm install @ilingo/fs
```

## Usage

```typescript
import { Ilingo } from 'ilingo';
import { FSStore } from '@ilingo/fs';

const ilingo = new Ilingo({
    store: new FSStore({ directory: './language' }),
});
```

Locale strings live in subdirectories — one per locale — with one file per namespace:

```bash
└── language
    ├── de
    │   ├── app.json
    │   └── forum.json
    └── en
        ├── app.json
        └── forum.json
```

A **dotted namespace maps to a dotted filename**: a `defineNamespace('app.nav', …)` slice (namespace `app.nav`) is loaded from `<locale>/app.nav.json`. The filename — minus extension — *is* the namespace you pass to `get`.

## Supported file extensions

`FSStore` resolves `<directory>/<locale>/<namespace>.<ext>` across the following extensions, in order:

`.ts`, `.mts`, `.js`, `.mjs`, `.cjs`, `.json`, `.conf`

Loading is provided by [`locter`](https://github.com/Tada5hi/locter) — first match wins.

A `.ts` / `.mts` file is loaded through Node's native type stripping. When it uses syntax that stripping cannot erase (an `enum`, a parameter property, a `namespace`), locter retries it with a transpiling loader. The fallback applies to both `get()` and `getSync()`, so such a file needs no build step. A file that fails to parse at all still throws its real error on every read; the namespace is not cached as empty.

## File formats

Each file holds a single namespace's **translations node** — a `{ "type": "translations", "data": { … } }` object. Plurals are plural nodes inside `data`.

### JSON

```json
{
    "type": "translations",
    "data": {
        "greeting": "Hello, {{name}}!",
        "nested": {
            "deep": "Deep value"
        },
        "cart": {
            "items": {
                "type": "plural",
                "data": {
                    "one": "{{count}} item",
                    "other": "{{count}} items"
                }
            }
        }
    }
}
```

### TypeScript / JavaScript (ESM)

The default export is a translations node — build it with `defineTranslations` (and `definePlural` for plurals):

```typescript
import { defineTranslations } from 'ilingo';

export default defineTranslations({
    greeting: 'Hello, {{name}}!',
});
```

### CommonJS

```javascript
const { defineTranslations } = require('ilingo');

module.exports = defineTranslations({
    greeting: 'Hello, {{name}}!',
});
```

## Multiple directories

Pass an array to layer translations. Later directories merge into earlier ones via `smob`:

```typescript
const store = new FSStore({
    directory: ['./language', './overrides'],
});
```

For each `(locale, namespace)`, files from both directories are loaded and merged. Later directories win on conflicts.

## Persistence

`FSStore.set(...)` writes the updated namespace back to disk as JSON:

```typescript
await store.set({
    locale: 'en',
    namespace: 'app',
    key: 'greeting',
    value: 'Hello, {{name}}!',
});
// → ./language/en/app.json
```

By default writes go to the **first configured directory**. Pass `writeDirectory` to split read and write paths:

```typescript
const store = new FSStore({
    directory: ['./language', './overrides'],
    writeDirectory: './overrides',
});
```

Writes are **atomic** — `FSStore` writes to a temporary file in the same directory then `rename`s it over the target. The full merged record is serialised; sibling keys are preserved.

If the original source for a namespace was a `.ts`/`.js`/`.cjs` file, that file is left untouched. The new `.json` lives alongside it. On the next load, `smob` merges both — the newer JSON wins.

## Synchronous reads (SSR)

`FSStore` answers [`getSync`](/guide/stores#synchronous-reads-getsync) for real, not merely from a warm cache: [`locter`](https://github.com/tada5hi/locter) provides a synchronous twin for every read it dispatches, so a **cold** namespace is read from disk on the spot.

```typescript
const ilingo = new Ilingo({ store: new FSStore({ directory: './language' }) });

ilingo.getSync({ namespace: 'app', key: 'hi' });   // 'Hello' — no warm-up, no await
```

So a server-rendered Vue tree emits real translations on its **first** pass — no priming step, no hydration payload, no mismatch. Every extension in the matrix above works on both paths, since each locter reader has a sync twin.

::: tip The read blocks — on purpose
`getSync` must not start work whose result it cannot return. Synchronous I/O returns its result; an `import()` does not. One glob plus one file read per `(locale, namespace)`, cached for the process lifetime, so the cost is paid once per namespace.

If blocking during a render doesn't suit your deployment, prime the store — `await store.loadNamespace('app', locale)`, or the new `store.loadNamespaceSync('app', locale)` at start-up — and `getSync` finds everything cached.
:::

Two failure modes stay distinct: a module that can only load through an asynchronous `import()` raises `SyncUnavailableError` so the caller falls back to `get()`, while a malformed file propagates its real parse error (the async load would fail identically — it isn't a "not available yet").

Note the interaction with watch mode: an `invalidate` drops the cached namespace, so the next read goes back to disk.

## Watch mode (dev hot-reload)

`FSStore({ watch: true })` keeps the cache in sync with the filesystem via [chokidar](https://github.com/paulmillr/chokidar). Each file change under the configured `directory` paths invalidates the matching `(locale, namespace)` cache entry and emits an `invalidate` event:

```typescript
import { FSStore } from '@ilingo/fs';

const store = new FSStore({
    directory: './language',
    watch: process.env.NODE_ENV !== 'production',
});

store.on('invalidate', (locale, namespace) => {
    console.log(`[i18n] reloaded ${locale}/${namespace}`);
});
```

`@ilingo/vue`'s `useTranslation` subscribes to these events automatically — editing a translation file refreshes the rendered component without a remount.

### Optional peer dependency

`chokidar` is **not** a hard dependency of `@ilingo/fs`. Install it explicitly when enabling `watch: true`:

```bash
npm i -D chokidar
```

If chokidar isn't installed and `watch: true` is set, the store logs a clear error and continues without watching (so production builds aren't broken by a missing dev dep).

### Manual invalidation

Even without watch mode, you can drop cache entries manually — useful when an external process (CMS, deploy script) updates a translation file:

```typescript
store.invalidate('en', 'app');   // drop one (locale, namespace)
store.invalidate('en');          // drop all namespaces for en
store.invalidate();              // drop everything
```

### Cleanup

Call `store.close()` on app shutdown and in tests to stop the watcher and detach listeners. Idempotent.

## When to use

- Translation files are part of the codebase and edited by humans (translators, contributors).
- You want hot-reloading: `FSStore` lazy-loads per namespace on first access, so dev-server restarts are not needed. Pair with `watch: true` for instant in-process refresh.
- You need durable runtime edits (CMS-like flows): the persistence story round-trips cleanly.

For network-loaded translations, see [`LoaderStore`](/guide/stores#loaderstore) or write a custom store — see [Guide → Stores → Writing a custom store](/guide/stores).
