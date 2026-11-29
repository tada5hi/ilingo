/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Ref } from 'vue';
import { reactive } from 'vue';
import type {
    NamespaceTranslationElement,
    TranslationElement,
    TranslationsMap,
} from './types.ts';
import { useTranslation } from './use-translation.ts';

/**
 * Reactive translations for a batch of `(namespace, key)` elements, as one
 * map keyed by each element's `key` (read as `t.save` in script and
 * template). Pass the elements as a `const` tuple so an unknown key is a
 * type error.
 *
 * Every entry is a {@link useTranslation}, so the first render is seeded
 * synchronously, `data` / `count` refs and the injected locale stay
 * reactive, and cleanup is tied to the active effect scope.
 *
 * Elements that share a `key` (e.g. the same key in two namespaces)
 * overwrite each other: the last one wins.
 */
export function useTranslations<const T extends readonly TranslationElement[]>(
    elements: T,
): TranslationsMap<T> {
    const output: Record<string, Ref<string>> = {};

    for (const element of elements) {
        output[element.key] = useTranslation(element);
    }

    return reactive(output) as unknown as TranslationsMap<T>;
}

/**
 * {@link useTranslations} for elements that all live in one namespace.
 */
export function useTranslationsForNamespace<const T extends readonly NamespaceTranslationElement[]>(
    namespace: string,
    elements: T,
): TranslationsMap<T> {
    const output = useTranslations(elements.map((element) => ({ ...element, namespace })));

    return output as unknown as TranslationsMap<T>;
}
