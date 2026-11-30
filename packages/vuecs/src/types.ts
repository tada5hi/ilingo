/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

export type SyncLocaleOptions = {
    /**
     * Narrow the resolved vuecs locale (a BCP-47 tag such as `de-AT`) onto a
     * locale ilingo has a catalog for. Returning `undefined` leaves the
     * ilingo locale untouched.
     *
     * @default identity
     */
    match?: (value: string) => string | undefined;
};
