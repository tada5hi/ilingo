/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IIlingo } from 'ilingo';
import { isSyncUnavailableError } from 'ilingo';
import type { App, MaybeRefOrGetter } from 'vue';
import { toValue } from 'vue';
import { injectIlingo } from './instance.ts';
import { injectLocale } from './locale.ts';
import type { TranslateFn } from './types.ts';

/**
 * Build a synchronous lookup over an `IIlingo` instance, for plain
 * functions that return visible text (a formatter, a status label).
 *
 * The locale is read when the function is called, not when it is created,
 * unless `ctx.locale` is given. A missing key and a `SyncUnavailableError`
 * both yield the `<namespace>.<key>` placeholder; any other store or
 * formatter error is rethrown.
 */
export function createTranslate(
    instance: IIlingo,
    locale: MaybeRefOrGetter<string>,
): TranslateFn {
    return (ctx) => {
        const placeholder = `${ctx.namespace}.${ctx.key}`;

        try {
            const value = instance.getSync({
                ...ctx,
                locale: ctx.locale ?? toValue(locale),
            });

            return value ?? placeholder;
        } catch (e) {
            if (isSyncUnavailableError(e)) {
                return placeholder;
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
