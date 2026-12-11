# Changelog

## [7.2.0](https://github.com/tada5hi/ilingo/compare/vuelidate-v7.1.5...vuelidate-v7.2.0) (2026-12-11)


### Features

* **validup:** support validup 3 and resolve open chore and docs issues ([#1108](https://github.com/tada5hi/ilingo/issues/1108)) ([2e02447](https://github.com/tada5hi/ilingo/commit/2e02447c002b6b60424d8403f2fa33e79e79a39e)), closes [#1009](https://github.com/tada5hi/ilingo/issues/1009)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @ilingo/vue bumped from ^6.2.0 to ^6.3.0
  * peerDependencies
    * @ilingo/vue bumped from ^6.2.0 to ^6.3.0

## [7.1.5](https://github.com/tada5hi/ilingo/compare/vuelidate-v7.1.4...vuelidate-v7.1.5) (2026-11-30)


### Bug Fixes

* emit declarations that resolve under nodenext ([#1084](https://github.com/tada5hi/ilingo/issues/1084)) ([1040e36](https://github.com/tada5hi/ilingo/commit/1040e36a0635a6e67082a111100de1de24064bb6))
* let commonjs require() load every package entry ([#1092](https://github.com/tada5hi/ilingo/issues/1092)) ([da1b6ed](https://github.com/tada5hi/ilingo/commit/da1b6edbf0eef01d5290a951b35be29679d35941))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @ilingo/vue bumped from ^6.1.3 to ^6.2.0
    * ilingo bumped from ^6.2.2 to ^6.2.3
  * peerDependencies
    * @ilingo/vue bumped from ^6.1.3 to ^6.2.0
    * ilingo bumped from ^6.2.2 to ^6.2.3

## [7.1.4](https://github.com/tada5hi/ilingo/compare/vuelidate-v7.1.3...vuelidate-v7.1.4) (2026-11-20)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @ilingo/vue bumped from ^6.1.2 to ^6.1.3
    * ilingo bumped from ^6.2.1 to ^6.2.2
  * peerDependencies
    * @ilingo/vue bumped from ^6.1.2 to ^6.1.3
    * ilingo bumped from ^6.2.1 to ^6.2.2

## [7.1.3](https://github.com/tada5hi/ilingo/compare/vuelidate-v7.1.2...vuelidate-v7.1.3) (2026-10-27)


### Bug Fixes

* accept @vueuse/core v15 in @ilingo/vuelidate and @ilingo/validup-vue ([9179c92](https://github.com/tada5hi/ilingo/commit/9179c927c78ebb2225f088dd5c9554884833a59d))

## [7.1.2](https://github.com/tada5hi/ilingo/compare/vuelidate-v7.1.1...vuelidate-v7.1.2) (2026-10-27)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1037](https://github.com/tada5hi/ilingo/issues/1037)) ([cdd39f8](https://github.com/tada5hi/ilingo/commit/cdd39f85478edab564bafe5b752abdf5f0245c28))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @ilingo/vue bumped from ^6.1.1 to ^6.1.2
    * ilingo bumped from ^6.2.0 to ^6.2.1
  * peerDependencies
    * @ilingo/vue bumped from ^6.1.1 to ^6.1.2
    * ilingo bumped from ^6.2.0 to ^6.2.1

## [7.1.1](https://github.com/tada5hi/ilingo/compare/vuelidate-v7.1.0...vuelidate-v7.1.1) (2026-08-18)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @ilingo/vue bumped from ^6.1.0 to ^6.1.1
    * ilingo bumped from ^6.1.0 to ^6.2.0
  * peerDependencies
    * @ilingo/vue bumped from ^6.1.0 to ^6.1.1
    * ilingo bumped from ^6.1.0 to ^6.2.0

## [7.1.0](https://github.com/tada5hi/ilingo/compare/vuelidate-v7.0.0...vuelidate-v7.1.0) (2026-07-31)


### Features

* synchronous read path for in-memory stores ([#988](https://github.com/tada5hi/ilingo/issues/988)) ([#990](https://github.com/tada5hi/ilingo/issues/990)) ([f520c52](https://github.com/tada5hi/ilingo/commit/f520c52ba0765b25072f59e0a2bfba6a71b5e518))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 19 updates ([#992](https://github.com/tada5hi/ilingo/issues/992)) ([605bdf8](https://github.com/tada5hi/ilingo/commit/605bdf876417dba3c3903e5f29e25b32a2bfd7b8))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @ilingo/vue bumped from ^6.0.0 to ^6.1.0
    * ilingo bumped from ^6.0.0 to ^6.1.0
  * peerDependencies
    * @ilingo/vue bumped from ^6.0.0 to ^6.1.0
    * ilingo bumped from ^6.0.0 to ^6.1.0

## [7.0.0](https://github.com/tada5hi/ilingo/compare/vuelidate-v6.0.0...vuelidate-v7.0.0) (2026-06-02)


### ⚠ BREAKING CHANGES

* the `Config` and `ConfigInput` exports are removed. Use `IlingoOptions` instead (e.g. import { IlingoOptions } from 'ilingo').
* MemoryStore({ data }) now requires a descriptor tree (defineCatalog([...])) rather than a plain { locale: { namespace: lines } } object; the @plural marker is replaced by definePlural() / a { type: 'plural', data } node; FSStore files and LoaderStore loaders return a lines node ({ type: 'lines', data }); Ilingo and IIlingo are no longer generic and get() keys are loose strings; @ilingo/validup no longer exports ValidupCatalog / ValidupCatalogEntries.
* `Ilingo.stores` is now a `Map<symbol|string, IStore>` (was `Set<IStore>`); `Ilingo.register(store)` is renamed to `registerStore(store)` and dedupes by `store.id`; `IStore` now requires a `readonly id`. `@ilingo/validup`'s `Store` / `createStore` / translations moved to the `@ilingo/validup/store/memory` subpath (`createStore` → `createMemoryStore`); the `register(ilingo)` helper was removed in favour of `ilingo.registerStore(createMemoryStore())`.

### Features

* descriptor-tree catalogs and remove type-safe key inference ([#959](https://github.com/tada5hi/ilingo/issues/959)) ([f61ee8c](https://github.com/tada5hi/ilingo/commit/f61ee8c00fc093e6efaee425736a97c1bdc48a5a))
* validup bridge — new @ilingo/validup(-vue) packages + breaking catalog/store API ([#939](https://github.com/tada5hi/ilingo/issues/939)) ([f19f03f](https://github.com/tada5hi/ilingo/commit/f19f03f48f17e739f2b6ed533d4f8ddef59f92e0))


### Code Refactoring

* remove dead code and realign docs after descriptor-tree migration ([#960](https://github.com/tada5hi/ilingo/issues/960)) ([0d1e798](https://github.com/tada5hi/ilingo/commit/0d1e7985b224812e33214699fdcdfa88bf579cef))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @ilingo/vue bumped from ^5.0.0 to ^6.0.0
    * ilingo bumped from ^5.0.0 to ^6.0.0
  * peerDependencies
    * @ilingo/vue bumped from ^5.0.0 to ^6.0.0
    * ilingo bumped from ^5.0.0 to ^6.0.0

## [6.0.0](https://github.com/tada5hi/ilingo/compare/vuelidate-v5.0.4...vuelidate-v6.0.0) (2026-01-14)


### ⚠ BREAKING CHANGES

* esm only

### Bug Fixes

* bump dependencies ([fe0583c](https://github.com/tada5hi/ilingo/commit/fe0583c181575c769bfb3f9b18ee590d1ae1f020))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @ilingo/vue bumped from ^4.3.3 to ^5.0.0
    * ilingo bumped from ^4.4.1 to ^5.0.0
  * peerDependencies
    * @ilingo/vue bumped from ^4.3.3 to ^5.0.0
    * ilingo bumped from ^4.4.1 to ^5.0.0

## [5.0.4](https://github.com/tada5hi/ilingo/compare/vuelidate-v5.0.3...vuelidate-v5.0.4) (2025-04-08)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#816](https://github.com/tada5hi/ilingo/issues/816)) ([b336691](https://github.com/tada5hi/ilingo/commit/b33669162152e82e079791955f53d9ba2538b6b3))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @ilingo/vue bumped from ^4.3.2 to ^4.3.3
    * ilingo bumped from ^4.4.0 to ^4.4.1
  * peerDependencies
    * @ilingo/vue bumped from ^4.3.2 to ^4.3.3
    * ilingo bumped from ^4.4.0 to ^4.4.1

## [5.0.3](https://github.com/tada5hi/ilingo/compare/vuelidate-v5.0.2...vuelidate-v5.0.3) (2024-09-02)


### Bug Fixes

* don't inject instance and locale multiple times ([928d483](https://github.com/tada5hi/ilingo/commit/928d483603f141feb43a38acd2b9aea855a500bc))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @ilingo/vue bumped from ^4.3.1 to ^4.3.2
    * ilingo bumped from ^4.3.1 to ^4.4.0
  * peerDependencies
    * @ilingo/vue bumped from ^4.3.1 to ^4.3.2
    * ilingo bumped from ^4.3.1 to ^4.4.0

## [5.0.2](https://github.com/tada5hi/ilingo/compare/vuelidate-v5.0.1...vuelidate-v5.0.2) (2024-05-10)


### Bug Fixes

* getSeverity composable signature ([9cc7625](https://github.com/tada5hi/ilingo/commit/9cc76254131de363c6c466ef54a26767095d88eb))

## [5.0.1](https://github.com/tada5hi/ilingo/compare/vuelidate-v5.0.0...vuelidate-v5.0.1) (2024-05-10)


### Bug Fixes

* typings for composables ([705bbf9](https://github.com/tada5hi/ilingo/commit/705bbf930290bfb9f9f2e31812bd59f90c82f3cd))

## [5.0.0](https://github.com/tada5hi/ilingo/compare/vuelidate-v4.3.1...vuelidate-v5.0.0) (2024-04-22)


### ⚠ BREAKING CHANGES

* Public API changed

### Features

* add ilingo package as export path ([0aeea39](https://github.com/tada5hi/ilingo/commit/0aeea39f054ed7e66529cb756554a8e4e0024686))
* add vue export path ([969e1cb](https://github.com/tada5hi/ilingo/commit/969e1cb3bec1a65879d103d2829891acde197718))
* avoid multiple di provision & simplified vuelidate plugin ([399d3d3](https://github.com/tada5hi/ilingo/commit/399d3d3c676ee89b7e5470453813c9fafde931b8))
* change memory store constructor ([9e9759b](https://github.com/tada5hi/ilingo/commit/9e9759b98eb85afeaa7f6ee4984246937c88337d))
* initial vuelidate implementation ([3839589](https://github.com/tada5hi/ilingo/commit/383958902729e933e2c746075d6806a766cb353d))
* multiple stores & vuelidate translations ([#437](https://github.com/tada5hi/ilingo/issues/437)) ([f6087c5](https://github.com/tada5hi/ilingo/commit/f6087c5baead7a59df07cc22400423a30ce9b652))
* new helper for nested validations ([4656e47](https://github.com/tada5hi/ilingo/commit/4656e470fb9e3c8b793f08d0670253e4e129846d))
* provide utility to create vuelidate store ([9486ae3](https://github.com/tada5hi/ilingo/commit/9486ae3f55471d60b1a3209693b37c694b5e0a4f))
* remove setter for ilingo class + use set instead of map ([f9da1dd](https://github.com/tada5hi/ilingo/commit/f9da1dd82df396674ad693770bb7b681140218d0))
* remove singleton feature + optimized vue/vuelidate plugin install ([e87b1cb](https://github.com/tada5hi/ilingo/commit/e87b1cbc8b671f34906dda6f53d1113f8e1e2811))
* remove synchronous setter/getter ([#425](https://github.com/tada5hi/ilingo/issues/425)) ([23221b0](https://github.com/tada5hi/ilingo/commit/23221b07c7cac865adc2cdb98c55e7904f15fd40))
* severity implementation with composables + component slots ([#461](https://github.com/tada5hi/ilingo/issues/461)) ([986cf04](https://github.com/tada5hi/ilingo/commit/986cf04e67c334b296f10cbad8edad6bfa42d8c2))
* simplify get/set api ([#438](https://github.com/tada5hi/ilingo/issues/438)) ([989f31a](https://github.com/tada5hi/ilingo/commit/989f31a3d38b6c08a776e9afe9db2df3e05fd44c))


### Bug Fixes

* build & updated README.mds ([4154ed2](https://github.com/tada5hi/ilingo/commit/4154ed20f7a4a330260399286d32a9c8454592db))
* change default ilingo prefix for vuelidate to ([299fa2f](https://github.com/tada5hi/ilingo/commit/299fa2f6024c94c38daee7d35a1950654d6f0146))
* prop typing of IVuelidate component ([c2bb84d](https://github.com/tada5hi/ilingo/commit/c2bb84de4f9b713f1636e4df6f52e3fbd71212cf))
* typings for severity helper and composable ([f69c2de](https://github.com/tada5hi/ilingo/commit/f69c2de4db3dc986cb1fe9d4d962b1590870ce82))

## [4.3.1](https://github.com/tada5hi/ilingo/compare/vue-v4.3.0...vue-v4.3.1) (2024-04-22)


### Bug Fixes

* typings for severity helper and composable ([f69c2de](https://github.com/tada5hi/ilingo/commit/f69c2de4db3dc986cb1fe9d4d962b1590870ce82))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @ilingo/vue bumped from ^4.3.0 to ^4.3.1
    * ilingo bumped from ^4.3.0 to ^4.3.1
  * peerDependencies
    * @ilingo/vue bumped from ^4.3.0 to ^4.3.1
    * ilingo bumped from ^4.3.0 to ^4.3.1

## [4.3.0](https://github.com/tada5hi/ilingo/compare/vue-v4.2.0...vue-v4.3.0) (2024-04-22)


### Features

* severity implementation with composables + component slots ([#461](https://github.com/tada5hi/ilingo/issues/461)) ([986cf04](https://github.com/tada5hi/ilingo/commit/986cf04e67c334b296f10cbad8edad6bfa42d8c2))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @ilingo/vue bumped from ^4.2.0 to ^4.3.0
    * ilingo bumped from ^4.2.0 to ^4.3.0
  * peerDependencies
    * @ilingo/vue bumped from ^4.2.0 to ^4.3.0
    * ilingo bumped from ^4.2.0 to ^4.3.0

## [4.2.0](https://github.com/tada5hi/ilingo/compare/vue-v4.1.1...vue-v4.2.0) (2024-04-21)


### Miscellaneous Chores

* **vue:** Synchronize main versions


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @ilingo/vue bumped from ^4.1.1 to ^4.2.0
    * ilingo bumped from ^4.1.1 to ^4.2.0
  * peerDependencies
    * @ilingo/vue bumped from ^4.1.1 to ^4.2.0
    * ilingo bumped from ^4.1.1 to ^4.2.0

## [4.1.1](https://github.com/tada5hi/ilingo/compare/vue-v4.1.0...vue-v4.1.1) (2024-04-20)


### Miscellaneous Chores

* **vue:** Synchronize main versions


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @ilingo/vue bumped from ^4.1.0 to ^4.1.1
    * ilingo bumped from ^4.1.0 to ^4.1.1
  * peerDependencies
    * @ilingo/vue bumped from ^4.1.0 to ^4.1.1
    * ilingo bumped from ^4.1.0 to ^4.1.1

## [4.1.0](https://github.com/tada5hi/ilingo/compare/vue-v4.0.0...vue-v4.1.0) (2024-04-19)


### Features

* add vue export path ([969e1cb](https://github.com/tada5hi/ilingo/commit/969e1cb3bec1a65879d103d2829891acde197718))
* new helper for nested validations ([4656e47](https://github.com/tada5hi/ilingo/commit/4656e470fb9e3c8b793f08d0670253e4e129846d))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @ilingo/vue bumped from ^4.0.0 to ^4.1.0
    * ilingo bumped from ^4.0.0 to ^4.1.0
  * peerDependencies
    * @ilingo/vue bumped from ^4.0.0 to ^4.1.0
    * ilingo bumped from ^4.0.0 to ^4.1.0

## 4.0.0 (2024-04-19)


### ⚠ BREAKING CHANGES

* Public API changed

### Features

* add ilingo package as export path ([0aeea39](https://github.com/tada5hi/ilingo/commit/0aeea39f054ed7e66529cb756554a8e4e0024686))
* avoid multiple di provision & simplified vuelidate plugin ([399d3d3](https://github.com/tada5hi/ilingo/commit/399d3d3c676ee89b7e5470453813c9fafde931b8))
* change memory store constructor ([9e9759b](https://github.com/tada5hi/ilingo/commit/9e9759b98eb85afeaa7f6ee4984246937c88337d))
* initial vuelidate implementation ([3839589](https://github.com/tada5hi/ilingo/commit/383958902729e933e2c746075d6806a766cb353d))
* multiple stores & vuelidate translations ([#437](https://github.com/tada5hi/ilingo/issues/437)) ([f6087c5](https://github.com/tada5hi/ilingo/commit/f6087c5baead7a59df07cc22400423a30ce9b652))
* provide utility to create vuelidate store ([9486ae3](https://github.com/tada5hi/ilingo/commit/9486ae3f55471d60b1a3209693b37c694b5e0a4f))
* remove setter for ilingo class + use set instead of map ([f9da1dd](https://github.com/tada5hi/ilingo/commit/f9da1dd82df396674ad693770bb7b681140218d0))
* remove singleton feature + optimized vue/vuelidate plugin install ([e87b1cb](https://github.com/tada5hi/ilingo/commit/e87b1cbc8b671f34906dda6f53d1113f8e1e2811))
* remove synchronous setter/getter ([#425](https://github.com/tada5hi/ilingo/issues/425)) ([23221b0](https://github.com/tada5hi/ilingo/commit/23221b07c7cac865adc2cdb98c55e7904f15fd40))
* simplify get/set api ([#438](https://github.com/tada5hi/ilingo/issues/438)) ([989f31a](https://github.com/tada5hi/ilingo/commit/989f31a3d38b6c08a776e9afe9db2df3e05fd44c))


### Bug Fixes

* build & updated README.mds ([4154ed2](https://github.com/tada5hi/ilingo/commit/4154ed20f7a4a330260399286d32a9c8454592db))
* change default ilingo prefix for vuelidate to ([299fa2f](https://github.com/tada5hi/ilingo/commit/299fa2f6024c94c38daee7d35a1950654d6f0146))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @ilingo/vue bumped from ^3.2.0 to ^4.0.0
    * ilingo bumped from ^3.2.0 to ^4.0.0
  * peerDependencies
    * @ilingo/vue bumped from ^3.2.0 to ^4.0.0
    * ilingo bumped from ^3.2.0 to ^4.0.0
