# Conventions

## Tooling

| Tool                                       | Purpose                                                                 |
|--------------------------------------------|-------------------------------------------------------------------------|
| npm workspaces                             | Monorepo package management                                             |
| Nx (`nx.json`)                             | Task orchestration + caching for `build`, `lint`, `test`                |
| TypeScript 6                               | Source language; `@tada5hi/tsconfig` is the base config                 |
| tsdown                                     | Bundling with Rolldown (Rust) + Oxc: one ESM `.mjs` per entry; for Vue packages also one bundled `.d.mts` per entry |
| `unplugin-vue/rolldown`                    | Vue SFC compilation inside tsdown (only `@ilingo/vue` uses it)          |
| `tsc`                                      | `.d.ts` emission (`build:types`) for `.ts`-only packages (`ilingo`, `@ilingo/fs`, `@ilingo/validup`) via `tsconfig.build.json` |
| `vue-tsc`                                  | Run by rolldown-plugin-dts inside tsdown (`dts: { tsc: { vue: true } }`) for Vue packages (`@ilingo/vue`, `@ilingo/vuelidate`, `@ilingo/validup-vue`, `@ilingo/vuecs`), since `tsc` cannot read `.vue` SFCs |
| `@arethetypeswrong/cli` (attw)             | `npm run types:check`: packs each package and checks every `exports` entry under node16/nodenext and bundler resolution |
| Vitest 5                                   | Test runner; config lives in `packages/<pkg>/test/vitest.config.ts`     |
| ESLint 10 (flat config)                    | Linting via `@tada5hi/eslint-config({ typescript: true, vue: true })`   |
| Husky + commitlint                         | Pre-commit hook validating Conventional Commits                         |
| release-please                             | Automated changelogs + version bumps from commit history                |
| `tada5hi/monoship@v2`                      | Publishes workspace packages whose `version` is not yet on the registry; OIDC trusted publishing |

## Workflow

- After source changes, run `npm run lint` (top-level) and `npm run build` (top-level or `--workspace=packages/<pkg>`) before declaring a task done.
- **Keep docs in sync with code — every layer, every commit.** Any change that touches an observable surface (new public API, behavior change, new config field, new file in `src/`, new test spec) updates **all three** doc layers in the *same* commit. Shipping a public surface that's documented in only one layer is a real review-blocking gap, not a follow-up.
  1. **Package READMEs** (`packages/<pkg>/README.md`) — GitHub landing page. Update for any new public symbol or contract change in that package.
  2. **VitePress docs** (`docs/src/guide/*.md` for conceptual / cross-package material; `docs/src/integrations/*.md` for per-integration usage — Vue, fs, Vuelidate). The canonical published reference at the docs site. Cross-link guide ↔ integration pages where it helps the reader.
  3. **Agent docs** — `.agents/architecture.md` (orchestration / data-flow / patterns), `.agents/structure.md` (file tree), `.agents/testing.md` (new specs), this file (new conventions or tooling).

  Plan files in `.agents/plans/` flip status Ready → In review → Done as the work moves through PRs.

  **Verification step before declaring done**: for every new public symbol exported from `src/index.ts`, grep both `packages/*/README.md` AND `docs/src/**/*.md`. Both must reference it. If they don't, the work isn't done.

  Exceptions: pure internal refactors with no observable change, and one-line bug fixes that don't change semantics. Use judgment.
- When adding a new public symbol, re-export it from the package's `src/index.ts` — that file is the public-API contract.
- When changing an `IStore` method signature, update both adapters (`MemoryStore`, `FSStore`) in the same commit; they share the port interface.
- When adding a new package, register it in `release-please-config.json` and in the root `README.md` package list. monoship will publish it on the next release if its `version` is not on the registry.

## Code Style

- **Module format**: ESM only — every package declares `"type": "module"`. No CJS sources.
- **Indentation**: 4 spaces (per `.editorconfig`).
- **Line endings**: LF.
- **Charset**: UTF-8, final newline required, trailing whitespace trimmed (except in `.md`).
- **Linting**: `eslint.config.js` is the single source of truth — flat config, no per-package overrides today. It invokes the `@tada5hi/eslint-config` factory with `typescript: true, vue: true`, then ignores `**/dist/**`, `**/node_modules/**`, `**/playground/**`, `**/test/**`, `**/*.d.ts`.

## Prose Style

**Do not use the em dash (`—`) in prose.** The rule covers every README, the VitePress docs under `docs/src/`, these agent docs, and commit messages and PR descriptions. Rewrite instead of substituting a look-alike: an en dash (`–`) or a spaced hyphen (` - `) is the same construction wearing a different glyph, so neither is an accepted replacement.

Pick the punctuation that matches what the dash was doing:

| Dash was doing | Write instead |
|---|---|
| Introducing a definition or an expansion | A colon: `` `IStore`: the read contract every adapter implements. `` |
| Wrapping an aside | Parentheses, or commas for a short one |
| Joining two independent clauses | A period, or a semicolon when the link is tight |
| Gluing a fragment onto a list item | Restructure the sentence, or split it in two |
| Separating a heading from its subject | A colon: `## SSR: the first render is not a placeholder` |

Where prose genuinely needs a range or a minus sign, use the right character for the job (`6.0-6.1`, `−`), not an em dash.

Hyphens inside compound modifiers (`framework-agnostic`, `warn-once`, `key-space`) are unaffected. Nothing here applies to code: string literals, fixture data, and any translation catalog may contain whatever characters they need, and a `—` quoted from an external source stays verbatim.

All nine `README.md` files were swept clean when this rule landed and must stay at zero. The other docs (`.agents/*.md`, `docs/src/**`, `AGENTS.md`) still carry pre-rule em dashes; clean each passage as you touch it rather than in one sweep, so the diffs stay reviewable.

To check a file before committing: `grep -n '—' <file>` should print nothing.

## File Header Convention

Every source file starts with a short copyright block:

```typescript
/*
 * Copyright (c) <year>.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */
```

When creating new files, copy this header and use the **current year**.

## Naming Conventions

| Pattern                  | Example                                | Notes                                                                 |
|--------------------------|----------------------------------------|-----------------------------------------------------------------------|
| Port interfaces          | `IStore`, `IMutableStore`, `IInvalidatingStore`, `IIlingo` | `I`-prefix, reserved for **class-backed port interfaces** — a class `implements`/`extends` them (see commit `137dfd5 fix: rename interface Store -> IStore`). The `interface` keyword itself is used only for these and for declaration-merging targets (next row); everything else is a `type` — see [Interface vs. `type`](#interface-vs-type-declarations) below. `IIlingo` is the public type contract of the orchestrator; prefer it in type positions, reserve the concrete `Ilingo` class for construction. |
| Augmentable interfaces   | *(none today)* | The pattern: public declaration-merging targets stay `interface` (a `type` alias can't be augmented) and keep a descriptive **unprefixed** name. `@ilingo/validup`'s `ValidupCatalog` / `ValidupCatalogEntries` were the only instances; they were **removed** with type-safe keys (their sole purpose was feeding the now-deleted `Ilingo<Catalog>` generic). Re-apply this row's rule if a new augmentation target is introduced. |
| Adapter classes          | `MemoryStore`, `FSStore`               | No `Adapter` suffix; descriptive concrete name                        |
| Context types            | `StoreGetContext`, `GetContext`, `GetContextReactive` | Object passed to async methods — namespace + key + optional locale/data |
| Options types            | `IlingoOptions`, `MemoryStoreOptions`, `FSStoreOptions` (+ `FSStoreOptionsInput`), vue `Options` | Constructor / install argument shapes — name them `<Class>Options`. When the un-normalized input shape differs from the resolved shape, split into `<Class>OptionsInput` (input) + `<Class>Options` (resolved), as in `@ilingo/fs`: `FSStoreOptionsInput` accepts `directory: string \| string[]`, normalized by `normalizeOptions` to `FSStoreOptions`'s `directory: string[]`. `packages/ilingo` needs no split — every `IlingoOptions` field has a runtime default, so the single fully-optional shape doubles as input and resolved. |
| Data-shape records       | `Translations`, `Namespaces`, `Locales` | The **normalized** catalog shapes (post `normalizeCatalog`) — `Locales` = `Record<locale, Namespaces>`, `Namespaces` = `Record<namespace, Translations>`, `Translations` = nested `string` / `PluralNode` leaves. Bare plural nouns; the `…Record` suffix was dropped when the names were freed. Authoring uses the descriptor-tree node types (`CatalogNode`, `LocaleNode`, `NamespaceNode`, `TranslationsNode`, `PluralNode`) instead. |
| File names               | `kebab-case.ts`                        | `use-translation.ts`, `has-own-property.ts`                            |

## Interface vs. `type` declarations

**Default to `type`.** Use the `interface` keyword **only** when one of these two conditions holds; otherwise declare a `type` alias:

1. **A class implements or extends it** — the interface is a *port* (a contract a concrete class fulfils): `IStore` ← `MemoryStore`/`FSStore`, `IMutableStore` ← `MemoryStore`/`FSStore`, `IInvalidatingStore` ← `FSStore`/`LoaderStore`, `IIlingo` ← `Ilingo`.
2. **It is a public declaration-merging target** — consumers reopen it via `declare module '…' { interface X { … } }`. A `type` alias **cannot** be augmented, so such a target *must* stay an `interface`. There are **none** in the codebase today: `@ilingo/validup`'s `ValidupCatalog` / `ValidupCatalogEntries` were the only ones and were removed with type-safe keys. Keep the rule available for any future augmentation target.

Everything else is a `type`: option bags, context objects, config shapes, result shapes, data-shape records — e.g. `StoreGetContext`, `StoreSetContext`, `IlingoOptions`, `MemoryStoreOptions`, `FSStoreOptions`/`FSStoreOptionsInput`, `TemplateContext`, `TranslateIssueOptions`, `IssueTranslation`, `UseScopedCatalogResult`, `Translations`/`Namespaces`/`Locales`. A lone object shape that no class implements and no consumer augments gains nothing from `interface` and reads more consistently as a `type`. Converting such an `interface` to a `type` is **not** a breaking change — the exported name is unchanged.

### `I`-prefix scope

The `I`-prefix is reserved for category (1) — the **class-backed port interfaces only**: `IStore`, `IMutableStore`, `IInvalidatingStore`, `IIlingo`. It signals "this is the contract; the concrete class carries the bare name" (`IStore` ↔ `MemoryStore`, `IIlingo` ↔ `Ilingo`). Their runtime type guards keep the *unprefixed* verb form — `isMutableStore`, `isInvalidatingStore` — never `isIMutableStore`.

Category (2) augmentation targets are **not** prefixed (e.g. the former `ValidupCatalog`, not `IValidupCatalog`): the bare name is part of the public `declare module` surface, and they are data-shape contracts rather than ports — same rationale as the unprefixed `Translations`/`Namespaces`/`Locales`. There are no such targets in the tree today (`ValidupCatalog` was removed with type-safe keys), but the naming rule stands for any future one. `type` aliases are never `I`-prefixed.

No lint rule can express "class-backed or augmentable", so this is a **manual review convention** — apply it whenever adding or reviewing a declaration. When changing an `interface` ↔ class relationship (e.g. a new class starts implementing a former `type`), revisit both the keyword and the prefix in the same change.

## File Organization

- Exported types live in `types.ts` colocated with the implementation (e.g. `src/store/types.ts`, `src/options/types.ts`); mirror the surrounding directory's naming rather than introducing a new convention.
- Each directory has an `index.ts` barrel re-exporting from `types.ts` and the implementation files.
- The package's `src/index.ts` re-exports the public API — anything not re-exported there is internal.
- Static data (e.g. BCP-47 codes) lives in JSON next to the consumer (`packages/ilingo/src/utils/language/data.json`); tsdown inlines it at build time via `resolveJsonModule: true`.

## Pre-commit Hooks

Husky runs on every commit (`.husky/commit-msg`):

1. **commitlint** (`@tada5hi/commitlint-config`, ESM config at `commitlint.config.mjs`) — validates the message follows Conventional Commits.

`prepare: husky` in the root `package.json` installs the hook directory on `npm install`. There is no `pre-commit` lint-staged hook wired up today — run `npm run lint` manually.

## Commit Convention

Conventional Commits, validated by commitlint:

```
<type>(<scope>): <description>

<optional body>

<optional footer>
```

- Recent example types in this repo: `feat`, `fix`, `chore`, `build`, `refactor`.
- Scopes are optional; when used they reference a package or area (e.g. `build(deps-dev): ...`).
- release-please reads the history to pick the next version per workspace, so a wrong type or missing exclamation mark on a breaking change will produce a wrong release.
- **Do not** add `Co-Authored-By: Claude ...` trailers (see `AGENTS.md` → Commits).

## TypeScript

- Base: `@tada5hi/tsconfig` (strict settings). The root `tsconfig.json` extends it and overrides `module`/`moduleResolution` to `ESNext`/`bundler`, sets `noEmit: true` and `allowImportingTsExtensions: true`. This root config (and each package's `tsconfig.json` that extends it) is the **IDE / type-check** config (`noEmit: true`, never emits). Declaration emission is described below.
- **Relative imports carry an explicit extension**: `./module.ts`, `./store/index.ts` for a directory (never `./store.ts`), `./component.vue`, `./data.json`. This covers `import type`, re-exports and dynamic `import()`. `tsc` copies specifiers into the `.d.ts` verbatim, and node16/nodenext resolution cannot follow an extensionless one (#1077). A `no-restricted-syntax` rule in `eslint.config.js` enforces it for `packages/*/src/**/*.{ts,vue}`.
- `target: ES2022`, `module: ESNext`, `moduleResolution: bundler`, `lib: ["ESNext"]` (Vue packages add `"DOM", "DOM.Iterable"`).
- `strict: false` repo-wide — do not turn on strictness as a side effect of other work; treat it as a separate migration if attempted.
- **Two declaration builds.** `.ts`-only packages (`ilingo`, `@ilingo/fs`, `@ilingo/validup`) split `build:js` (tsdown, `dts: false`) from `build:types`: `tsc --declaration --emitDeclarationOnly -p tsconfig.build.json`, where `tsconfig.build.json` extends `./tsconfig.json` with `noEmit: false`, `declaration: true`, `emitDeclarationOnly: true`, `outDir: dist`, `rootDir: src`, `paths: {}`. `build` is `npm run build:js && npm run build:types` (tsdown's `clean: true` wipes `dist/` first, then the declaration pass adds per-file `.d.ts`). Vue packages (`@ilingo/vue`, `@ilingo/vuelidate`, `@ilingo/validup-vue`, `@ilingo/vuecs`) have no `tsconfig.build.json`: `build` is `tsdown`, and `dts: { tsc: { vue: true } }` makes rolldown-plugin-dts run vue-tsc and bundle one `.d.mts` per entry, so no relative `.vue` specifier reaches the published types. Peers stay external in the bundle (`from 'ilingo'`, `from 'vue'`). `package.json` `types`/`exports[].types` point at `.d.ts` for the first group and `.d.mts` for the second.
- Each package's own `tsconfig.json` carries a `paths` map for the workspace packages it imports (e.g. `@ilingo/vuelidate` maps `ilingo` → `../ilingo/src/index.ts` and `@ilingo/vue` → `../vue/src/index.ts`) so the IDE and `tsc` type-check resolve cross-package imports to **source**, not the built `dist/`. The map lives in the *package* config (not the root): TS anchors `paths` to the file that declares them, so the `../<pkg>/src/index.ts` values stay relative to that package dir. Each `tsconfig.build.json` resets `paths: {}`: the `tsc` declaration-emit pass must resolve peers from `dist` (their published `.d.ts`), not source, or it pulls foreign `src/` into the program and fails the `rootDir` constraint. This is why `build` depends on `^build` in Nx: a package's peers must be built before its `build:types` runs. Runtime/bundle resolution is unaffected (tsdown externalises peers; `paths` is type-resolution only).
- A package that uses Node built-ins (`@ilingo/fs` imports `node:fs/promises`, `node:path`, `node:process`) declares `types: ["node"]` in its `tsconfig.json` (alongside `ilingo`, which needs it for `resolveJsonModule`). The IDE / tsdown were lenient about ambient node types; the real `tsc` `build:types` pass is not.

## Build Output

- One `dist/` per package, gitignored.
- `dist/index.mjs`: single ES-module bundle per entry, produced by tsdown.
- Declarations: per-file `.d.ts` mirroring `src/` for `.ts`-only packages (`dist/store/memory.d.ts` next to the bundled `dist/store/memory.mjs`), one bundled `.d.mts` per entry for Vue packages.
- Every `exports` entry is `{ types, import, default }`, with `import` and `default` pointing at the same `.mjs`. There is no CommonJS build: `default` is what lets `require()` match the entry, and Node.js 22.12+ (`engines.node`) loads the ESM file through `require(esm)`. `npm run smoke:require` (CI, Node smoke job) requires every entry of every package. The `core/` / `vue/` subpath shims are ESM-only re-exports (`index.mjs` + `index.d.mts`).
- Source maps are emitted (`sourcemap: true` in `tsdown.config.ts`).
- The `files` field in each `package.json` controls what is published — `dist/` plus any pre-built subpath dirs (`core/`, `vue/`).

### Tree-shaking — `sideEffects: false`

Every published package declares `"sideEffects": false` in its `package.json` so Vite / webpack / Rollup can drop unused exports from a consumer's bundle. The audit that backed this (#917 Track E) confirmed no top-level side effects in any `src/` file: no module-scope `console.*`, no global mutations, no prototype patching, no CSS imports, no bare effectful imports. The single Vue SFC (`@ilingo/vue/src/component.vue`) has no `<style>` block.

When adding new source files, keep this contract:

- **OK**: function/class declarations, constants, JSON imports as values, lazy-imports inside function bodies (e.g. `FSStore`'s lazy `chokidar` import).
- **Not OK without flipping the field**: top-level statements that run on import (registering globals, mutating prototypes, side-effect-only imports like `import 'some-polyfill'`, CSS imports). If you genuinely need any of these, change the package's `sideEffects` to a path-list (`["**/*.vue", "**/*.css"]`) rather than dropping the optimisation entirely.

### Bundle size: `size-limit` budgets

`.size-limit.json` holds a budget per published-package entry; CI runs `npm run size` after the build and fails on any overrun. Move a budget only for a deliberate feature, measured, in the PR that adds it; tighten in the PR that improves a number; never loosen one to keep CI green. Current numbers, per-entry ignores and the budget history: [bundle size](topics/conventions-bundle-size.md).

## Release Process

- **release-please** (`.github/workflows/release.yml`) reads Conventional Commits since the last release tag and opens a PR that bumps versions and updates `CHANGELOG.md` per workspace. The release-please step only runs on `push` to `master`.
- The workflow can also be **triggered manually** (`workflow_dispatch`, via the Actions UI "Run workflow" button or `gh workflow run release.yml --ref master`). A `Set publish flag` step computes `should_publish`: a manual run forces it to `true`; a `push` mirrors release-please's `releases_created`. Every install/build/publish step is gated on `should_publish == 'true'`. This lets a publish that was missed or failed (e.g. the release PR is already merged, so `releases_created` is now `false`) be re-run without a new release commit — monoship still only publishes workspaces whose `version` is not yet on the registry, so a redundant manual run is a safe no-op.
- `release-please-config.json` lists the seven components (`ilingo`, `fs`, `vue`, `vuelidate`, `validup`, `validup-vue`, `vuecs`) and uses the `node-workspace` plugin so internal version ranges are kept in sync (`updatePeerDependencies: true`). `@ilingo/vuecs` carries `initial-version: 0.1.0` and `bump-minor-pre-major: true`, so its first release is 0.1.0 and a `feat:` stays below 1.0.0 until it is promoted.
- Merging the release-please PR triggers the rest of the `release.yml` job: install → build → `tada5hi/monoship@v2`. monoship checks each workspace's `version` against the npm registry and publishes only the ones that aren't there yet.
- **OIDC trusted publishing** is enabled via `permissions: id-token: write`. No `NPM_TOKEN` secret is configured or needed — npm 10+ negotiates a short-lived token with the registry.

## CI/CD

- `.github/workflows/main.yml`: jobs `install → build → {lint, tests, size, types, smoke}` (`types` runs `npm run types:check`). Composite actions `./.github/actions/install` (caches `node_modules` keyed on `package-lock.json`) and `./.github/actions/build` (caches `**/dist/**` keyed on `github.sha`).
- `.github/workflows/release.yml` — release-please + monoship as above.
- The workflow selects the contributor runtime; published package requirements live in their manifests.
- Dependabot is configured (`.github/dependabot.yml`); minor + patch updates are grouped.

## Architecture Conventions

- A new translation source = a new class implementing `IStore`, not a fork of `Ilingo`. The orchestrator is intentionally tiny.
- Vue and Vuelidate are **peer dependencies**, never bundled — never add them to a package's `dependencies`.
- `@ilingo/vue` is the integration seam: any other Vue-aware adapter should depend on it and re-use `applyInstallInput` rather than re-implementing the provide/inject dance (see how `@ilingo/vuelidate/src/index.ts` chains it).
- The `docs/` site (`@ilingo/docs`) consumes packages only through their **public exports** — never reach into `packages/*/src/`. The workspace symlink resolves the package name at build time. The site is private (`"private": true`) and excluded from `release-please-config.json`.

## Best Practices

- Use ESM and modern TypeScript only.
- Before adding new code, read the analogous file in a sibling package — patterns (the `<Class>Options` / `<Class>OptionsInput` constructor-arg shapes, `src/index.ts` barrel, `test/data/language/...` fixtures) repeat across packages and should stay aligned.
- Keep runtime dependencies minimal; prefer peer deps for framework integrations.
- Maintain consistency with existing conventions; if you feel a pattern is wrong, propose the change separately rather than mixing it into an unrelated commit.
