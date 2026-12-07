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
/* eslint-env mocha */
import assert from 'assert';
import path from 'path';
import { resolvers, sourceof } from '../lib/schemaResolver.js';

describe('Testing the resolve option', () => {
  const source = (resolve, uri) => sourceof(resolvers(resolve), uri)?.location;

  it('replaces the longest matching prefix by its path', () => {
    const resolve = [
      'https://example.com/=all',
      'https://example.com/schemas/=schemas',
      'https://example.com/schemas/one.json=one.schema.yaml',
    ];
    assert.strictEqual(source(resolve, 'https://example.com/schemas/a/b.json'), path.resolve('schemas', 'a', 'b.json'));
    assert.strictEqual(source(resolve, 'https://example.com/schemas/one.json'), path.resolve('one.schema.yaml'));
    assert.strictEqual(source(resolve, 'https://example.com/other.json'), path.resolve('all', 'other.json'));
    assert.strictEqual(source(resolve, 'https://example.org/schemas/a.json'), undefined);
  });

  it('joins prefixes and paths with or without a slash', () => {
    const uri = 'https://example.com/schemas/a.json';
    const expected = path.resolve('dir', 'a.json');
    assert.strictEqual(source(['https://example.com/schemas=dir'], uri), expected);
    assert.strictEqual(source(['https://example.com/schemas=dir/'], uri), expected);
    assert.strictEqual(source(['https://example.com/schemas/=dir/'], uri), expected);
    // an origin without path ends in a slash, like the URIs of references
    assert.strictEqual(source({ 'https://example.com': 'dir' }, 'https://example.com/a.json'), path.resolve('dir', 'a.json'));
  });

  it('decodes the rest of the URI to a path', () => {
    const resolve = { 'https://example.com/': 'dir' };
    assert.strictEqual(source(resolve, 'https://example.com/a%20b.json'), path.resolve('dir', 'a b.json'));
    assert.strictEqual(source(resolve, 'https://example.com/a%zz.json'), path.resolve('dir', 'a%zz.json'));
  });

  it('uses the last path given for a prefix', () => {
    assert.deepStrictEqual(resolvers(['https://example.com/=one', 'https://example.com/=two']), [
      { prefix: 'https://example.com/', target: `${path.resolve('two')}${path.sep}`, remote: false },
    ]);
  });

  it('fetches from the URI itself without target, or from the URL of the target', () => {
    assert.deepStrictEqual(resolvers([
      'https://json-schema.org/',
      'https://example.org/schemas/=',
      'http://json-schema.org/=https://json-schema.org',
      'https://example.com/schemas/=https://mirror.example.com/s',
      'https://example.com/schemas/one.json=https://mirror.example.com/1.json',
    ]), [
      { prefix: 'https://example.com/schemas/one.json', target: 'https://mirror.example.com/1.json', remote: true },
      { prefix: 'https://example.org/schemas/', target: 'https://example.org/schemas/', remote: true },
      { prefix: 'https://example.com/schemas/', target: 'https://mirror.example.com/s/', remote: true },
      { prefix: 'https://json-schema.org/', target: 'https://json-schema.org/', remote: true },
      { prefix: 'http://json-schema.org/', target: 'https://json-schema.org/', remote: true },
    ]);
  });

  it('replaces the prefix of a URI by the URL of the target, without decoding it', () => {
    const resolve = {
      'https://example.com/schemas': 'https://mirror.example.com/s/',
      'https://example.com/schemas/one.json': 'https://mirror.example.com/1.json',
      'https://json-schema.org/': '',
    };
    assert.deepStrictEqual(sourceof(resolvers(resolve), 'https://example.com/schemas/a%20b.json'), {
      location: 'https://mirror.example.com/s/a%20b.json', remote: true,
    });
    assert.strictEqual(source(resolve, 'https://example.com/schemas/one.json'), 'https://mirror.example.com/1.json');
    assert.strictEqual(source(resolve, 'https://json-schema.org/draft/2019-09/meta/core'), 'https://json-schema.org/draft/2019-09/meta/core');
  });

  it('accepts Windows paths with drive letters', () => {
    const [{ target }] = resolvers(['https://example.com/schemas/=C:\\schemas']);
    assert.ok(target.endsWith(`C:\\schemas${path.sep}`), target);
  });
});
