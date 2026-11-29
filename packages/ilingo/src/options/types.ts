import type { IStore } from '../store/index.ts';
import type { Fallback, MissingKeyHandler } from '../types.ts';
import type { Formatter } from '../utils/types.ts';

/**
 * Options accepted by the `Ilingo` constructor and `Ilingo.clone()`.
 *
 * Every field is optional: the constructor applies a runtime default for
 * each absent entry, so `new Ilingo()` (no argument) yields a usable
 * instance.
 *
 * Adding a new field is non-breaking only when it is optional **and** has
 * a default that preserves existing behaviour — keep this contract before
 * touching this file.
 */
export type IlingoOptions = {
    /**
     * Store(s) added to the instance's `stores` set at construction time —
     * a single store or an array. An array is registered in order, so an
     * earlier store is consulted first and wins per key (same precedence as
     * calling `Ilingo.registerStore()` for each in turn). More can be added
     * later via `registerStore()` / `merge()`. When omitted, the instance
     * resolves every key through `onMissingKey` (or the default warn-once).
     */
    store?: IStore | IStore[],

    /**
     * Active locale used when `get()` is called without an explicit `locale`.
     * Defaults to `LOCALE_DEFAULT` (`'en'`).
     */
    locale?: string,

    /**
     * Fallback locale chain for `Ilingo.get()`.
     *
     * - `string`        → tried after the requested locale, before the default.
     * - `string[]`      → same as above with multiple entries, applied in order.
     * - `(locale) => string[]` → computed per call.
     * - `false` / `[]`  → opt out of fallback entirely.
     * - `undefined`     → derived from BCP-47 parents of the requested locale.
     */
    fallback?: Fallback,

    /**
     * Called when no store yields a value for the key after the fallback
     * chain is exhausted. Returning a string makes that string the result
     * of `get()`; returning `undefined` (or nothing) keeps `get()`'s
     * result `undefined`. When omitted, the runtime warns once per
     * `(locale, namespace, key)` triple in non-production environments.
     */
    onMissingKey?: MissingKeyHandler,

    /**
     * Custom formatters to register on the instance's `FormatterRegistry`
     * at construction time. Equivalent to calling
     * `ilingo.registerFormatter(name, fn)` for each entry afterwards —
     * kept as constructor sugar so a fully-configured instance can be
     * defined in one expression.
     *
     * Built-in formatters (`number`, `date`, `list`) are registered by
     * the registry; entries here can override them by re-registering
     * the same name.
     */
    formatters?: Record<string, Formatter>,
};
