/*
 * Copyright (c) 2023.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { normalize } from 'pathe';
import process from 'node:process';
import type { FSStoreOptions, FSStoreOptionsInput } from './types.ts';

export function normalizeOptions(input: FSStoreOptionsInput = {}): FSStoreOptions {
    let directory: string[];

    if (input.directory) {
        directory = Array.isArray(input.directory) ?
            input.directory :
            [input.directory];

        for (let i = 0; i < directory.length; i++) {
            directory[i] = normalize(directory[i]);
        }
    } else {
        directory = [process.cwd()];
    }

    const writeDirectory = normalize(input.writeDirectory ?? directory[0]);
    const watch = input.watch === true;

    return {
        directory,
        writeDirectory,
        watch,
    };
}
