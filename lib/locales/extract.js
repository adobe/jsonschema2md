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
// eslint-disable-next-line import/no-extraneous-dependencies
import { parse } from 'acorn';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const LIB_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// es2015-i18n-tag strips a leading format specifier like `:n` or `:c(USD)` from each literal
const TYPE_INFO = /^:([a-z])(\(([^)]+)\))?/;

function walk(node, visit) {
  if (Array.isArray(node)) {
    node.forEach((child) => walk(child, visit));
  } else if (node && typeof node.type === 'string') {
    visit(node);
    Object.values(node)
      .filter((value) => value && typeof value === 'object')
      .forEach((value) => walk(value, visit));
  }
}

/**
 * Returns the translation keys of all i18n`…` tagged templates in a JavaScript module,
 * in the format es2015-i18n-tag uses to look them up: the literal parts of the template
 * with each `${expression}` replaced by `${0}`, `${1}`, …
 * @param {string} source - source code of an ES module
 * @returns {string[]} the translation keys, in order of appearance
 */
export function extractKeys(source) {
  const keys = [];
  walk(parse(source, { ecmaVersion: 'latest', sourceType: 'module' }), (node) => {
    if (node.type === 'TaggedTemplateExpression'
      && node.tag.type === 'Identifier'
      && node.tag.name === 'i18n') {
      const key = node.quasi.quasis
        .map((quasi) => quasi.value.cooked.replace(TYPE_INFO, ''))
        .reduce((memo, literal, i) => `${memo}\${${i - 1}}${literal}`);
      keys.push(key.replace(/\r\n/g, '\n'));
    }
  });
  return keys;
}

/**
 * Returns the translation keys used in all JavaScript files in a directory and its
 * subdirectories.
 * @param {string} [dir] - the directory to scan, defaults to `lib`
 * @returns {Promise<string[]>} the sorted, de-duplicated translation keys
 */
export async function extractTranslationKeys(dir = LIB_DIR) {
  const files = (await fs.readdir(dir, { recursive: true }))
    .filter((file) => file.endsWith('.js'));
  const keys = await Promise.all(files.map(async (file) => {
    const source = await fs.readFile(path.resolve(dir, file), 'utf-8');
    try {
      return extractKeys(source);
    } catch (e) {
      throw new Error(`${file}: ${e.message}`);
    }
  }));
  return [...new Set(keys.flat())].sort();
}
