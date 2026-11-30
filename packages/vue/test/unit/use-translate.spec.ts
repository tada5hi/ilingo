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
    createTranslateSync,
    createTranslate,
    injectLocale,
    install,
    useTranslateSync,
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

/** Answers synchronously only after an async `get` loaded it, like a `LoaderStore`. */
class LazyStore implements IStore {
    readonly id = 'lazy';

    loads = 0;

    loaded = false;

    constructor(protected fail = false) {}

    async get(): Promise<Leaf | undefined> {
        this.loads += 1;

        if (this.fail) {
            throw new Error('load failed');
        }

        this.loaded = true;

        return 'Lazy';
    }

    getSync(context: StoreGetContext): Leaf | undefined {
        if (!this.loaded) {
            throwSyncUnavailable(context, this.id);
        }

        return 'Lazy';
    }

    async getLocales(): Promise<string[]> {
        return ['en'];
    }
}

const flush = () => new Promise((resolve) => { setTimeout(resolve, 0); });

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

describe('createTranslateSync', () => {
    it('returns the translation', () => {
        const translate = createTranslateSync(new Ilingo({ store: createStore() }), 'en');

        expect(translate({ namespace: 'app', key: 'save' })).toEqual('Save');
        expect(translate({ namespace: 'app', key: 'items', data: { count: 2 } })).toEqual('2 items');
    });

    it('reads the locale at call time', () => {
        const locale = ref('en');
        const translate = createTranslateSync(new Ilingo({ store: createStore() }), locale);

        locale.value = 'de';

        expect(translate({ namespace: 'app', key: 'save' })).toEqual('Speichern');
    });

    it('accepts a getter for the locale', () => {
        const locale = ref('de');
        const translate = createTranslateSync(new Ilingo({ store: createStore() }), () => locale.value);

        expect(translate({ namespace: 'app', key: 'save' })).toEqual('Speichern');
    });

    it('lets an explicit ctx.locale win', () => {
        const translate = createTranslateSync(new Ilingo({ store: createStore() }), 'en');

        expect(translate({ namespace: 'app', key: 'save', locale: 'de' })).toEqual('Speichern');
    });

    it('returns the placeholder for a missing key', () => {
        const translate = createTranslateSync(new Ilingo({ store: createStore() }), 'en');

        expect(translate({ namespace: 'app', key: 'nope' })).toEqual('app.nope');
    });

    it('returns the placeholder while a store needs I/O', () => {
        const translate = createTranslateSync(new Ilingo({ store: new AsyncOnlyStore() }), 'en');

        expect(translate({ namespace: 'app', key: 'save' })).toEqual('app.save');
    });

    it('rethrows any other store error', () => {
        const translate = createTranslateSync(new Ilingo({ store: new BrokenStore() }), 'en');

        expect(() => translate({ namespace: 'app', key: 'save' })).toThrow('boom');
    });

    it('starts loading a lazy store on a miss, so a later call answers', async () => {
        const store = new LazyStore();
        const translate = createTranslateSync(new Ilingo({ store }), 'en');

        expect(translate({ namespace: 'app', key: 'save' })).toEqual('app.save');
        expect(store.loads).toEqual(1);

        await flush();

        expect(translate({ namespace: 'app', key: 'save' })).toEqual('Lazy');
    });

    it('drops a failed background load without an unhandled rejection', async () => {
        const store = new LazyStore(true);
        const translate = createTranslateSync(new Ilingo({ store }), 'en');

        expect(translate({ namespace: 'app', key: 'save' })).toEqual('app.save');

        await flush();

        expect(store.loads).toEqual(1);
    });
});

describe('createTranslate', () => {
    it('awaits a store that needs I/O', async () => {
        const translate = createTranslate(new Ilingo({ store: new AsyncOnlyStore() }), 'en');

        await expect(translate({ namespace: 'app', key: 'save' })).resolves.toEqual('Async');
    });

    it('reads the locale at call time', async () => {
        const locale = ref('en');
        const translate = createTranslate(new Ilingo({ store: createStore() }), locale);

        locale.value = 'de';

        await expect(translate({ namespace: 'app', key: 'save' })).resolves.toEqual('Speichern');
    });

    it('resolves the placeholder for a missing key', async () => {
        const translate = createTranslate(new Ilingo({ store: createStore() }), 'en');

        await expect(translate({ namespace: 'app', key: 'nope' })).resolves.toEqual('app.nope');
    });

    it('rejects with a store error', async () => {
        const translate = createTranslate(new Ilingo({ store: new BrokenStore() }), 'en');

        await expect(translate({ namespace: 'app', key: 'save' })).rejects.toThrow('boom');
    });
});

describe('useTranslateSync', () => {
    it('uses the instance and locale of the given app outside setup', () => {
        const app = createApp({ render: () => null });
        install(app, { store: createStore(), locale: 'en' });

        const translate = useTranslateSync(app);
        expect(translate({ namespace: 'app', key: 'save' })).toEqual('Save');

        injectLocale(app).value = 'de';
        expect(translate({ namespace: 'app', key: 'save' })).toEqual('Speichern');
    });

    it('resolves the app from the injection context', () => {
        const app = createApp({ render: () => null });
        install(app, { store: createStore(), locale: 'de' });

        const translate = app.runWithContext(() => useTranslateSync());

        expect(translate({ namespace: 'app', key: 'save' })).toEqual('Speichern');
    });
});

describe('useTranslate', () => {
    it('uses the instance and locale of the given app', async () => {
        const app = createApp({ render: () => null });
        install(app, { store: createStore(), locale: 'de' });

        const translate = useTranslate(app);

        await expect(translate({ namespace: 'app', key: 'save' })).resolves.toEqual('Speichern');
    });
});
