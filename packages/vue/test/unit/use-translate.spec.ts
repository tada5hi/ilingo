/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { IStore, Leaf, StoreGetContext } from 'ilingo';
import {
    Ilingo,
    MemoryStore,
    defineCatalog,
    defineLocale,
    defineNamespace,
    defineTranslations,
    throwSyncUnavailable,
} from 'ilingo';
import { describe, expect, it } from 'vitest';
import { createApp, ref } from 'vue';
import {
    createTranslate,
    injectLocale,
    install,
    useTranslate,
} from '../../src';

function createStore() {
    return new MemoryStore({
        data: defineCatalog([
            defineLocale('en', [
                defineNamespace('app', [defineTranslations({ save: 'Save', items: '{{count}} items' })]),
            ]),
            defineLocale('de', [
                defineNamespace('app', [defineTranslations({ save: 'Speichern' })]),
            ]),
        ]),
    });
}

class AsyncOnlyStore implements IStore {
    readonly id = 'async-only';

    async get(): Promise<Leaf | undefined> {
        return 'Async';
    }

    getSync(context: StoreGetContext): Leaf | undefined {
        throwSyncUnavailable(context, this.id);
    }

    async getLocales(): Promise<string[]> {
        return ['en'];
    }
}

class BrokenStore implements IStore {
    readonly id = 'broken';

    async get(): Promise<Leaf | undefined> {
        throw new Error('boom');
    }

    getSync(): Leaf | undefined {
        throw new Error('boom');
    }

    async getLocales(): Promise<string[]> {
        return ['en'];
    }
}

describe('createTranslate', () => {
    it('returns the translation', () => {
        const translate = createTranslate(new Ilingo({ store: createStore() }), 'en');

        expect(translate({ namespace: 'app', key: 'save' })).toEqual('Save');
        expect(translate({ namespace: 'app', key: 'items', data: { count: 2 } })).toEqual('2 items');
    });

    it('reads the locale at call time', () => {
        const locale = ref('en');
        const translate = createTranslate(new Ilingo({ store: createStore() }), locale);

        locale.value = 'de';

        expect(translate({ namespace: 'app', key: 'save' })).toEqual('Speichern');
    });

    it('accepts a getter for the locale', () => {
        const locale = ref('de');
        const translate = createTranslate(new Ilingo({ store: createStore() }), () => locale.value);

        expect(translate({ namespace: 'app', key: 'save' })).toEqual('Speichern');
    });

    it('lets an explicit ctx.locale win', () => {
        const translate = createTranslate(new Ilingo({ store: createStore() }), 'en');

        expect(translate({ namespace: 'app', key: 'save', locale: 'de' })).toEqual('Speichern');
    });

    it('returns the placeholder for a missing key', () => {
        const translate = createTranslate(new Ilingo({ store: createStore() }), 'en');

        expect(translate({ namespace: 'app', key: 'nope' })).toEqual('app.nope');
    });

    it('returns the placeholder while a store needs I/O', () => {
        const translate = createTranslate(new Ilingo({ store: new AsyncOnlyStore() }), 'en');

        expect(translate({ namespace: 'app', key: 'save' })).toEqual('app.save');
    });

    it('rethrows any other store error', () => {
        const translate = createTranslate(new Ilingo({ store: new BrokenStore() }), 'en');

        expect(() => translate({ namespace: 'app', key: 'save' })).toThrow('boom');
    });
});

describe('useTranslate', () => {
    it('uses the instance and locale of the given app outside setup', () => {
        const app = createApp({ render: () => null });
        install(app, { store: createStore(), locale: 'en' });

        const translate = useTranslate(app);
        expect(translate({ namespace: 'app', key: 'save' })).toEqual('Save');

        injectLocale(app).value = 'de';
        expect(translate({ namespace: 'app', key: 'save' })).toEqual('Speichern');
    });

    it('resolves the app from the injection context', () => {
        const app = createApp({ render: () => null });
        install(app, { store: createStore(), locale: 'de' });

        const translate = app.runWithContext(() => useTranslate());

        expect(translate({ namespace: 'app', key: 'save' })).toEqual('Speichern');
    });
});
