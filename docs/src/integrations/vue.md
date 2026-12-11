# Vue

`@ilingo/vue` is a Vue 3 plugin that wires the `Ilingo` instance and a reactive locale `Ref` into your app via `provide` / `inject`.

## Install

```bash
npm install @ilingo/vue
```

## Plugin setup

```typescript
import { install } from '@ilingo/vue';
import { MemoryStore, defineCatalog, defineLocale, defineNamespace, defineTranslations } from 'ilingo';
import { createApp } from 'vue';
import App from './App.vue';

const store = new MemoryStore({
    data: defineCatalog([
        defineLocale('en', [defineNamespace('app', [defineTranslations({ hi: 'Hello, {{name}}!' })])]),
        defineLocale('de', [defineNamespace('app', [defineTranslations({ hi: 'Hallo, {{name}}!' })])]),
    ]),
});

const app = createApp(App);
install(app, { store, locale: 'en' });
app.mount('#app');
```

`install(app, input)` accepts:

| Input | Effect |
|---|---|
| `undefined` | Creates a fresh `Ilingo` and provides it |
| `Ilingo` | Uses (or merges into) the existing instance |
| `{ store, locale }` | Adds the store to the existing instance, or creates one |

`install` is **idempotent and merge-aware** — calling it multiple times never clobbers existing wiring. `@ilingo/vuelidate` exploits this to chain its own installation.

## `useTranslation` composable

```vue
<script setup>
import { ref } from 'vue';
import { useTranslation } from '@ilingo/vue';

const count = ref(1);
const greeting = useTranslation({
    namespace: 'app',
    key: 'hi',
    data: { name: 'Paul' },
});
const items = useTranslation({
    namespace: 'cart',
    key: 'items',
    count,
});
</script>

<template>
    <p>{{ greeting }}</p>
    <p>{{ items }}</p>
    <button @click="count++">Add item</button>
</template>
```

`useTranslation(ctx)` returns a `Ref<string>` that re-renders when any reactive input — `locale`, `data`, `count` — changes. `count` accepts `MaybeRef<number>`.

### The first render is not a placeholder

The ref is a `computedAsync` over `Ilingo.get()`, so it needs an initial value before the promise settles. It is seeded with [`Ilingo.getSync()`](../guide/stores#synchronous-reads-getsync) — the synchronous read path — which means an in-memory catalog renders the **real string on the very first pass**, not the `namespace.key` placeholder ([#988](https://github.com/tada5hi/ilingo/issues/988)).

That is what makes server-side rendering work: the SSR markup carries the translation, and the client's first render produces the same text instead of a hydration mismatch. Nothing to opt into — `useTranslation`, `<ITranslate>`, `<ITranslateT>` and `useScopedCatalog().t` all do it.

`FSStore` is seeded too, cold or warm: it reads a namespace file from disk synchronously. Stores that need asynchronous I/O (a `LoaderStore` before its chunk has loaded, a remote adapter) can't answer synchronously, so those keys still start at the placeholder and settle a tick later. See the [SSR recipe](../recipes/ssr#_5-the-first-render-getsync) for warming them up before a server render.

### Calling it outside a component

`useTranslation` ties its cleanup (the store `invalidate` subscriptions and the `computedAsync` watcher) to the active effect scope, so it belongs in `setup()`. It can also run outside a component, for example under `app.runWithContext()` while building plugin options. There is no scope to clean up with in that case, so wrap the call in your own `effectScope()` and stop it when the value is no longer needed ([#1075](https://github.com/tada5hi/ilingo/issues/1075)):

```ts
import { effectScope } from 'vue';
import { useTranslation } from '@ilingo/vue';

const scope = effectScope();
const label = app.runWithContext(() => scope.run(() => useTranslation({ namespace: 'app', key: 'save' }))!);

// later, when the label is no longer used
scope.stop();
```

Without a scope the ref still works, but its subscriptions live as long as the stores do.

## Batch translations: `useTranslations`

A component with ten strings does not need ten `useTranslation` calls. `useTranslations(elements)` takes the same contexts and returns one reactive map keyed by each element's `key`; `useTranslationsForNamespace(namespace, elements)` takes the namespace once:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { useTranslations, useTranslationsForNamespace } from '@ilingo/vue';

const count = ref(2);
const t = useTranslationsForNamespace('app', [
    { key: 'save' },
    { key: 'items', data: { count } },
] as const);

const labels = useTranslations([
    { namespace: 'app', key: 'cancel' },
    { namespace: 'form', key: 'name' },
] as const);
</script>

<template>
    <button>{{ t.save }}</button>
    <p>{{ t.items }}</p>
    <label>{{ labels.name }}</label>
</template>
```

- The map is typed from the `const` tuple (`TranslationsMap<T>`), so `t.saev` is a type error.
- Each entry is a `useTranslation`: the first render is [seeded synchronously](#the-first-render-is-not-a-placeholder), `data` / `count` refs and the locale stay reactive, invalidation re-runs the entry, and cleanup follows the active effect scope (same rules as [outside a component](#calling-it-outside-a-component)).
- Elements that share a `key` (the same key in two namespaces) overwrite each other: the last one wins.
- Read entries off the map (`t.save`); destructuring (`const { save } = t`) copies the current string and loses reactivity.

## Lookups for plain functions: `useTranslate` / `useTranslateSync`

Some helpers return visible text from a plain function: a date formatter, a status label, a table column definition. They cannot hold a `Ref`. Two lookups over the injected instance and the locale value **at call time** cover them, named like [`get` / `getSync`](../guide/stores#synchronous-reads-getsync):

- `useTranslate()` returns `(ctx: GetContext) => Promise<string>`. It awaits store I/O, so a lazy store resolves the real translation. Any store or formatter error rejects.
- `useTranslateSync()` returns `(ctx: GetContext) => string`, for code that cannot await.

`createTranslate(instance, locale)` and `createTranslateSync(instance, locale)` build the same functions from an explicit `IIlingo` and a locale `Ref`, getter or string:

```ts
import { createTranslate, useTranslateSync } from '@ilingo/vue';
import type { App } from 'vue';

// with the app (works anywhere), or useTranslateSync() in setup() / app.runWithContext()
export function createStatusLabel(app: App) {
    const translate = useTranslateSync(app);

    return (status: 'open' | 'closed') => translate({ namespace: 'status', key: status });
}

// without Vue's injection context, awaiting a lazy store
const translate = createTranslate(ilingo, () => locale.value);
const label = await translate({ namespace: 'status', key: 'open' });
```

A missing key gives the `<namespace>.<key>` placeholder in both. The sync lookup reads through [`Ilingo.getSync()`](../guide/stores#synchronous-reads-getsync) and rethrows any store or formatter error (a plain helper is not on the mount path, so there is no reason to swallow it), with one exception: a `SyncUnavailableError` (the store cannot answer without I/O) returns the placeholder and starts the async lookup in the background. A lazy store (a `LoaderStore`, a remote adapter) then loads that namespace, and a later call returns the real string. The value already returned does not update, and a failed background load is dropped; use `useTranslate` where the caller can await. Pass `ctx.locale` to override the current locale for one call.

## `<ITranslate>` component

For inline use:

```vue
<template>
    <ITranslate path="app.hi" :data="{ name: 'Peter' }" />
    <!-- "Hello, Peter!" -->
</template>
```

`path` is `namespace.key`. The component is auto-registered by the plugin.

## `<ITranslateT>` — slot-aware interpolation

For messages that need inline HTML or component fragments (links, bold runs, icons), `<ITranslateT>` extends `<ITranslate>` with **slot placeholders**. Single-curly `{slot}` markers in the message are filled by named scoped slots:

```vue
<template>
    <ITranslateT path="app.welcome" :data="{ user: 'Peter' }">
        <template #cta>
            <a href="/start">get started</a>
        </template>
    </ITranslateT>
    <!-- → <span>Hi Peter, please <a href="/start">get started</a> to continue.</span> -->
</template>
```

Message: `"Hi {{user}}, please {cta} to continue."`. The `{{var}}` placeholders still resolve from `data`; `{slot}` placeholders pull from named scoped slots.

- Default wrapper element is `<span>`; override with `tag="p"`, `tag="div"`, etc. Pass `tag=""` to render a fragment with no wrapper.
- Unfilled slot placeholders stay as literal `{slot}` text — never throws.
- Reacts to `path` prop changes (no stale namespace/key after a dynamic flip).

## `v-t` directive

For elements whose entire `textContent` is a single translation, the `v-t` directive avoids the wrapping component:

```vue
<template>
    <p v-t="'app.greeting'"></p>
    <p v-t="{ path: 'app.greet', data: { name: 'Peter' } }"></p>
    <p v-t="{ namespace: 'cart', key: 'items', count: 3 }"></p>
</template>
```

The directive writes the translation to `el.textContent` and reacts to locale changes — element identity is preserved (no remount on locale flip). In-flight lookups are cancelled when the binding or locale changes again, so a stale translation can't clobber a newer one.

Registered globally by `install()`. Opt out per-app:

```typescript
install(app, { store, directives: false });
```

## `useScopedCatalog` — per-component message scope

Some components (modals, embedded widgets, marketing sections) ship their own strings. `useScopedCatalog` creates a fresh `Ilingo` whose stores resolve scoped messages first, then fall back to the parent app's stores:

```vue
<script setup>
import { useScopedCatalog, useTranslation } from '@ilingo/vue';

// Use `t` in the SAME component — Vue's provide/inject can't reach
// the current setup's own provides.
const { t } = useScopedCatalog({
    messages: {
        en: { modal: { greeting: 'Welcome to the modal!' } },
    },
});

const greeting = t({ namespace: 'modal', key: 'greeting' });
</script>
```

Descendant components can use plain `useTranslation` — they receive the scoped instance via inject. Siblings outside the subtree continue to see the parent's stores. On unmount, the scoped instance becomes unreachable and is garbage-collected.

## Accessing the locale

```vue
<script setup>
import { injectLocale } from '@ilingo/vue';

const locale = injectLocale();

function setLocale (next) {
    locale.value = next;
}
</script>

<template>
    <button @click="setLocale('en')">EN</button>
    <button @click="setLocale('de')">DE</button>
</template>
```

`injectLocale()` returns the reactive `Ref<string>` that backs the entire app's translations. Mutating it re-renders every `useTranslation` consumer and every `<ITranslate>` instance.

`injectIlingo()` returns the underlying `Ilingo` instance if you need imperative `await ilingo.get(...)` calls.

## Patterns

### Locale-switcher

```vue
<script setup>
import { injectLocale } from '@ilingo/vue';

const locale = injectLocale();
const locales = [
    { code: 'en', label: 'English' },
    { code: 'de', label: 'Deutsch' },
    { code: 'fr', label: 'Français' },
];
</script>

<template>
    <select v-model="locale">
        <option v-for="l in locales" :key="l.code" :value="l.code">
            {{ l.label }}
        </option>
    </select>
</template>
```

### Loading from disk

Combine with `@ilingo/fs` to lazy-load locales as the user switches languages:

```typescript
import { Ilingo } from 'ilingo';
import { FSStore } from '@ilingo/fs';
import { install } from '@ilingo/vue';

const ilingo = new Ilingo({
    store: new FSStore({ directory: './public/locales' }),
});

install(app, ilingo);
```
