<p align="center">
    <img src="https://raw.githubusercontent.com/tada5hi/ilingo/HEAD/packages/ilingo/assets/logo.svg" alt="ilingo" width="128" height="128" />
</p>

<h1 align="center">ilingo</h1>

<p align="center">
    <b>Framework-agnostic i18n for TypeScript: pluggable stores, BCP-47 locale fallback, plurals and Intl formatters.</b><br>
    One lookup walks the locale chain, asks your stores in order, picks the plural form and formats the values for the locale that answered.
</p>

<p align="center">
    <a href="https://www.npmjs.com/package/ilingo"><img src="https://img.shields.io/npm/v/ilingo" alt="npm version" /></a>
    <a href="https://github.com/tada5hi/ilingo/actions/workflows/main.yml"><img src="https://github.com/tada5hi/ilingo/actions/workflows/main.yml/badge.svg" alt="CI" /></a>
    <a href="https://codecov.io/gh/tada5hi/ilingo"><img src="https://codecov.io/gh/tada5hi/ilingo/branch/master/graph/badge.svg?token=4KNSG8L13V" alt="Coverage" /></a>
    <a href="https://bundlephobia.com/package/ilingo"><img src="https://img.shields.io/bundlephobia/minzip/ilingo" alt="minzipped size" /></a>
</p>

<p align="center">
    <a href="#why-ilingo"><b>Why ilingo?</b></a>
    ·
    <a href="#installation">Installation</a>
    ·
    <a href="#usage">Usage</a>
    ·
    <a href="#store">Stores</a>
    ·
    <a href="https://ilingo.tada5hi.net">Documentation</a>
</p>

---

## Why ilingo?

| Concern | Hand-rolled `messages[locale][key]` | ilingo |
|---|---|---|
| **Locale fallback** | A `??` chain at every call site; `de-AT` misses when only `de` exists | The requested locale, its BCP-47 parents (or your `fallback`), then `en`. The closest locale wins |
| **Where catalogs live** | One import that bundles every language | `MemoryStore`, `LoaderStore` (lazy `import()` per locale and namespace), or [`FSStore`](https://www.npmjs.com/package/@ilingo/fs); several stores are asked in registration order |
| **Plurals** | `count === 1 ? one : other`, wrong for Polish or Arabic | `definePlural(...)`, picked by `Intl.PluralRules` for the locale that answered |
| **Numbers, dates, lists** | `Intl.*Format` calls with the locale passed by hand | `{{amount, number(style=currency, currency=EUR)}}` in the message |
| **Missing keys** | `undefined` or the raw key reaches the UI | `onMissingKey` decides; otherwise one console warning per key outside production |
| **Server rendering** | An async lookup leaves a placeholder in the server markup | `getSync()` returns what `get()` would, or throws `SyncUnavailableError` |

<p align="center">
    <img src="https://raw.githubusercontent.com/tada5hi/ilingo/HEAD/assets/pipeline.svg" alt="A call ilingo.get for key total with locale de-AT and data amount 42 passes five stages. The locale chain becomes de-AT, de, en. The store walk asks each store per locale and finds the message only in en. The plural stage is skipped because no count was given. The number formatter renders 42 as euro currency for the resolved locale en. The result is Total: €42.00." width="100%" />
</p>

The runtime dependencies are [`@ebec/core`](https://www.npmjs.com/package/@ebec/core), [`pathtrace`](https://www.npmjs.com/package/pathtrace) and [`smob`](https://www.npmjs.com/package/smob). On common workloads ilingo runs **up to 2× faster than `i18next`** ([benchmarks](https://ilingo.tada5hi.net/performance)).

**Table of Contents**

- [Installation](#installation)
- [Usage](#usage)
  - [Basic](#basic)
  - [Parameters](#parameters)
  - [Locales](#locales)
  - [Lazy](#lazy)
  - [Pluralization](#pluralization)
  - [Fallback locale chain](#fallback-locale-chain)
  - [Missing-key handler](#missing-key-handler)
  - [Formatters](#formatters)
  - [Authoring catalogs](#authoring-catalogs)
  - [The `IIlingo` interface](#the-iilingo-interface)
  - [Slot placeholders & `tokenize()`](#slot-placeholders--tokenize)
  - [Custom formatters](#custom-formatters)
  - [Locale negotiation](#locale-negotiation)
- [Options](#options)
- [Store](#store)
  - [Memory](#memory-store)
  - [Loader](#loader-store)
  - [Invalidation](#invalidation)
  - [FileSystem](#fs-store)
- [License](#license)

## Installation

```bash
npm install ilingo
```

ESM only. CommonJS code can `require()` it on Node.js 22.12 or later (Node loads the ESM build through `require(esm)`). Node.js 22.12 or later on the server; the package has no Node-specific imports, and CI smoke-tests the build under Node and Bun.

## Usage

### Basic

An `Ilingo` instance holds the current locale and the stores it reads from. Without a `store` it has none, and every lookup is a miss, so pass at least one. A `MemoryStore` takes a catalog built with the `defineCatalog` / `defineLocale` / `defineNamespace` / `defineTranslations` tree helpers:

```typescript
import {
    Ilingo,
    MemoryStore,
    defineCatalog,
    defineLocale,
    defineNamespace,
    defineTranslations,
} from 'ilingo';

const catalog = defineCatalog([
    // locale: de
    defineLocale('de', [
        // namespace: app
        defineNamespace('app', [
            defineTranslations({ key: 'Hallo mein Name ist {{name}}' }),
        ]),
    ]),
    // locale: en
    defineLocale('en', [
        defineNamespace('app', [
            defineTranslations({ key: 'Hello my name is {{name}}' }),
        ]),
    ]),
]);

const ilingo = new Ilingo({
    store: new MemoryStore({ data: catalog }),
    locale: 'en',
});
```

`get()` takes one context object: the `namespace`, the `key` inside it, and optionally `data`, `locale` and `count`. It resolves to the rendered string, or `undefined` for a missing key:

```typescript
await ilingo.get({
    namespace: 'app',
    key: 'key',
});
// Hello my name is {{name}}

await ilingo.get({
    namespace: 'app',
    key: 'key',
    data: {
        name: 'Peter',
    },
});
// Hello my name is Peter

await ilingo.get({
    namespace: 'app',
    key: 'key',
    data: {
        name: 'Peter',
    },
    locale: 'de',
});
// Hallo mein Name ist Peter
```

A placeholder with no matching `data` entry stays in the output as written, as the first call shows.

### Parameters

Placeholders use mustache-like `{{name}}` delimiters. Their values come from the `data` field of the context:

```typescript
import { Ilingo, MemoryStore, defineCatalog, defineLocale, defineNamespace, defineTranslations } from 'ilingo';

const ilingo = new Ilingo({
    store: new MemoryStore({
        data: defineCatalog([
            defineLocale('en', [
                defineNamespace('app', [
                    defineTranslations({ age: 'I am {{age}} years old.' }),
                ]),
            ]),
        ]),
    }),
});

await ilingo.get({
    namespace: 'app',
    key: 'age',
    data: {
        age: 18,
    },
});
// I am 18 years old.
```

### Locales

The default locale can be modified after initialization:

```typescript
import { Ilingo } from 'ilingo';

const ilingo = new Ilingo({
    // ...
});

await ilingo.get({
    namespace: 'app',
    key: 'age',
    data: {
        age: 18
    }
});
// I am 18 years old.

ilingo.setLocale('de');

await ilingo.get({
    namespace: 'app',
    key: 'age',
    data: {
        age: 18
    }
});
// Ich bin 18 Jahre alt
```

It can also be **temporarily** overwritten per call, by passing a `locale` in the
translation context:

```typescript
import { Ilingo } from 'ilingo';

const ilingo = new Ilingo({
    // ...
});

await ilingo.get({
    namespace: 'app',
    key: 'age',
    data: {
        age: 18
    }
});
// I am 18 years old.

await ilingo.get({
    namespace: 'app',
    key: 'age',
    data: {
        age: 18
    },
    locale: 'fr'
});
// J'ai 18 ans

await ilingo.get({
    namespace: 'app',
    key: 'age',
    data: {
        age: 18
    },
    locale: 'de'
});
// Ich bin 18 Jahre alt
```

### Lazy

Another option is to add translations on the fly and access them afterwards.

```typescript
import { Ilingo, MemoryStore, defineCatalog, defineLocale, defineNamespace, defineTranslations } from 'ilingo';

const ilingo = new Ilingo({
    store: new MemoryStore({
        data: defineCatalog([
            defineLocale('en', [
                defineNamespace('foo', [
                    defineTranslations({ bar: 'baz {{param}}' }),
                ]),
            ]),
            defineLocale('de', [
                defineNamespace('foo', [
                    defineTranslations({ bar: 'boz {{param}}' }),
                ]),
            ]),
        ]),
    })
});

await ilingo.get({
    namespace: 'foo',
    key: 'bar',
    data: {
        param: 'x'
    }
});
// baz x

await ilingo.get({
    namespace: 'foo',
    key: 'bar',
    data: {
        param: 'y'
    },
    locale: 'de'
});
// boz y
```

### Pluralization

Plural forms are CLDR categories (`zero | one | two | few | many | other`, `other` required); the matching form is selected via `Intl.PluralRules`. The `count` is automatically merged into `data` so `{{count}}` works without restating it.

A plural leaf is a dedicated **plural node**, built with the `definePlural` helper in TS / JS, or written as a `{ "type": "plural", "data": { ... } }` literal in JSON. A plural node is the only thing interpreted as a plural; a plain object inside `defineTranslations` is always treated as a nested key.

**TS / JS files** (inline `defineCatalog`, or loaded by `FSStore`): use the `definePlural` helper:

```typescript
import {
    Ilingo,
    MemoryStore,
    defineCatalog,
    defineLocale,
    defineNamespace,
    defineTranslations,
    definePlural,
} from 'ilingo';

const catalog = defineCatalog([
    defineLocale('en', [
        defineNamespace('cart', [
            defineTranslations({
                items: definePlural({
                    one: '{{count}} item',
                    other: '{{count}} items',
                }),
            }),
        ]),
    ]),
]);

const ilingo = new Ilingo({
    store: new MemoryStore({ data: catalog }),
});

await ilingo.get({ namespace: 'cart', key: 'items', count: 1 });  // "1 item"
await ilingo.get({ namespace: 'cart', key: 'items', count: 5 });  // "5 items"
```

**JSON files** (loaded by `FSStore`): use the literal `plural` node:

```json
{
    "type": "translations",
    "data": {
        "items": {
            "type": "plural",
            "data": {
                "one": "{{count}} item",
                "other": "{{count}} items"
            }
        }
    }
}
```

`definePlural` returns a plural node with the same runtime shape as the JSON `{ "type": "plural", "data": { ... } }` literal. The TS/JS version gives local CLDR-category autocomplete and a compile error if you misspell `other` or pass a non-CLDR key.

If the selected category is absent from the leaf, `other` is used as a fallback. A plural leaf looked up without a `count` returns its `other` form.

Plural leaves round-trip through `store.set()`: `StoreSetContext.value` accepts either a `string` or a plural **node** (`definePlural(...)` / `{ type: 'plural', data }`), not the unwrapped `PluralForms`, so the store can recognise and unwrap it on read. The `FSStore.set` persistence writes them as JSON unchanged.

### Fallback locale chain

`get()` walks an ordered fallback chain: the requested locale (the call's `locale`, else the instance locale), then its BCP-47 parents, then `en`. Duplicates are dropped and `en` always stays last:

```typescript
new Ilingo({ locale: 'pt-BR' }).getResolvedLocaleChain({ locale: 'pt-BR' });
// ['pt-BR', 'pt', 'en']
```

Override with `fallback`:

```typescript
new Ilingo({ fallback: 'es' });            // string
new Ilingo({ fallback: ['es', 'fr'] });    // array, in order
new Ilingo({                               // function: per-call
    fallback: (locale) => locale.startsWith('pt') ? ['es'] : [],
});
new Ilingo({ fallback: false });           // disable fallback entirely
new Ilingo({ fallback: [] });              // equivalent to `false`
```

- A string, a non-empty array or a function's result **replaces** the BCP-47 parents; `en` is still appended at the end. `fallback: 'es'` with locale `pt-BR` gives `['pt-BR', 'es', 'en']`.
- `false`, `[]`, or a function that returns `[]` disables fallback entirely, including `en`: the chain is just the requested locale. In the function example above, every non-`pt` locale therefore has no fallback at all.
- The terminal `en` is a constant, not the instance `locale`: `new Ilingo({ locale: 'de' })` resolves `['de', 'en']`.

The chain is walked locale-first across all stores, so the closest locale match wins regardless of store order. Within a single locale, stores are queried **serially in insertion order**, stopping at the first hit. A network-backed adapter registered after a Memory adapter is never called when the Memory adapter answers: the orchestrator does not pre-fan-out across stores.

Inspect the resolution with:

```typescript
ilingo.getResolvedLocaleChain({ locale: 'pt-BR' });
// ['pt-BR', 'pt', 'en']

await ilingo.getResolvedLocale({ namespace: 'app', key: 'hi' });
// 'pt'   (which locale actually yielded a value)
// undefined if no store had the key anywhere in the chain
```

### Missing-key handler

A key that no store has in any locale of the chain is a miss, not an error. By default `get()` resolves to `undefined` and logs `[ilingo] missing translation for "<namespace>.<key>"` once per locale, namespace and key, except when `NODE_ENV` is `production`. Pass `onMissingKey` to replace that: return a string to make it the result of `get()` (and `getSync()`), or `undefined` to keep the result `undefined`.

The handler receives the whole lookup context. `locale` is the requested locale; `resolvedLocale` is the last locale tried (the end of the chain, usually `en`).

```typescript
const ilingo = new Ilingo({
    onMissingKey: ({ namespace, key, locale }) => {
        track('i18n.miss', { namespace, key, locale });
        return `[missing: ${namespace}.${key}]`;
    },
});
```

### Formatters

Template placeholders support modifiers backed by `Intl.NumberFormat`, `Intl.DateTimeFormat`, and `Intl.ListFormat`:

```typescript
const ilingo = new Ilingo({
    store: new MemoryStore({
        data: defineCatalog([
            defineLocale('en', [
                defineNamespace('app', [
                    defineTranslations({
                        owe: 'You owe {{amount, number(style=currency, currency=EUR)}}',
                        signed: 'Signed {{date, date(dateStyle=medium, timeZone=UTC)}}',
                        invited: '{{people, list(style=long, type=conjunction)}}',
                    }),
                ]),
            ]),
        ]),
    }),
});

await ilingo.get({ namespace: 'app', key: 'owe',     data: { amount: 99 } });           // "You owe €99.00"
await ilingo.get({ namespace: 'app', key: 'signed',  data: { date: '2026-05-22T12:00:00Z' } }); // "Signed May 22, 2026"
await ilingo.get({ namespace: 'app', key: 'invited', data: { people: ['Alice', 'Bob', 'Carol'] } });
// → "Alice, Bob, and Carol"
```

`data` values are passed to a formatter as they are, so `list` takes an array and `date` a `Date`, a timestamp or an ISO string. Without a formatter, a placeholder renders `String(value)`.

Syntax:

```text
{{value}}                          plain substitution
{{value, formatter}}               formatter with no options
{{value, formatter(k=v, k2=v2)}}   formatter with options
```

The locale used to construct the `Intl.*Format` instance is the **resolved** locale (the one that actually yielded the message via the fallback chain), not the requested one. `Intl.*Format` instances are memoised per `(formatter, locale, options)` on the `Ilingo` instance, so repeated renders do not reallocate.

Option-value coercion: `42` → `42` (number), `true` / `false` → boolean, anything else → string. So `currency=EUR` becomes `{ currency: 'EUR' }`, `minimumFractionDigits=2` becomes `{ minimumFractionDigits: 2 }`.

Unknown formatter names fall back to `String(value)` and emit a one-shot dev-mode warning (silenced in `process.env.NODE_ENV === 'production'`). Malformed modifier expressions (unbalanced parens, non-identifier names) also fall back to `String(value)`, without a warning. Neither ever throws. Option values cannot contain a comma.

### Authoring catalogs

A catalog is a **tree of tagged descriptor nodes** built with four helpers:

- `defineCatalog(locales)`: the root; the value you pass to `new MemoryStore({ data })`. Its children are `defineLocale(...)` nodes.
- `defineLocale(name, children)`: one locale (`'en'`, `'de'`, …). Its children are `defineNamespace(...)` (and/or `defineTranslations(...)`) nodes.
- `defineNamespace(name, children)`: a namespace. Its children are nested `defineNamespace(...)` and/or `defineTranslations(...)` nodes.
- `defineTranslations(obj)`: a flat or key-nested map of translation strings (and `definePlural(...)` leaves).

```typescript
import {
    Ilingo,
    MemoryStore,
    defineCatalog,
    defineLocale,
    defineNamespace,
    defineTranslations,
    definePlural,
} from 'ilingo';

const catalog = defineCatalog([
    defineLocale('en', [
        defineNamespace('app', [
            defineTranslations({ greeting: 'Hi {{name}}', nav: { home: 'Home' } }), // nav.home is a dotted KEY
        ]),
        defineNamespace('cart', [
            defineTranslations({ items: definePlural({ one: '{{count}} item', other: '{{count}} items' }) }),
        ]),
    ]),
]);

const ilingo = new Ilingo({ store: new MemoryStore({ data: catalog }) });

await ilingo.get({ namespace: 'app', key: 'greeting', data: { name: 'Peter' } }); // "Hi Peter"
await ilingo.get({ namespace: 'app', key: 'nav.home' });                          // "Home"
await ilingo.get({ namespace: 'cart', key: 'items', count: 5 });                  // "5 items"
```

There are **two independent nesting hierarchies**:

- **Nested `defineNamespace`** builds a dotted **namespace**. `defineNamespace('app', [defineNamespace('nav', …)])` exposes the inner namespace as `'app.nav'`.
- **A nested object inside `defineTranslations`** builds a dotted **key**. `defineTranslations({ nav: { home: 'Home' } })` exposes the leaf as key `'nav.home'`.

`get()` keys are loose `string`s and `get()` returns `Promise<string | undefined>`. The store model is open-world (API- and loader-backed stores hold keys that aren't known at build time), so there is **no** catalog-driven key inference. `definePlural` still gives you local CLDR-category autocomplete and a compile error on a missing `other` (or a non-CLDR key), but it does not drive `get()`'s key types.

`defineCatalog` and friends are runtime functions that normalize the tree into the internal `Locales` shape (`normalizeCatalog` / `normalizeNamespaceBody` are exported for advanced use). Node types (`CatalogNode`, `LocaleNode`, `NamespaceNode`, `TranslationsNode`, `PluralNode`, `NamespaceChild`, `CatalogInput`, `NamespaceBodyInput`) and guards (`isCatalogNode`, `isLocaleNode`, `isNamespaceNode`, `isTranslationsNode`, `isPluralNode`) are exported too.

### The `IIlingo` interface

`IIlingo` is the public type contract of the orchestrator: every method on the concrete `Ilingo` class plus the `stores` map and `formatters` registry. Library code that accepts an orchestrator (`@ilingo/vue`, `@ilingo/vuelidate`, `@ilingo/validup`, …) accepts and returns `IIlingo`, so consumers can swap in test doubles or decorating wrappers without depending on the concrete class.

```typescript
import type { IIlingo } from 'ilingo';

function register(ilingo: IIlingo) {
    ilingo.registerStore(myStore); // myStore.id = Symbol.for('@scope/pkg')
}
```

`new Ilingo()` is still the way to construct an instance. Prefer `IIlingo` as the type position; reserve `Ilingo` (the class) for construction and `instanceof` checks.

`IIlingo` includes [`getSync`](#synchronous-reads-for-ssr) as a required member, mirroring `IStore`: an implementation that cannot read synchronously still provides it and throws `SyncUnavailableError`, so a caller never has to feature-detect.

### Slot placeholders & `tokenize()`

In addition to `{{var}}` data placeholders (and modifier syntax), messages can carry `{slot}` markers (single curly braces) for renderers that produce structured output rather than a string. The core `tokenize(str)` helper parses a message into `text` / `var` / `slot` tokens:

```typescript
import { tokenize } from 'ilingo';

tokenize('Hi {{user}}, please {cta} now.');
// [
//   { kind: 'text', value: 'Hi ' },
//   { kind: 'var', name: 'user' },
//   { kind: 'text', value: ', please ' },
//   { kind: 'slot', name: 'cta' },
//   { kind: 'text', value: ' now.' },
// ]
```

`tokenize()` and `template()` are parallel parsers: `template()` returns a substituted string (used by `Ilingo.format`); `tokenize()` returns tokens for VNode-producing renderers (e.g. `@ilingo/vue`'s `<ITranslateT>`). Plain `Ilingo.get()` returns a plain string (or `undefined` for a miss), so `{slot}` markers survive into the output unless a slot-aware renderer consumes them.

### Custom formatters

Register your own modifier names alongside the built-in `number` / `date` / `list`:

```typescript
const ilingo = new Ilingo({
    store: /* ... */,
    formatters: {
        upper: (value, _opts, locale) => String(value).toLocaleUpperCase(locale),
        relative: (value, _opts, locale) => {
            const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
            return rtf.format(Number(value), 'day');
        },
    },
});

await ilingo.get({
    namespace: 'app', key: 'shout',
    data: { name: 'peter' },
});
// "{{name, upper}}" → "PETER"
```

Or call `ilingo.registerFormatter(name, fn)` after construction. Custom formatters receive `(value, options, locale)`, where `options` is the parsed `{key=value, ...}` from inside the modifier parens.

`IlingoOptions.formatters` overrides win against the built-ins by name, so you can swap the default `number` formatter for a custom one if needed.

### Locale negotiation

`negotiateLocale(supported, requested)` picks the best match between a list of supported locales and a list of requested ones (typically from an HTTP `Accept-Language` header). Implements BCP-47 best-match: exact match → prefix match → parent walk.

```typescript
import { Ilingo, MemoryStore, negotiateLocale, parseAcceptLanguage } from 'ilingo';

const ilingo = new Ilingo({
    store: new MemoryStore({ data: /* ... */ }),
});

const supported = ['en', 'de', 'pt-BR'];

negotiateLocale(supported, ['pt-PT', 'pt', 'en']);
// → 'pt-BR'  (requested 'pt' matches supported 'pt-BR' as a parent prefix)

const fromHeader = parseAcceptLanguage('en-US,en;q=0.9,de;q=0.8');
// → ['en-US', 'en', 'de']

const chosen = negotiateLocale(supported, fromHeader) ?? 'en';
ilingo.setLocale(chosen);
```

`parseAcceptLanguage(header)` parses the RFC 9110 header into a quality-sorted tag list. Both functions are pure utilities: they don't mutate `Ilingo` state. Compose them with `setLocale()` to wire request-side locale negotiation in a server (Express / Hono / etc.) or client (`navigator.languages`).

## Options

`new Ilingo(options)` takes one optional object. Every field has a default:

| Option | Type | Default | Description |
|---|---|---|---|
| `store` | `IStore \| IStore[]` | none | Stores registered at construction, in order. An earlier store wins per key. Without one, every lookup is a miss |
| `locale` | `string` | `'en'` | Locale used when a call passes no `locale` |
| `fallback` | `string \| string[] \| (locale) => string[] \| false` | BCP-47 parents | Locales tried after the requested one, before `en`. See [Fallback locale chain](#fallback-locale-chain) |
| `onMissingKey` | `(ctx) => string \| undefined` | warn once, outside production | Decides the result of a miss. See [Missing-key handler](#missing-key-handler) |
| `formatters` | `Record<string, Formatter>` | `number`, `date`, `list` | Extra formatters, added to the built-ins. See [Custom formatters](#custom-formatters) |

The instance methods besides `get()` / `getSync()`:

| Method | Description |
|---|---|
| `setLocale(locale)` / `getLocale()` / `resetLocale()` | Change, read, or reset (to `'en'`) the instance locale |
| `registerStore(store)` | Add a store after construction. A no-op when a store with the same `id` is already registered ([details](#registering-stores-registerstorestore)) |
| `registerFormatter(name, fn)` | Add a formatter to the instance's registry |
| `getLocales()` | Every locale any store knows, deduplicated |
| `getResolvedLocaleChain(ctx)` / `getResolvedLocale(ctx)` | The chain a lookup would walk, and the locale that actually answered |
| `clone(overrides?)` | A new instance with the same locale, fallback, handler and stores; `overrides.store` goes **before** the inherited stores. The formatter registry is shared with the parent |
| `merge(instance)` | Append another instance's stores, skipping any whose `id` is already present |
| `format(message, data, locale?)` | Render a template string directly, with this instance's formatters |

## Store

A store implements the read `IStore` port: `id`, `get`, [`getSync`](#synchronous-reads-for-ssr), `getLocales`. ilingo is **read-first**: the orchestrator only ever *reads* (it never calls `set`), so that's the whole required contract. The read is required in **both idioms** (same as confinity's `IStore` and locter's `IReader`), and an adapter that can't read without I/O implements `getSync` by declining (`throwSyncUnavailable(context, this.id)`). **Writing** is an opt-in capability: `IMutableStore` adds `set(ctx)` and is implemented by `MemoryStore` (in-memory), `LoaderStore` (loads the namespace first, then writes and notifies invalidation listeners) and `FSStore` (disk); integration packages such as `@ilingo/validup` ship an `extendStore(store)` helper that takes an `IMutableStore`, and `isMutableStore(store)` is the runtime guard. Caching layers the same way: [`IInvalidatingStore`](#invalidation). `has`, `delete`, `getKeys`, and batch `getAll` were each considered and deferred; see the JSDoc on `IStore` in `packages/ilingo/src/store/types.ts` for the per-method rationale.

### Registering stores: `registerStore(store)`

`Ilingo` holds its stores in a `public readonly stores: Map<symbol | string, IStore>`, keyed by each store's own `id` identity, queried serially in insertion order (first hit wins). Add stores with `registerStore`:

```typescript
const ilingo = new Ilingo({ store: appStore }); // constructor seeds the first store
ilingo.registerStore(overrideStore);            // anonymous Symbol() id → always added
ilingo.registerStore(libraryStore);             // libraryStore.id = Symbol.for('@me/lib') → idempotent
```

- **Anonymous `id`** (a fresh `Symbol()`, the `MemoryStore` default): the store is always added, since each `Symbol()` is unique.
- **Stable `id`** (a `Symbol.for('@scope/pkg')` set on the store): idempotent. Registration is a no-op (keeping the existing store) when a store with that `id` is already present, so re-registering, even from a duplicate package copy, never stacks duplicates. This is how `@ilingo/validup` and `@ilingo/vuelidate` register their catalogs: each ships a catalog store keyed by its exported `STORE_ID`, added with `ilingo.registerStore(createMemoryStore())`.

Because a `namespace` is a **shared key-space** (the walk falls through store-by-store per *missing key*), registering an app store before a library's catalog lets the app add or override individual keys of that namespace while the library supplies the defaults. `Ilingo` implements the `IIlingo` interface; type against `IIlingo` when you want to accept any orchestrator implementation.

### Memory Store

`MemoryStore` keeps a catalog in memory and answers both `get()` and `getSync()` without I/O. It is not added automatically: an `Ilingo` constructed without `store` has no stores at all. The `store` option takes one store or an array, registered in order.

```typescript
const store = new MemoryStore({
    data: catalog,                     // CatalogInput: defineCatalog([...]), a LocaleNode or LocaleNode[]
    id: Symbol.for('@my-app/catalog'), // optional; defaults to a fresh Symbol('MemoryStore')
});

await store.set({ locale: 'en', namespace: 'app', key: 'bye', value: 'Goodbye' });
store.setSync({ locale: 'en', namespace: 'app', key: 'hi', value: 'Hello' }); // seed without await
store.getLocalesSync();                                                      // ['en', ...]
```

### Loader Store

For browser / SPA apps with code-split locale chunks, `LoaderStore` lazy-loads translation data via a user-supplied function and caches the result per `(locale, namespace)`:

```typescript
import { Ilingo, LoaderStore } from 'ilingo';

const ilingo = new Ilingo({
    store: new LoaderStore({
        loader: async (locale, namespace) => {
            // The module default is a translations node (`{ "type": "translations", "data": { ... } }`,
            // or `export default defineTranslations({ ... })` for TS/JS chunks).
            const m = await import(`./locales/${locale}/${namespace}.json`);
            return m.default;
        },
        locales: ['en', 'de', 'fr'],   // optional; answers `getLocales()`
    }),
});

await ilingo.get({ namespace: 'cart', key: 'items', count: 3 });
// First call loads `./locales/en/cart.json`; subsequent calls hit the cache.
```

Concurrent `get()`s for the same `(locale, namespace)` share one loader invocation. Misses (loader returning `undefined`) are cached too, so the loader isn't re-called for keys it has no answer for. A loader that **rejects** is not cached: the rejection propagates out of `get()`, and the next lookup calls the loader again.

### Synchronous reads for SSR

`get()` is a `Promise`, which is a problem for server-side rendering: a Vue `computedAsync` renders its placeholder first, the placeholder ends up in the HTML, and the client's first render then mismatches it. `getSync(ctx)` walks the same locale chain and the same stores without awaiting, so the first render is the real string on both sides of the hydration boundary ([#988](https://github.com/tada5hi/ilingo/issues/988)):

```typescript
const ilingo = new Ilingo({ store: new MemoryStore({ data: catalog }), locale: 'de' });

ilingo.getSync({ namespace: 'app', key: 'hi', data: { name: 'Peter' } }); // 'Hallo Peter'
```

A synchronous read has the same **two** outcomes as the asynchronous one: a value, or a failure:

| Async | Sync | Meaning |
|---|---|---|
| resolves `Leaf` | returns the string | hit |
| resolves `undefined` | returns `undefined` | **definite** miss |
| rejects | throws `SyncUnavailableError` | a store would need I/O |

Whenever `getSync()` returns, the value is exactly what `await get(ctx)` would produce: same fallback chain, same plural form, same interpolation, same `onMissingKey` routing. A sentinel return value was considered and rejected: it invents a third outcome async doesn't have, and shares a channel with `undefined`, whereas callers must distinguish "no such key" (fall back) from "ask me later" (don't).

```typescript
import { isSyncUnavailableError } from 'ilingo';

try {
    const value = ilingo.getSync(ctx);   // undefined ⇒ the key really is missing
} catch (e) {
    if (!isSyncUnavailableError(e)) throw e;
    const value = await ilingo.get(ctx); // a store needs I/O
}
```

`getSync` is part of `IStore`, so every store provides it:

- `MemoryStore`: always answers; `undefined` is always a definite miss.
- `LoaderStore`: answers for `(locale, namespace)` pairs already loaded, throws otherwise (it does not start a load).
- `FSStore`: answers cold or warm, reading the file off disk synchronously via `locter`'s sync twins; throws only for a module that needs an asynchronous `import()` (a malformed file propagates its real parse error).
- An async-only store (HTTP, DB): `getSync(context) { throwSyncUnavailable(context, this.id); }`.

One behavioural note: because a genuinely missing key must resolve *identically* on both paths, `onMissingKey` runs for `getSync()` too. A consumer that seeds from it (`@ilingo/vue` does) therefore reaches the handler twice per missing key: once for the seed, once for the async pass. Pure handlers are unaffected; handlers with side effects (telemetry) should dedupe on `(locale, namespace, key)`. The built-in warn-once default already shares its memo across both paths, so a miss still warns once.

`@ilingo/vue` consumes all of this automatically; see the [SSR recipe](https://ilingo.tada5hi.net/recipes/ssr).

#### Error shape

`SyncUnavailableError` extends `IlingoError`, which extends [`@ebec/core`](https://github.com/tada5hi/ebec)'s `BaseError`, the same base [locter](https://www.npmjs.com/package/locter) and [validup](https://www.npmjs.com/package/validup) build on. So it carries a `code` (`SYNC_UNAVAILABLE_ERROR`), an optional `cause`, the structured `locale` / `namespace` / `key` / `storeId` fields naming the lookup that declined, and a `toJSON()` that keeps all of them across a transport boundary.

Prefer `isSyncUnavailableError(e)` over a bare `instanceof`. It is marker-based (`Symbol.for`), so it holds when the error was constructed by a *different copy* of ilingo (thrown inside `@ilingo/fs`, caught in your app), and it also matches an error rehydrated from `toJSON()`, which a plain `instanceof` cannot. `isIlingoError` is the same guard one level up, for catching anything ilingo threw:

```typescript
import { isIlingoError } from 'ilingo';

try {
    // ...
} catch (e) {
    if (isIlingoError(e)) {
        console.error(e.code, e.message);   // e.g. SYNC_UNAVAILABLE_ERROR
    }
}
```

### Invalidation

Stores that cache lookups can implement `IInvalidatingStore`:

```typescript
export interface IInvalidatingStore extends IStore {
    invalidate(locale?: string, namespace?: string): void;
    on(event: 'invalidate', listener: (locale?: string, namespace?: string) => void): () => void;
}
```

Drop scoped cache entries with `invalidate(locale?, namespace?)`: `()` drops everything, `('en')` drops all namespaces for `en`, `('en', 'app')` drops just one namespace. Subscribe to invalidation events via `on('invalidate', cb)` to react to file changes or manual drops.

Both `LoaderStore` and `FSStore` implement this interface. The Vue composable (`@ilingo/vue`) subscribes automatically, so file changes under `FSStore({ watch: true })` trigger a re-render without a remount.

Detect via the `isInvalidatingStore(store)` type guard before subscribing.

### FS Store

The [FSStore](https://www.npmjs.com/package/@ilingo/fs) is a Store which access
the FileSystem for locating namespace files of different locales.


## License

Made with 💚

Published under [MIT License](./LICENSE).
