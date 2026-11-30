/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { injectLocale } from '@ilingo/vue';
import type { UseLocaleReturn } from '@vuecs/locale';
import { LOCALE_MANAGER_SYMBOL } from '@vuecs/locale';
import type { App } from 'vue';
import { effectScope, inject, watch } from 'vue';
import type { SyncLocaleOptions } from './types.ts';

const active = new WeakMap<App, () => void>();

const noop = () => {};

/**
 * Keep the `@ilingo/vue` locale of `app` in sync with the resolved locale of
 * the `@vuecs/locale` manager. One-way: vuecs is the source of truth, and a
 * write to the ilingo locale is not reflected back.
 *
 * Install both plugins before calling it. The first sync runs immediately,
 * so the first render (including a server render) uses the vuecs locale.
 * Without the vuecs plugin this is a no-op. With the vuecs plugin but
 * without `@ilingo/vue` it throws.
 *
 * The watcher lives in an effect scope owned by the app and stops on
 * `app.unmount()`. A second call while the bridge is active returns the
 * first call's stop handle (its options win).
 *
 * @returns a function that stops the bridge.
 */
export function syncLocale(app: App, options: SyncLocaleOptions = {}): () => void {
    const existing = active.get(app);

    if (existing) {
        return existing;
    }

    // Resolve both plugins from `app` alone: under another app's
    // `runWithContext` a plain lookup would fall back to that app.
    const manager = app.runWithContext(() => inject<UseLocaleReturn | undefined>(LOCALE_MANAGER_SYMBOL, undefined));

    if (!manager) {
        return noop;
    }

    const locale = app.runWithContext(() => injectLocale());
    const match = options.match ?? ((value: string) => value);

    const scope = effectScope(true);

    try {
        scope.run(() => {
            watch(manager.resolved, (value) => {
                const next = match(value);

                if (next !== undefined && next !== locale.value) {
                    locale.value = next;
                }
            }, { immediate: true });
        });
    } catch (e) {
        // A throw from the first `match` call would leave the watcher
        // subscribed with no stop handle anyone could reach.
        scope.stop();

        throw e;
    }

    const stop = () => {
        scope.stop();

        if (active.get(app) === stop) {
            active.delete(app);
        }
    };

    active.set(app, stop);
    app.onUnmount(stop);

    return stop;
}
