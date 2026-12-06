/*
 * Copyright 2019 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */
/* eslint-disable no-console */
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { extractTranslationKeys } from './extract.js';

// adds the translation keys used in lib/ that are missing from en_US.json
const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'en_US.json');
const name = path.relative(process.cwd(), file);
const locale = await fs.readJson(file);
const keys = await extractTranslationKeys();

const missing = keys.filter((key) => !Object.hasOwn(locale.translations, key));
if (missing.length) {
  missing.forEach((key) => {
    locale.translations[key] = key;
  });
  await fs.writeJson(file, locale, { spaces: 2 });
  console.log(`Added to ${name}:\n  ${missing.join('\n  ')}`);
}

const unused = Object.keys(locale.translations).filter((key) => !keys.includes(key));
if (unused.length) {
  console.log(`Not used in lib/, but kept in ${name}:\n  ${unused.join('\n  ')}`);
}
