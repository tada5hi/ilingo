/*
 * Copyright (c) 2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { PropType, SlotsType, VNodeChild } from 'vue';
import {
    computed,
    defineComponent,
    toRef,
} from 'vue';
import { useSeverity, useTranslationsForBaseValidation } from './composables/index.ts';
import { SlotName } from './constants.ts';
import type { KeyValue, SlotProps } from './types.ts';

const IVuelidate = defineComponent({
    props: {
        validation: {
            type: Object as PropType<Record<string, any>>,
            required: true,
        },
    },
    slots: Object as SlotsType<{
        [SlotName.DEFAULT]: SlotProps
    }>,
    setup(props, { slots }) {
        const validation = toRef(props, 'validation');
        const translations = useTranslationsForBaseValidation((validation as Record<string, any>).value);

        const keyValuePairs = computed<KeyValue<string>[]>(() => {
            const output : KeyValue<string>[] = [];
            const keys = Object.keys(translations.value);

            for (const key of keys) {
                output.push({
                    key,
                    value: translations.value[key],
                });
            }

            return output;
        });

        const severity = useSeverity(validation as any);

        return () => {
            if (typeof slots[SlotName.DEFAULT] === 'undefined') {
                const output : VNodeChild = [];

                for (let i = 0; i < keyValuePairs.value.length; i++) {
                    output.push(keyValuePairs.value[i].value);
                }

                return output;
            }

            return slots[SlotName.DEFAULT]({
                data: keyValuePairs.value,
                severity: severity.value,
            } satisfies SlotProps);
        };
    },
});

export {
    IVuelidate,
};
