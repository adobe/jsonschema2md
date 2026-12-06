/*
 * Copyright 2026 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */
/* eslint-disable no-template-curly-in-string */
import assert from 'assert';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import i, { i18nConfig } from 'es2015-i18n-tag';
import { extractKeys, extractTranslationKeys } from '../lib/locales/extract.js';

const { default: i18n } = i;
const testDir = path.dirname(fileURLToPath(import.meta.url));
const localesDir = path.resolve(testDir, '../lib/locales');
const translations = (locale) => fs.readJsonSync(path.resolve(localesDir, `${locale}.json`)).translations;
const placeholders = (s) => (s.match(/\$\{\d+\}/g) || []).sort();
const missingIn = (translated, keys) => keys.filter((key) => !Object.hasOwn(translated, key));

describe('Testing translation key extraction', () => {
  it('extracts keys in the format es2015-i18n-tag looks up', () => {
    const keys = extractKeys(`
      const a = i18n\`Untitled \${type} in \${String(title ?? 'x')}\`;
      const b = other\`not \${translated}\`;
      try { i18n\`Has \${count}:n items, \${i18n\`nested\`}\`; } catch { /* ignore */ }
    `);
    assert.deepStrictEqual(keys, ['Untitled ${0} in ${1}', 'Has ${0} items, ${1}', 'nested']);

    // a dedicated config group leaves the global configuration untouched
    i18nConfig({ group: 'extract-test', translations: { [keys[1]]: '${0} Bestandteile, ${1}' } });
    const tag = i18n('extract-test', 'extract-test');
    assert.strictEqual(tag`Has ${3}:n items, ${'nested'}`, '3 Bestandteile, nested');
  });

  it('names the file that cannot be parsed', async () => {
    const dir = path.resolve(testDir, '../tmp/locales-test');
    await fs.outputFile(path.resolve(dir, 'broken.js'), 'const a = i18n`ok`;\nconst b = ;\n');
    try {
      await assert.rejects(extractTranslationKeys(dir), { message: /^broken\.js: Unexpected token/ });
    } finally {
      await fs.remove(dir);
    }
  });

  it('every key used in lib/ exists in en_US.json', async () => {
    const keys = await extractTranslationKeys();
    assert.ok(keys.length > 150, `found only ${keys.length} keys`);
    assert.deepStrictEqual(missingIn(translations('en_US'), keys), [], 'run `npm run update-locales`');
  });

  fs.readdirSync(localesDir)
    .filter((file) => file.endsWith('.json') && file !== 'en_US.json')
    .map((file) => path.basename(file, '.json'))
    .forEach((locale) => {
      it(`${locale}.json translates exactly the keys in en_US.json`, () => {
        const enUS = translations('en_US');
        const localized = translations(locale);
        assert.deepStrictEqual(missingIn(localized, Object.keys(enUS)), [], 'missing keys');
        assert.deepStrictEqual(missingIn(enUS, Object.keys(localized)), [], 'unknown keys');
        Object.entries(localized).forEach(([key, value]) => {
          assert.deepStrictEqual(placeholders(value), placeholders(key), key);
        });
      });
    });
});
