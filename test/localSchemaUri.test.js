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
import assert from 'assert';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { jsonschema2md, main } from '../lib/index.js';

const tmp = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'tmp');
const prefix = 'https://example.com/schemas/';

describe('Local URI schema resolution', () => {
  let root;
  let schemas;

  beforeEach(() => {
    fs.ensureDirSync(tmp);
    root = fs.mkdtempSync(path.join(tmp, 'local-schema-uri-'));
    schemas = path.join(root, 'schemas');
    fs.ensureDirSync(schemas);
  });

  afterEach(() => {
    assert.strictEqual(path.dirname(path.resolve(root)), tmp);
    fs.removeSync(root);
  });

  const write = (name, schema) => fs.writeJsonSync(path.join(schemas, name), schema);
  const input = (properties) => ({
    $id: `${prefix}main.schema.json`, title: 'Main', type: 'object', properties,
  });
  const types = (page) => Object.fromEntries(page.split('\n')
    .filter((line) => /^\| \[\w+\]\(#\w+\)/.test(line))
    .map((row) => row.split('|').map((cell) => cell.trim()))
    .map(([, name, type]) => [name.replace(/^\[(\w+)\].*$/, '$1'), type]));

  const capture = async (action) => {
    const warnings = [];
    const { error } = console;
    // eslint-disable-next-line no-console
    console.error = (...args) => warnings.push(args.join(' '));
    try {
      return { result: await action(), warnings };
    } finally {
      // eslint-disable-next-line no-console
      console.error = error;
    }
  };

  const generate = async (properties, resolve = { [prefix]: schemas }) => {
    const { result, warnings } = await capture(() => jsonschema2md(input(properties), {
      resolve, includeReadme: true,
    }));
    const page = result.markdown.find(({ fileName }) => fileName === 'definition.md');
    assert.ok(page, 'the public API generates the input schema page');
    return { types: types(page.content), warnings };
  };

  const cli = async (properties) => {
    const source = path.join(root, 'main.schema.json');
    const output = path.join(root, 'docs');
    fs.writeJsonSync(source, input(properties));
    const { warnings } = await capture(() => main([
      '-d', source, '-o', output, '-x', '-', '--resolve', `${prefix}=${schemas}`,
    ]));
    const page = fs.readFileSync(path.join(output, 'main.md'), 'utf8');
    return { types: types(page), warnings };
  };

  [['#', '%23'], ['+', '%2B']].forEach(([character, encoded]) => {
    const name = `a${character}b.schema.json`;
    const uri = `a${encoded}b.schema.json`;
    const escaped = `a%25${encoded.substring(1)}b.schema.json`;

    it(`loads a local ${character} filename through the public API`, async () => {
      write(name, { title: 'Selected', type: 'integer' });
      assert.deepStrictEqual(await generate({ selected: { $ref: uri } }), {
        types: { selected: '`integer`' }, warnings: [],
      });
    });

    it(`distinguishes ${character} from its literal encoded spelling in the public API`, async () => {
      write(name, { title: 'Selected', type: 'integer' });
      write(uri, { title: 'Escaped', type: 'string' });
      assert.deepStrictEqual(await generate({
        selected: { $ref: uri }, escaped: { $ref: escaped },
      }), { types: { selected: '`integer`', escaped: '`string`' }, warnings: [] });
    });

    it(`documents ${character} and its literal encoded spelling through the CLI`, async () => {
      write(name, { title: 'Selected', type: 'integer' });
      write(uri, { title: 'Escaped', type: 'string' });
      assert.deepStrictEqual(await cli({
        selected: { $ref: uri }, escaped: { $ref: escaped },
      }), { types: { selected: '`integer`', escaped: '`string`' }, warnings: [] });
    });
  });

  [generate, cli].forEach((run, index) => {
    it(`keeps an encoded filename hash separate from the fragment (${index ? 'CLI' : 'API'})`, async () => {
      write('a#b.schema.json', { title: 'Selected', definitions: { item: { type: 'integer' } } });
      write('a%23b.schema.json', { title: 'Escaped', definitions: { item: { type: 'string' } } });
      assert.deepStrictEqual(await run({
        selected: { $ref: 'a%23b.schema.json#/definitions/item' },
        escaped: { $ref: 'a%2523b.schema.json#/definitions/item' },
      }), { types: { selected: '`integer`', escaped: '`string`' }, warnings: [] });
    });
  });

  it('leaves a direct file mapping unchanged', async () => {
    write('a#b.schema.json', { title: 'Selected', type: 'integer' });
    assert.deepStrictEqual(await generate({ selected: { $ref: 'external.schema.json' } }, {
      [`${prefix}external.schema.json`]: path.join(schemas, 'a#b.schema.json'),
    }), { types: { selected: '`integer`' }, warnings: [] });
  });

  it('retains the literal filename when a URI suffix contains an invalid escape', async () => {
    write('a%zz.schema.json', { title: 'Selected', type: 'integer' });
    assert.deepStrictEqual(await generate({ selected: { $ref: 'a%zz.schema.json' } }), {
      types: { selected: '`integer`' }, warnings: [],
    });
  });
});
