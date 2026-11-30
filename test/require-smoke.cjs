/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/*
 * CommonJS smoke: require() every `exports` entry of every published
 * package, the way a CommonJS consumer would. The packages ship ESM only;
 * Node >= 22.12 loads them through require(esm) because each entry carries
 * a `default` condition. Run after `npm run build`.
 */

const fs = require('node:fs');
const path = require('node:path');

const packagesDir = path.join(__dirname, '..', 'packages');
let failures = 0;
let checked = 0;

for (const dir of fs.readdirSync(packagesDir)) {
    const manifest = JSON.parse(fs.readFileSync(path.join(packagesDir, dir, 'package.json'), 'utf8'));

    if (manifest.private) {
        continue;
    }

    for (const key of Object.keys(manifest.exports || {})) {
        if (key === './package.json') {
            continue;
        }

        const id = key === '.' ? manifest.name : `${manifest.name}/${key.slice(2)}`;
        checked += 1;

        try {
            // eslint-disable-next-line import/no-dynamic-require, global-require
            const mod = require(id);
            const count = Object.keys(mod).length;

            if (count === 0) {
                throw new Error('no exports');
            }

            console.log(`ok   ${id} (${count} exports)`);
        } catch (e) {
            failures += 1;
            console.error(`FAIL ${id}: ${e.code || ''} ${e.message.split('\n')[0]}`);
        }
    }
}

console.log(`${checked - failures}/${checked} entries loaded with require()`);

if (failures > 0) {
    process.exitCode = 1;
}
