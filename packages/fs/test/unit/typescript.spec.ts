/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SyncUnavailableError } from 'ilingo';
import { FSStore } from '../../src';

const dataPath = path.join(__dirname, '..', 'data');

describe('FSStore: TypeScript modules beyond type stripping (#1098)', () => {
    // de/status.ts declares an enum, which Node's strip-only mode rejects
    // (ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX); locter retries it with a transpiler.
    const directory = path.join(dataPath, 'language');

    it('loads the module on a cold async and a cold sync read alike', async () => {
        const asyncStore = new FSStore({ directory });
        const syncStore = new FSStore({ directory });

        for (const [key, expected] of [['active', 'Aktiv'], ['inactive', 'Inaktiv']]) {
            const ctx = { locale: 'de', namespace: 'status', key };

            expect(await asyncStore.get(ctx)).toEqual(expected);
            expect(syncStore.getSync(ctx)).toEqual(expected);
        }
    });

    describe('when a module cannot be loaded at all', () => {
        const brokenDirectory = path.join(dataPath, 'broken');
        const ctx = { locale: 'de', namespace: 'form', key: 'email' };
        // The parse failure surfaces as is, with Node's syntax error code.
        const failure = { code: 'ERR_INVALID_TYPESCRIPT_SYNTAX' };

        it('rejects every async read instead of caching an empty namespace', async () => {
            const store = new FSStore({ directory: brokenDirectory });

            await expect(store.get(ctx)).rejects.toMatchObject(failure);
            await expect(store.get(ctx)).rejects.toMatchObject(failure);
        });

        it('throws on every sync read instead of caching an empty namespace', () => {
            const store = new FSStore({ directory: brokenDirectory });

            for (let i = 0; i < 2; i++) {
                let error: unknown;
                try {
                    store.getSync(ctx);
                } catch (e) {
                    error = e;
                }

                // A real fault, not "only available asynchronously".
                expect(error).toMatchObject(failure);
                expect(error).not.toBeInstanceOf(SyncUnavailableError);
            }
        });
    });
});
