# Changelog

## [6.3.0](https://github.com/tada5hi/ilingo/compare/vue-v6.2.0...vue-v6.3.0) (2026-12-11)


### Features

* **validup:** support validup 3 and resolve open chore and docs issues ([#1108](https://github.com/tada5hi/ilingo/issues/1108)) ([2e02447](https://github.com/tada5hi/ilingo/commit/2e02447c002b6b60424d8403f2fa33e79e79a39e)), closes [#1009](https://github.com/tada5hi/ilingo/issues/1009)

## [6.2.0](https://github.com/tada5hi/ilingo/compare/vue-v6.1.3...vue-v6.2.0) (2026-11-30)


### Features

* **vue:** batch translations, a sync translate helper and @ilingo/vuecs ([#1087](https://github.com/tada5hi/ilingo/issues/1087)) ([fe8920b](https://github.com/tada5hi/ilingo/commit/fe8920b469c1439af3e68f9f070681e23101ad15))


### Bug Fixes

* emit declarations that resolve under nodenext ([#1084](https://github.com/tada5hi/ilingo/issues/1084)) ([1040e36](https://github.com/tada5hi/ilingo/commit/1040e36a0635a6e67082a111100de1de24064bb6))
* let commonjs require() load every package entry ([#1092](https://github.com/tada5hi/ilingo/issues/1092)) ([da1b6ed](https://github.com/tada5hi/ilingo/commit/da1b6edbf0eef01d5290a951b35be29679d35941))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^6.2.2 to ^6.2.3
  * peerDependencies
    * ilingo bumped from ^6.2.2 to ^6.2.3

## [6.1.3](https://github.com/tada5hi/ilingo/compare/vue-v6.1.2...vue-v6.1.3) (2026-11-20)


### Bug Fixes

* accept any value as interpolation data ([3d1aa3d](https://github.com/tada5hi/ilingo/commit/3d1aa3dc200dff7ef9fd944d3ddf136eb12d38c2))
* **vue:** keep the provided instance when install input is empty ([f6cbe06](https://github.com/tada5hi/ilingo/commit/f6cbe069007ab6915899ea988cb2ac68923c957b))
* **vue:** only register onScopeDispose in useTranslation when a scope is active ([1126cbe](https://github.com/tada5hi/ilingo/commit/1126cbe5f8eb79396958717d42fc1ad48b1b7d9c)), closes [#1075](https://github.com/tada5hi/ilingo/issues/1075)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^6.2.1 to ^6.2.2
  * peerDependencies
    * ilingo bumped from ^6.2.1 to ^6.2.2

## [6.1.2](https://github.com/tada5hi/ilingo/compare/vue-v6.1.1...vue-v6.1.2) (2026-10-27)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1037](https://github.com/tada5hi/ilingo/issues/1037)) ([cdd39f8](https://github.com/tada5hi/ilingo/commit/cdd39f85478edab564bafe5b752abdf5f0245c28))
* resolve lint issue, accept @vueuse/core v15 in @ilingo/vue ([69feca6](https://github.com/tada5hi/ilingo/commit/69feca6c3c60c19638a23232cd186afca7157d08))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^6.2.0 to ^6.2.1
  * peerDependencies
    * ilingo bumped from ^6.2.0 to ^6.2.1

## [6.1.1](https://github.com/tada5hi/ilingo/compare/vue-v6.1.0...vue-v6.1.1) (2026-08-18)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^6.1.0 to ^6.2.0
  * peerDependencies
    * ilingo bumped from ^6.1.0 to ^6.2.0

## [6.1.0](https://github.com/tada5hi/ilingo/compare/vue-v6.0.0...vue-v6.1.0) (2026-07-31)


### Features

* synchronous read path for in-memory stores ([#988](https://github.com/tada5hi/ilingo/issues/988)) ([#990](https://github.com/tada5hi/ilingo/issues/990)) ([f520c52](https://github.com/tada5hi/ilingo/commit/f520c52ba0765b25072f59e0a2bfba6a71b5e518))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 19 updates ([#992](https://github.com/tada5hi/ilingo/issues/992)) ([605bdf8](https://github.com/tada5hi/ilingo/commit/605bdf876417dba3c3903e5f29e25b32a2bfd7b8))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^6.0.0 to ^6.1.0
  * peerDependencies
    * ilingo bumped from ^6.0.0 to ^6.1.0

## [6.0.0](https://github.com/tada5hi/ilingo/compare/vue-v5.0.0...vue-v6.0.0) (2026-06-02)


### ⚠ BREAKING CHANGES

* the `Config` and `ConfigInput` exports are removed. Use `IlingoOptions` instead (e.g. import { IlingoOptions } from 'ilingo').
* MemoryStore({ data }) now requires a descriptor tree (defineCatalog([...])) rather than a plain { locale: { namespace: lines } } object; the @plural marker is replaced by definePlural() / a { type: 'plural', data } node; FSStore files and LoaderStore loaders return a lines node ({ type: 'lines', data }); Ilingo and IIlingo are no longer generic and get() keys are loose strings; @ilingo/validup no longer exports ValidupCatalog / ValidupCatalogEntries.
* `Ilingo.stores` is now a `Map<symbol|string, IStore>` (was `Set<IStore>`); `Ilingo.register(store)` is renamed to `registerStore(store)` and dedupes by `store.id`; `IStore` now requires a `readonly id`. `@ilingo/validup`'s `Store` / `createStore` / translations moved to the `@ilingo/validup/store/memory` subpath (`createStore` → `createMemoryStore`); the `register(ilingo)` helper was removed in favour of `ilingo.registerStore(createMemoryStore())`.
* **ilingo:** a get({ locale: 'X' }) call where 'X' has no data now falls through to the default locale rather than returning undefined. Pass fallback: [] to opt out (or pre-check via getResolvedLocale).

### Features

* descriptor-tree catalogs and remove type-safe key inference ([#959](https://github.com/tada5hi/ilingo/issues/959)) ([f61ee8c](https://github.com/tada5hi/ilingo/commit/f61ee8c00fc093e6efaee425736a97c1bdc48a5a))
* **ilingo:** pluralization, fallback chain, missing-key handler ([#912](https://github.com/tada5hi/ilingo/issues/912)) ([b091bb4](https://github.com/tada5hi/ilingo/commit/b091bb4ba181163863ad17d9b9b56573796e476b))
* loader store + FSStore watch mode + invalidation API ([#919](https://github.com/tada5hi/ilingo/issues/919)) ([f615d35](https://github.com/tada5hi/ilingo/commit/f615d35c9ddf1fe28db75fa479c6a31d8032de0e))
* validup bridge — new @ilingo/validup(-vue) packages + breaking catalog/store API ([#939](https://github.com/tada5hi/ilingo/issues/939)) ([f19f03f](https://github.com/tada5hi/ilingo/commit/f19f03f48f17e739f2b6ed533d4f8ddef59f92e0))
* **vue:** slot-aware ITranslateT, v-t directive, scoped catalogs ([#916](https://github.com/tada5hi/ilingo/issues/916)) ([287d096](https://github.com/tada5hi/ilingo/commit/287d09641df1cc137e763eaf28abf436905fb2c4))


### Code Refactoring

* remove dead code and realign docs after descriptor-tree migration ([#960](https://github.com/tada5hi/ilingo/issues/960)) ([0d1e798](https://github.com/tada5hi/ilingo/commit/0d1e7985b224812e33214699fdcdfa88bf579cef))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^5.0.0 to ^6.0.0
  * peerDependencies
    * ilingo bumped from ^5.0.0 to ^6.0.0

## [5.0.0](https://github.com/tada5hi/ilingo/compare/vue-v4.3.3...vue-v5.0.0) (2026-01-14)


### ⚠ BREAKING CHANGES

* interface renamed
* esm only

### Bug Fixes

* bump dependencies ([fe0583c](https://github.com/tada5hi/ilingo/commit/fe0583c181575c769bfb3f9b18ee590d1ae1f020))
* rename interface Store -&gt; IStore ([137dfd5](https://github.com/tada5hi/ilingo/commit/137dfd55cd0c5aa28bcd833e1a0de1e1a26f0876))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^4.4.1 to ^5.0.0
  * peerDependencies
    * ilingo bumped from ^4.4.1 to ^5.0.0

## [4.3.3](https://github.com/tada5hi/ilingo/compare/vue-v4.3.2...vue-v4.3.3) (2025-04-08)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#816](https://github.com/tada5hi/ilingo/issues/816)) ([b336691](https://github.com/tada5hi/ilingo/commit/b33669162152e82e079791955f53d9ba2538b6b3))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^4.4.0 to ^4.4.1
  * peerDependencies
    * ilingo bumped from ^4.4.0 to ^4.4.1

## [4.3.2](https://github.com/tada5hi/ilingo/compare/vue-v4.3.1...vue-v4.3.2) (2024-09-02)


### Bug Fixes

* don't inject instance and locale multiple times ([928d483](https://github.com/tada5hi/ilingo/commit/928d483603f141feb43a38acd2b9aea855a500bc))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^4.3.1 to ^4.4.0
  * peerDependencies
    * ilingo bumped from ^4.3.1 to ^4.4.0

## [4.3.1](https://github.com/tada5hi/ilingo/compare/vue-v4.3.0...vue-v4.3.1) (2024-04-22)


### Miscellaneous Chores

* **vue:** Synchronize main versions


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^4.3.0 to ^4.3.1
  * peerDependencies
    * ilingo bumped from ^4.3.0 to ^4.3.1

## [4.3.0](https://github.com/tada5hi/ilingo/compare/vue-v4.2.0...vue-v4.3.0) (2024-04-22)


### Miscellaneous Chores

* **vue:** Synchronize main versions


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^4.2.0 to ^4.3.0
  * peerDependencies
    * ilingo bumped from ^4.2.0 to ^4.3.0

## [4.2.0](https://github.com/tada5hi/ilingo/compare/vue-v4.1.1...vue-v4.2.0) (2024-04-21)


### Features

* reactive data input for use-translation helper ([#455](https://github.com/tada5hi/ilingo/issues/455)) ([2b2ec64](https://github.com/tada5hi/ilingo/commit/2b2ec64550cf4e0e42d73e8f9d8713e59cf06c84))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^4.1.1 to ^4.2.0
  * peerDependencies
    * ilingo bumped from ^4.1.1 to ^4.2.0

## [4.1.1](https://github.com/tada5hi/ilingo/compare/vue-v4.1.0...vue-v4.1.1) (2024-04-20)


### Bug Fixes

* default value of use-translation composable ([68c802d](https://github.com/tada5hi/ilingo/commit/68c802dbf781bc7e9ad6cc7d578cee5db9b89bf8))
* typing of get method ([fc231ae](https://github.com/tada5hi/ilingo/commit/fc231ae8816748da0395563c9d02f3d5d34022c2))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^4.1.0 to ^4.1.1
  * peerDependencies
    * ilingo bumped from ^4.1.0 to ^4.1.1

## [4.1.0](https://github.com/tada5hi/ilingo/compare/vue-v4.0.0...vue-v4.1.0) (2024-04-19)


### Features

* enable export paths ([4a4e48a](https://github.com/tada5hi/ilingo/commit/4a4e48af5100abcfc533d91ca9b116fa93bf6b68))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^4.0.0 to ^4.1.0
  * peerDependencies
    * ilingo bumped from ^4.0.0 to ^4.1.0

## [4.0.0](https://github.com/tada5hi/ilingo/compare/vue-v3.2.0...vue-v4.0.0) (2024-04-19)


### ⚠ BREAKING CHANGES

* Public API changed

### Features

* add ilingo package as export path ([0aeea39](https://github.com/tada5hi/ilingo/commit/0aeea39f054ed7e66529cb756554a8e4e0024686))
* avoid multiple di provision & simplified vuelidate plugin ([399d3d3](https://github.com/tada5hi/ilingo/commit/399d3d3c676ee89b7e5470453813c9fafde931b8))
* change memory store constructor ([9e9759b](https://github.com/tada5hi/ilingo/commit/9e9759b98eb85afeaa7f6ee4984246937c88337d))
* initial vuelidate implementation ([3839589](https://github.com/tada5hi/ilingo/commit/383958902729e933e2c746075d6806a766cb353d))
* remove setter for ilingo class + use set instead of map ([f9da1dd](https://github.com/tada5hi/ilingo/commit/f9da1dd82df396674ad693770bb7b681140218d0))
* remove singleton feature + optimized vue/vuelidate plugin install ([e87b1cb](https://github.com/tada5hi/ilingo/commit/e87b1cbc8b671f34906dda6f53d1113f8e1e2811))
* remove synchronous setter/getter ([#425](https://github.com/tada5hi/ilingo/issues/425)) ([23221b0](https://github.com/tada5hi/ilingo/commit/23221b07c7cac865adc2cdb98c55e7904f15fd40))
* simplify get/set api ([#438](https://github.com/tada5hi/ilingo/issues/438)) ([989f31a](https://github.com/tada5hi/ilingo/commit/989f31a3d38b6c08a776e9afe9db2df3e05fd44c))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^3.2.0 to ^4.0.0
  * peerDependencies
    * ilingo bumped from ^3.2.0 to ^4.0.0

## [3.2.0](https://github.com/tada5hi/ilingo/compare/vue-v3.1.0...vue-v3.2.0) (2024-04-02)


### Miscellaneous Chores

* **vue:** Synchronize main versions


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^3.1.0 to ^3.2.0
  * peerDependencies
    * ilingo bumped from ^3.1.0 to ^3.2.0

## [3.1.0](https://github.com/tada5hi/ilingo/compare/vue-v3.0.0...vue-v3.1.0) (2024-04-01)


### Features

* add vue plugin  ([#398](https://github.com/tada5hi/ilingo/issues/398)) ([d814f14](https://github.com/tada5hi/ilingo/commit/d814f148a93327409c6b29eded370e5bb22d05ce))
* add vue useTranslation composable ([9e1106e](https://github.com/tada5hi/ilingo/commit/9e1106eb4c108cf7935d73a798c695c9f87c8e20))
* use async method to translate messages in vue components ([5e305d0](https://github.com/tada5hi/ilingo/commit/5e305d069fb5241b17b43d9940497dd38234fd1d))


### Bug Fixes

* use existing ilingo instance in vue plugin ([9300759](https://github.com/tada5hi/ilingo/commit/93007599204cabf841823378de07d3326190d487))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * ilingo bumped from ^3.0.0 to ^3.1.0
  * peerDependencies
    * ilingo bumped from ^3.0.0 to ^3.1.0
