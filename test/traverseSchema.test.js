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
/* eslint-env mocha */

import assert from 'assert';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import loader from '../lib/schemaProxy.js';
import s from '../lib/symbols.js';
import traverse from '../lib/traverseSchema.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const example = fs.readJSONSync(path.resolve(__dirname, './fixtures/example/traverse.schema.json'));

const { filename } = s;

describe('Testing Schema Traversal', () => {
  it('Schema Traversal generates a list', () => {
    const proxied = loader()('traverse.schema.json', example);
    const schemas = traverse([proxied]);

    assert.equal(schemas.length, 11);
    assert.equal(schemas[7][filename], 'traverse.schema.json');
  });

  it('Schema Traversal treats keyword-named properties as properties', () => {
    const names = ['default', 'type', 'enum', 'const', 'examples', 'items', 'properties', 'description', 'title', 'required'];
    // neither schema declares `type: object`
    const proxied = loader()('keywords.schema.json', {
      properties: Object.fromEntries(names.map((name) => [name, {
        properties: { [name]: { type: 'string' } },
      }])),
    });
    const pointers = traverse([proxied]).map((schema) => schema[s.pointer]);

    assert.deepStrictEqual(pointers, ['', ...names.flatMap((name) => [
      `/properties/${name}`,
      `/properties/${name}/properties/${name}`,
    ])]);
  });

  it('Schema Traversal skips keyword containers and instance data (#223)', () => {
    const schema = {
      $id: 'https://example.com/schemas/containers',
      title: 'Containers',
      definitions: { thing: { properties: { name: { type: 'string' } } } },
      $defs: { other: { type: 'string' } },
      properties: {
        a: { type: 'string' },
        properties: { type: 'string' },
        default: { type: 'object' },
      },
      patternProperties: { '^x-': { type: 'string' } },
      dependentSchemas: { a: { required: ['b'] } },
      dependencies: { a: ['b'] },
      dependentRequired: { a: ['b'] },
      default: { a: 'hello' },
      const: { a: 'hello' },
      enum: [{ a: 'hello' }],
      examples: [{ a: 'world' }],
    };
    const proxied = loader()('containers.schema.json', schema);
    const pointers = traverse([proxied]).map((sch) => sch[s.pointer]);

    assert.deepStrictEqual(pointers, [
      '',
      '/definitions/thing',
      '/definitions/thing/properties/name',
      '/$defs/other',
      '/properties/a',
      '/properties/properties',
      '/properties/default',
      '/patternProperties/^x-',
      '/dependentSchemas/a',
    ]);
  });

  it('Schema Traversal keeps keyword-named entries of other schema maps', () => {
    const names = ['required', 'examples', 'properties'];
    const proxied = loader()('maps.schema.json', {
      definitions: Object.fromEntries(names.map((name) => [name, { type: 'string' }])),
      $defs: Object.fromEntries(names.map((name) => [name, { type: 'string' }])),
      patternProperties: Object.fromEntries(names.map((name) => [name, { type: 'string' }])),
    });
    const pointers = traverse([proxied]).map((schema) => schema[s.pointer]);

    assert.deepStrictEqual(pointers, ['', ...['definitions', '$defs', 'patternProperties']
      .flatMap((map) => names.map((name) => `/${map}/${name}`))]);
  });

  it('Cyclic Schema Traversal generates a list', async () => {
    const one = await fs.readJson(path.resolve(__dirname, 'fixtures', 'cyclic', 'one.schema.json'));
    const two = await fs.readJson(path.resolve(__dirname, 'fixtures', 'cyclic', 'two.schema.json'));
    const three = await fs.readJson(path.resolve(__dirname, 'fixtures', 'cyclic', 'three.schema.json'));

    const myloader = loader();
    const proxiedone = myloader(path.resolve(__dirname, 'fixtures', 'cyclic', 'one.schema.json'), one);
    const proxiedtwo = myloader(path.resolve(__dirname, 'fixtures', 'cyclic', 'two.schema.json'), two);
    const proxiedthree = myloader(path.resolve(__dirname, 'fixtures', 'cyclic', 'three.schema.json'), three);

    const schemas = traverse([proxiedone, proxiedtwo, proxiedthree]);

    assert.equal(schemas[0].$id, 'http://example.com/schemas/one');
    assert.equal(schemas[3].$id, 'http://example.com/schemas/three');
    assert.equal(schemas[6].$id, 'http://example.com/schemas/two');
  });
});
