<p align="center">
    <img src="https://raw.githubusercontent.com/tada5hi/ilingo/HEAD/packages/validup-vue/assets/logo.svg" alt="@ilingo/validup-vue" width="128" height="128" />
</p>

<h1 align="center">@ilingo/validup-vue</h1>

<p align="center">
    <b>The <a href="https://vuejs.org">Vue 3</a> plugin for <a href="https://www.npmjs.com/package/@ilingo/validup">@ilingo/validup</a>: composables, renderless components, and the install hook.</b>
</p>

<p align="center">
    <a href="https://www.npmjs.com/package/@ilingo/validup-vue"><img src="https://img.shields.io/npm/v/@ilingo/validup-vue" alt="npm version" /></a>
    <a href="https://github.com/tada5hi/ilingo/actions/workflows/main.yml"><img src="https://github.com/tada5hi/ilingo/actions/workflows/main.yml/badge.svg" alt="CI" /></a>
    <a href="https://bundlephobia.com/package/@ilingo/validup-vue"><img src="https://img.shields.io/bundlephobia/minzip/@ilingo/validup-vue" alt="minzipped size" /></a>
</p>

<p align="center">
    <a href="#installation"><b>Installation</b></a>
    ·
    <a href="#quick-start">Quick start</a>
    ·
    <a href="#composables">Composables</a>
    ·
    <a href="#component">Components</a>
</p>

---

Show validup's issues as translated messages in a Vue 3 form without writing the reactivity yourself. The composables and components here inject the app's `Ilingo` and locale from [`@ilingo/vue`](https://www.npmjs.com/package/@ilingo/vue), translate through [`@ilingo/validup`](https://www.npmjs.com/package/@ilingo/validup), re-run when the locale or the issues change, and seed their first value synchronously so a server render already contains the messages.

The package provides the install hook, five composables, the `<IValidup>` / `<IValidupT>` / `<IFieldValidation>` renderless components, and the `FieldTranslations` / `GroupTranslations` / `FieldValidation` aliases. It mirrors the `validup` → `@validup/vue` split, so the framework-agnostic message layer (`@ilingo/validup`) stays free of Vue; [`@ilingo/vuelidate`](https://www.npmjs.com/package/@ilingo/vuelidate) is the equivalent for Vuelidate.

## Installation

```bash
npm install @ilingo/validup-vue @ilingo/validup @ilingo/vue ilingo validup @validup/vue vue @vueuse/core
```

ESM only. CommonJS code can `require()` it on Node.js 22.12 or later (Node loads the ESM build through `require(esm)`). Every package in the command except `@ilingo/validup-vue` itself is a peer dependency; `@ebec/core` comes along as a regular dependency.

## Quick start

```vue
<script setup lang="ts">
import { defineIssueItem, IssueCode } from '@ebec/core';
import { Container } from 'validup';
import { useValidup } from '@validup/vue';
import { useTranslationsForField } from '@ilingo/validup-vue';
import { reactive } from 'vue';

const formState = reactive({ email: '' });
const container = new Container<{ email: string }>();
// container.mount('email', isString) ...

const $v = useValidup(container, formState);
const emailErrors = useTranslationsForField($v.fields.email);
</script>

<template>
    <input v-model="$v.fields.email.$model" />
    <small v-for="t in emailErrors" :key="t.issue.code">{{ t.message }}</small>
</template>
```

Main entry plumbing (`app.use` order matters: `@ilingo/vue` first):

```typescript
import { createApp } from 'vue';
import { install as installIlingo } from '@ilingo/vue';
import { install as installIlingoValidup } from '@ilingo/validup-vue';
import App from './App.vue';

const app = createApp(App);
installIlingo(app, { locale: 'en' });
installIlingoValidup(app);  // looks up the Ilingo from @ilingo/vue
app.mount('#app');
```

## API

### Vue plugin

```typescript
import { install } from '@ilingo/validup-vue';

install(app);
```

Looks up the `Ilingo` instance previously installed by `@ilingo/vue` and registers `createMemoryStore()` from `@ilingo/validup/store/memory` (the EN / DE / FR / ES catalog) onto it. `install` is also the plugin's default export, so `app.use(plugin)` works the same way. Throws a pointed error when called without a pre-installed `Ilingo`, which is better than silently constructing a second instance that `<ITranslate>` and `useTranslation()` wouldn't see. Idempotent: the store is keyed by `STORE_ID`, so re-calling won't stack duplicate catalogs.

### Composables

| Export | What it does |
|--------|--------------|
| `useTranslationsForIssues(issues, locale?)` | `MaybeRefOrGetter<Issue[]>` → reactive `Ref<IssueTranslation[]>`. Flattens to leaves and translates each. The optional second argument (`MaybeRefOrGetter<string \| undefined>`) overrides the app locale. |
| `useTranslationsForField(fieldState)` | `MaybeRef<FieldState>` from `@validup/vue` → reactive translations of the field's `$errors`, as `@validup/vue` exposes them: issues from required mounts show right away, issues from optional mounts once the field is dirty. |
| `useTranslationsForComposable($v)` | `MaybeRef<Composable<T>>` from `@validup/vue` → reactive translations of every field's `$errors`. |
| `useTranslationsForGroupErrors($v)` | `MaybeRef<Composable<T>>` → reactive `Ref<IssueGroupTranslation[]>`. Translates `$groupErrors` by each group's own `code` **without** descending into children, for whole-form / banner rendering, not per-field. |
| `useFieldValidation(fieldState)` | `MaybeRef<FieldState>` → a **`reactive`** `{ severity, messages, issues }` bundle for one binding onto a form-group host's `:validation` prop. |

All re-run when the injected locale flips. The injected `Ilingo` instance and locale `Ref` come from `@ilingo/vue`: call its `install()` first, then this package's `install(app)` to register the default catalog.

`useTranslationsForIssues` and `useTranslationsForGroupErrors` preserve the previously-resolved translations during async re-evaluation, so a locale switch on a form with visible errors doesn't blank the UI for a tick before the new translations paint.
Both also **seed their first value synchronously** where the catalog allows it (`translateIssuesSync` / `translateIssueGroupsSync` under the hood), so the messages are present on the very first render rather than one tick later: no blink on mount, and identical markup on both sides of an SSR boundary ([#988](https://github.com/tada5hi/ilingo/issues/988)). The seed is all-or-nothing, but it only backs off when a store would need I/O. An untranslated `code` still seeds, from the issue's own message, exactly as the async pass would resolve it. It never shows a message that then changes. Unlike the `…Sync` helpers, the composables' seed step swallows **any** error and simply starts empty; the async pass then reports it.

#### `useFieldValidation`

Collapses the three reactive shims a per-field validation block usually needs (severity, translated messages, reshape) into one binding onto vuecs's [`<VCFormGroup :validation>`](https://github.com/tada5hi/vuecs) prop:

```vue
<script setup lang="ts">
import { useFieldValidation } from '@ilingo/validup-vue';
const validation = useFieldValidation($v.fields.email);
</script>

<template>
    <VCFormGroup :validation="validation">
        <VCFormInput v-model="$v.fields.email.$model" />
    </VCFormGroup>
</template>
```

`validation` is a `reactive` bundle so its keys auto-unwrap when bound:

- `severity`: `getSeverity(field)` from `@validup/vue`; the host's `validation-severity`. It is `'warning'` while validation is pending, and also for a pristine field that already shows errors from required mounts; `undefined` only when nothing is shown.
- `messages`: `{ key: issue.code ?? 'validation', value: message }[]`; the host's `validation-messages`.
- `issues`: the raw `IssueTranslation[]` escape hatch for consumers that want richer rendering.

> **Call it in `setup()`, not inline in the template.** Like every composable here it wires a `computedAsync` watcher, owned by the effect scope active at call time: the component scope from `setup()` (created once, disposed on unmount), but **no scope at all** on the render path. Calling it inline as `:validation="useFieldValidation(...)"` registers a fresh, never-disposed watcher on every render and hangs the page on typing ([#965](https://github.com/tada5hi/ilingo/issues/965)). For the template-only ergonomic without a `setup()` line, use the [`<IFieldValidation>`](#ifieldvalidation-severity-and-messages-without-a-setup-line) component below, which owns the lifecycle for you.

### Component

#### `<IFieldValidation>`: severity and messages without a `setup()` line

Renderless companion to `useFieldValidation` for template-only use. Because it is a component, the `useFieldValidation` call (and its watcher) runs in the component's own `setup()` scope (created once, disposed on unmount), so it is the leak-free way to get the bundle straight into the template. Mirrors the `<IValidup>` / `<IValidupT>` renderless pattern. The default scoped slot exposes the bundle as `value` (the name already says "validation"):

```vue
<IFieldValidation :field="$v.fields.email" v-slot="{ value }">
    <VCFormGroup :validation="value">
        <VCFormInput v-model="$v.fields.email.$model" />
    </VCFormGroup>
</IFieldValidation>
```

Without a default slot it renders nothing.

#### `<IValidup>` leaf mode: `:issues`

```vue
<IValidup :issues="$v.fields.email.$errors.value">
    <template #default="{ translations }">
        <li v-for="t in translations" :key="t.issue.code">
            {{ t.message }}
        </li>
    </template>
</IValidup>
```

Without a default slot, renders one text node per translation. With a slot, the consumer receives the `IssueTranslation[]` and renders whatever structure makes sense.

#### `<IValidup>` composable mode: `:composable`

Pass the whole `@validup/vue` `Composable<T>` to render all three error channels it exposes, each via its own named slot:

```vue
<IValidup :composable="$v">
    <template #cross-cutting="{ translations }">
        <!-- path-less $crossCuttingErrors (CSRF, rate-limit, schema-level) -->
    </template>
    <template #groups="{ translations }">
        <!-- $groupErrors, e.g. ONE_OF_FAILED, translated by group code -->
    </template>
    <template #fields="{ translations }">
        <li v-for="t in translations" :key="t.issue.path.join('.')">{{ t.message }}</li>
    </template>
</IValidup>
```

Each stream renders via its slot when provided, else falls back to plain text, so with no slots the component renders all three in order (cross-cutting, groups, fields). `:composable` wins when both props are passed; `:issues` is the leaf shortcut. The `#groups` slot carries `GroupSlotProps` (`{ translations: IssueGroupTranslation[] }`); the others carry `SlotProps`.

#### `<IValidupT>`: component-aware interpolation

Slot-aware sibling of `<IValidup>`, built on `@ilingo/vue`'s `<ITranslateT>`. Lets a validation message carry Vue components inline (`<router-link>`, sign-in `<button>`, help popover) via `{slot}` placeholders in the message.

```vue
<IValidupT :issues="$v.fields.password.$errors.value">
    <template #passwordField="{ issue, code }">
        <router-link :to="`#${issue.data.other}`">{{ issue.data.other }}</router-link>
    </template>
</IValidupT>
```

- **No placeholder slots → text path.** Behaves exactly like `<IValidup :issues>` (text via `useTranslationsForIssues`, preserving the `issue.message` fallback for un-cataloged codes); none of the `<ITranslateT>` cost.
- **Placeholder slots → component path.** Each issue renders through `<ITranslateT path="validup.<code>" :data="issue.data">`; named slots are forwarded as the `{slot}` fillers, each receiving an `IssueSlotProps` `{ issue, code }` scope so the same slot name can render different content per issue. A code-less issue falls back to its raw `message`.

Per-issue element tag follows `<ITranslateT>`'s `tag` prop (default `span`; `tag=""` → fragment). The `locale` prop is honoured on both paths. Forward-compat: useful once messages carry placeholders. The built-in catalog messages are all plain text today.

> **Note on the component path:** because it renders through `<ITranslateT>`, an *un-cataloged* `code` resolves to the literal `"validup.<code>"` (not `issue.message`); `<ITranslateT>` has no `issue.message` fallback. This is the intended usage boundary: you reach for slot mode precisely for messages that *do* have a catalog entry with placeholders. The text path keeps the `issue.message` fallback. Groups are also not flattened on the component path: pass leaf `$errors`, not raw `$issues`.

### `FieldTranslations` / `GroupTranslations` / `FieldValidation`

`FieldTranslations` is `Ref<IssueTranslation[]>` (leaf composables); `GroupTranslations` is `Ref<IssueGroupTranslation[]>` (`useTranslationsForGroupErrors`); `FieldValidation` is the `reactive` `{ severity, messages, issues }` shape (`useFieldValidation`) consumed by vuecs's `<VCFormGroup :validation>`. Re-exported so consumers can type props without reaching into Vue's `Ref` directly.

## License

MIT © Peter Placzek
