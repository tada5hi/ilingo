/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// An enum is TypeScript syntax that Node's native type stripping cannot
// erase, so this file only loads through locter's transpiling fallback (#1098).
enum Status {
    ACTIVE = 'active',
    INACTIVE = 'inactive',
}

export default {
    type: 'translations',
    data: {
        [Status.ACTIVE]: 'Aktiv',
        [Status.INACTIVE]: 'Inaktiv',
    },
};
