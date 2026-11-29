import type { GetContext, IIlingo } from 'ilingo';
import type { Ref } from 'vue';
import type { GetContextReactive } from '../types.ts';

export type UseScopedCatalogResult = {
    /** The scoped `Ilingo` instance — exposed for advanced cases. */
    instance: IIlingo;
    /**
     * `useTranslation`-shaped lookup bound to the scoped instance. Use this
     * inside the same setup that called `useScopedCatalog` — provide/inject
     * is hierarchical, so a same-component `useTranslation` would still see
     * the parent instance.
     */
    t(ctx: GetContextReactive): Ref<string>;
};

/**
 * A synchronous lookup returned by `createTranslate` / `useTranslate`: the
 * translation, or `<namespace>.<key>` for a missing key and while a store
 * still needs I/O.
 */
export type TranslateFn = (ctx: GetContext) => string;

/**
 * One entry of `useTranslations`: the same shape `useTranslation` takes
 * (`namespace`, `key`, optional reactive `data` / `count`, `locale`).
 */
export type TranslationElement = GetContextReactive;

/**
 * One entry of `useTranslationsForNamespace`: a `TranslationElement` whose
 * namespace is given once for the whole batch.
 */
export type NamespaceTranslationElement = Omit<GetContextReactive, 'namespace'>;

/**
 * The reactive map returned by `useTranslations` and
 * `useTranslationsForNamespace`, keyed by each element's `key`.
 */
export type TranslationsMap<T extends readonly { key: string }[]> = {
    readonly [K in T[number]['key']]: string
};
