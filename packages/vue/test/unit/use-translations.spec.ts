/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { flushPromises, mount } from '@vue/test-utils';
import {
    MemoryStore,
    defineCatalog,
    defineLocale,
    defineNamespace,
    defineTranslations,
} from 'ilingo';
import {
    describe, expect, expectTypeOf, it,
} from 'vitest';
import type { Ref } from 'vue';
import { defineComponent, h, ref } from 'vue';
import {
    injectLocale,
    install,
    useTranslations,
    useTranslationsForNamespace,
} from '../../src';

function createStore() {
    return new MemoryStore({
        data: defineCatalog([
            defineLocale('en', [
                defineNamespace('app', [defineTranslations({ save: 'Save', items: '{{count}} items' })]),
                defineNamespace('form', [defineTranslations({ name: 'Name' })]),
            ]),
            defineLocale('de', [
                defineNamespace('app', [defineTranslations({ save: 'Speichern', items: '{{count}} Elemente' })]),
                defineNamespace('form', [defineTranslations({ name: 'Name (de)' })]),
            ]),
        ]),
    });
}

function mountWith<T>(setup: () => T) {
    let result!: T;
    let locale!: Ref<string>;
    const wrapper = mount(defineComponent({
        setup() {
            result = setup();
            locale = injectLocale();
            return () => h('div');
        },
    }), {
        global: {
            plugins: [[{ install }, { store: createStore(), locale: 'en' }]],
        },
    });

    return { wrapper, result: () => result, locale: () => locale };
}

describe('useTranslationsForNamespace', () => {
    it('renders every key', async () => {
        const count = ref(2);
        const { result } = mountWith(() => useTranslationsForNamespace('app', [
            { key: 'save' },
            { key: 'items', data: { count } },
        ] as const));
        await flushPromises();

        const t = result();
        expect(t.save).toEqual('Save');
        expect(t.items).toEqual('2 items');
    });

    it('seeds the first render synchronously', () => {
        const { result } = mountWith(() => useTranslationsForNamespace('app', [
            { key: 'save' },
        ] as const));

        expect(result().save).toEqual('Save');
    });

    it('reacts to data refs', async () => {
        const count = ref(2);
        const { result } = mountWith(() => useTranslationsForNamespace('app', [
            { key: 'items', data: { count } },
        ] as const));
        await flushPromises();

        count.value = 3;
        await flushPromises();

        expect(result().items).toEqual('3 items');
    });

    it('reacts to the locale', async () => {
        const { result, locale } = mountWith(() => useTranslationsForNamespace('app', [
            { key: 'save' },
            { key: 'items', data: { count: 1 } },
        ] as const));
        await flushPromises();

        locale().value = 'de';
        await flushPromises();

        expect(result().save).toEqual('Speichern');
        expect(result().items).toEqual('1 Elemente');
    });

    it('types the map from the const tuple', () => {
        const { result } = mountWith(() => useTranslationsForNamespace('app', [
            { key: 'save' },
            { key: 'items' },
        ] as const));
        const t = result();

        expectTypeOf(t).toEqualTypeOf<{ readonly save: string; readonly items: string }>();
        // @ts-expect-error unknown key
        expect(t.saev).toBeUndefined();
    });
});

describe('useTranslations', () => {
    it('resolves keys from several namespaces', async () => {
        const { result } = mountWith(() => useTranslations([
            { namespace: 'app', key: 'save' },
            { namespace: 'form', key: 'name' },
        ] as const));
        await flushPromises();

        const t = result();
        expect(t.save).toEqual('Save');
        expect(t.name).toEqual('Name');
        expectTypeOf(t).toEqualTypeOf<{ readonly save: string; readonly name: string }>();
    });

    it('lets the last element win for a duplicate key', async () => {
        const { result } = mountWith(() => useTranslations([
            { namespace: 'app', key: 'save' },
            { namespace: 'app', key: 'save', locale: 'de' },
        ] as const));
        await flushPromises();

        expect(result().save).toEqual('Speichern');
    });

    it('keeps a __proto__ key as an own entry', async () => {
        const { result } = mountWith(() => useTranslations([
            { namespace: 'app', key: '__proto__' },
        ] as const));
        await flushPromises();

        expect(Object.hasOwn(result(), '__proto__')).toBe(true);
        expect(result()['__proto__']).toEqual('app.__proto__');
    });
});
