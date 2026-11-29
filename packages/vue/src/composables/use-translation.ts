/*
 * Copyright (c) 2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { computedAsync } from '@vueuse/core';
import { isInvalidatingStore } from 'ilingo';
import type { Ref } from 'vue';
import {
    getCurrentScope,
    onScopeDispose,
    ref,
    unref,
} from 'vue';
import type { GetContextReactive } from '../types.ts';
import { extractReactiveData, resolveSync } from './utils.ts';
import { injectIlingo } from './instance.ts';
import { injectLocale } from './locale.ts';

/**
 * Reactive translation for `(namespace, key)` in the injected locale.
 *
 * Cleanup (store `invalidate` subscriptions and the `computedAsync`
 * watcher) is tied to the active effect scope. When called outside one,
 * e.g. under `app.runWithContext()`, wrap the call in an `effectScope()`
 * and `stop()` it when the value is no longer needed.
 */
export function useTranslation(ctx: GetContextReactive): Ref<string> {
    const instance = injectIlingo();
    const locale = injectLocale();

    const defaultValue = `${ctx.namespace}.${ctx.key}`;

    const buildContext = () => ({
        locale: ctx.locale ?
            ctx.locale :
            locale.value,
        data: ctx.data ?
            extractReactiveData(ctx.data) :
            undefined,
        namespace: ctx.namespace,
        key: ctx.key,
        count: unref(ctx.count),
    });

    // Seed the computedAsync with a synchronous lookup instead of the
    // placeholder. In-memory stores can answer right away, which makes the
    // *first* render the real string — on the server (no await point to
    // wait for) and on the client (no hydration mismatch against the
    // server's markup). Stores that need I/O return undefined here and the
    // placeholder is used, exactly as before. See issue #988.
    const initialValue = resolveSync(instance, buildContext()) || defaultValue;

    // Bumping this ref forces the computedAsync below to re-run. Used by the
    // invalidation subscriptions further down — without a tracked dep that
    // changes on invalidate, computedAsync has no reason to re-execute.
    const invalidationTick = ref(0);

    // Subscribe to invalidation events from any IInvalidatingStore in the
    // instance's store set. Filter by (namespace, key) — a watcher event for an
    // unrelated key should not cause us to re-render. The composable's
    // computedAsync re-runs on the next tick because `invalidationTick.value`
    // is in its dep set.
    const unsubscribes: Array<() => void> = [];

    for (const store of instance.stores.values()) {
        if (!isInvalidatingStore(store)) {
            continue;
        }

        const stop = store.on('invalidate', (invLocale, invGroup) => {
            if (invLocale !== undefined && invLocale !== (ctx.locale ?? locale.value)) {
                return;
            }

            if (invGroup !== undefined && invGroup !== ctx.namespace) {
                return;
            }

            invalidationTick.value += 1;
        });

        unsubscribes.push(stop);
    }

    // Outside an effect scope (e.g. under `app.runWithContext()`) there is
    // nothing to attach the cleanup to: Vue would warn and the subscriptions
    // (and the computedAsync watcher) would live forever. Such callers wrap
    // the call in their own `effectScope()` and `stop()` it. See #1075.
    if (getCurrentScope()) {
        onScopeDispose(() => {
            for (const stop of unsubscribes) {
                stop();
            }
        });
    }

    return computedAsync(
        async () => {
            // Add the tick to the dep set so invalidation re-runs this block.
            // eslint-disable-next-line @typescript-eslint/no-unused-expressions
            invalidationTick.value;

            const value = await instance.get(buildContext());

            return value || defaultValue;
        },
        initialValue,
    );
}
