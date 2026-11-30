/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import ilingoVue, { injectLocale } from '@ilingo/vue';
import type { UseLocaleReturn } from '@vuecs/locale';
import vuecsLocale, { LOCALE_MANAGER_SYMBOL } from '@vuecs/locale';
import { describe, expect, it } from 'vitest';
import type { App } from 'vue';
import {
    createApp,
    nextTick,
    watch,
} from 'vue';
import { syncLocale } from '../../src';

function createTestApp(options: { vuecs?: boolean } = {}): { app: App, manager: UseLocaleReturn | undefined } {
    const app = createApp({ render: () => null });

    if (options.vuecs !== false) {
        app.use(vuecsLocale, { initial: 'de', persist: false, syncLang: false });
    }

    app.use(ilingoVue, { locale: 'en' } as any);

    const manager = app._context.provides[LOCALE_MANAGER_SYMBOL as any] as UseLocaleReturn | undefined;

    return { app, manager };
}

describe('syncLocale', () => {
    it('syncs immediately', () => {
        const { app } = createTestApp();

        syncLocale(app);

        expect(injectLocale(app).value).toEqual('de');
    });

    it('follows changes of the vuecs locale', async () => {
        const { app, manager } = createTestApp();
        syncLocale(app);

        manager!.set('fr');
        await nextTick();

        expect(injectLocale(app).value).toEqual('fr');
    });

    it('narrows the value with match', async () => {
        const { app, manager } = createTestApp();
        syncLocale(app, { match: (value) => value.split('-')[0] });

        manager!.set('de-AT');
        await nextTick();

        expect(injectLocale(app).value).toEqual('de');
    });

    it('keeps the locale when match returns undefined', async () => {
        const { app, manager } = createTestApp();
        syncLocale(app, { match: (value) => (value === 'en' ? value : undefined) });

        // first sync: 'de' does not match
        expect(injectLocale(app).value).toEqual('en');

        manager!.set('ja');
        await nextTick();
        expect(injectLocale(app).value).toEqual('en');
    });

    it('is one-way', async () => {
        const { app, manager } = createTestApp();
        syncLocale(app);

        injectLocale(app).value = 'es';
        await nextTick();

        expect(manager!.resolved.value).toEqual('de');
    });

    it('is a no-op without the vuecs plugin', () => {
        const { app } = createTestApp({ vuecs: false });

        const stop = syncLocale(app);

        expect(typeof stop).toEqual('function');
        expect(() => stop()).not.toThrow();
        expect(injectLocale(app).value).toEqual('en');
    });

    it('stops when stop() is called', async () => {
        const { app, manager } = createTestApp();
        const stop = syncLocale(app);

        stop();
        manager!.set('fr');
        await nextTick();

        expect(injectLocale(app).value).toEqual('de');
    });

    it('stops when the app unmounts', async () => {
        const { app, manager } = createTestApp();
        syncLocale(app);
        app.mount(document.createElement('div'));

        app.unmount();
        manager!.set('es');
        await nextTick();

        expect(injectLocale(app).value).toEqual('de');
    });

    it('returns the same stop handle on a second call', async () => {
        const { app, manager } = createTestApp();
        const first = syncLocale(app);
        const second = syncLocale(app, { match: () => 'xx' });

        expect(second).toBe(first);

        let writes = 0;
        watch(injectLocale(app), () => { writes += 1; }, { flush: 'sync' });

        manager!.set('fr');
        await nextTick();

        expect(injectLocale(app).value).toEqual('fr');
        expect(writes).toEqual(1);
    });

    it('resolves the plugins only from the given app', () => {
        const { app: other } = createTestApp();
        const target = createApp({ render: () => null });
        target.use(ilingoVue, { locale: 'en' } as any);

        const stop = other.runWithContext(() => syncLocale(target));

        expect(injectLocale(target).value).toEqual('en');
        stop();
    });

    it('stops the watcher when the first sync throws', async () => {
        const { app, manager } = createTestApp();
        let calls = 0;

        expect(() => syncLocale(app, {
            match: () => {
                calls += 1;
                throw new Error('boom');
            },
        })).toThrow('boom');

        manager!.set('fr');
        await nextTick();

        expect(calls).toEqual(1);
        expect(syncLocale(app)).not.toBe(undefined);
        expect(injectLocale(app).value).toEqual('fr');
    });
});
