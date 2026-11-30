/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { GetContext, IIlingo } from 'ilingo';
import { isSyncUnavailableError } from 'ilingo';
import type { App, MaybeRefOrGetter } from 'vue';
import { toValue } from 'vue';
import { injectIlingo } from './instance.ts';
import { injectLocale } from './locale.ts';
import type { TranslateFn, TranslateSyncFn } from './types.ts';

function resolveContext(ctx: GetContext, locale: MaybeRefOrGetter<string>): GetContext {
    return {
        ...ctx,
        locale: ctx.locale ?? toValue(locale),
    };
}

function toPlaceholder(ctx: GetContext): string {
    return `${ctx.namespace}.${ctx.key}`;
}

/**
 * Build a lookup over an `IIlingo` instance for plain (async) functions:
 * it awaits store I/O, so a lazy store (a `LoaderStore`, a remote adapter)
 * resolves the real translation.
 *
 * The locale is read when the function is called, not when it is created,
 * unless `ctx.locale` is given. A missing key resolves to the
 * `<namespace>.<key>` placeholder; a store or formatter error rejects.
 */
export function createTranslate(
    instance: IIlingo,
    locale: MaybeRefOrGetter<string>,
): TranslateFn {
    return async (ctx) => {
        const value = await instance.get(resolveContext(ctx, locale));

        return value || toPlaceholder(ctx);
    };
}

/**
 * Build a synchronous lookup over an `IIlingo` instance, for plain
 * functions that must return visible text right away (a formatter, a
 * status label).
 *
 * The locale is read when the function is called, not when it is created,
 * unless `ctx.locale` is given. A missing key and a `SyncUnavailableError`
 * both yield the `<namespace>.<key>` placeholder; any other store or
 * formatter error is rethrown.
 *
 * On a `SyncUnavailableError` it starts the asynchronous lookup in the
 * background, so a lazy store loads that namespace and a later call
 * answers. The value already returned does not update; a failed background
 * load is dropped (use {@link createTranslate} to see it).
 */
export function createTranslateSync(
    instance: IIlingo,
    locale: MaybeRefOrGetter<string>,
): TranslateSyncFn {
    return (ctx) => {
        const resolved = resolveContext(ctx, locale);

        try {
            return instance.getSync(resolved) || toPlaceholder(ctx);
        } catch (e) {
            if (isSyncUnavailableError(e)) {
                instance.get(resolved).catch(() => undefined);

                return toPlaceholder(ctx);
            }

            throw e;
        }
    };
}

/**
 * {@link createTranslate} over the injected instance and locale. Call it in
 * `setup()`, under `app.runWithContext()`, or pass the `app`.
 */
export function useTranslate(app?: App): TranslateFn {
    return createTranslate(injectIlingo(app), injectLocale(app));
}

/**
 * {@link createTranslateSync} over the injected instance and locale. Call it
 * in `setup()`, under `app.runWithContext()`, or pass the `app`.
 */
export function useTranslateSync(app?: App): TranslateSyncFn {
    return createTranslateSync(injectIlingo(app), injectLocale(app));
}
