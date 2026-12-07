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
import s from '../lib/symbols.js';
import loader from '../lib/schemaProxy.js';
import { gentitle, schemaref } from '../lib/formattingTools.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const example = fs.readJSONSync(path.resolve(__dirname, './fixtures/example/proxy.schema.json'));

const {
  pointer, filename, id, titles, resolve, slug, meta,
} = s;

const referencing = {
  $schema: 'http://json-schema.org/draft-06/schema#',
  $id: 'https://example.com/schemas/referencing',
  title: 'Referencing',
  properties: {
    $ref: 'https://example.com/schemas/example-proxy#/properties',
    zap: {
      type: 'boolean',
    },
  },
};

describe('Testing Schema Proxy', () => {
  it('Schema Proxy creates a JSON schema', () => {
    const proxied = loader()('proxy.schema.json`', example);

    assert.equal(proxied.title, 'Example Proxy');
    assert.equal(proxied.properties.foo.type, 'string');
  });

  it('Schema Proxy loads multiple JSON schemas', () => {
    const myloader = loader();
    const proxied1 = myloader('proxy.schema.json', example);
    const proxied2 = myloader('referencing.schema.json', referencing);

    assert.equal(proxied1.title, 'Example Proxy');
    assert.equal(proxied2.$id, 'https://example.com/schemas/referencing');
  });

  it('Schema Proxy creates a JSON schema with Pointers', () => {
    const proxied = loader()('proxy.schema.json', example);

    assert.equal(proxied[pointer], '');
    assert.equal(proxied.properties[pointer], '/properties');
    assert.equal(proxied.properties.foo[pointer], '/properties/foo');
    assert.equal(proxied['meta:license'][pointer], '/meta:license');
    assert.equal(proxied.properties.baz.anyOf[0][pointer], '/properties/baz/anyOf/0');
  });

  it('Schema Proxy creates a JSON schema with ID References', () => {
    const proxied = loader()('proxy.schema.json', example);

    assert.equal(proxied[id], 'https://example.com/schemas/example-proxy');
    assert.equal(proxied.properties[pointer], '/properties');

    assert.equal(proxied.properties[id], 'https://example.com/schemas/example-proxy');
    assert.equal(proxied.properties[pointer], '/properties');

    assert.equal(proxied.properties.foo[id], 'https://example.com/schemas/example-proxy');
    assert.equal(proxied['meta:license'][id], 'https://example.com/schemas/example-proxy');
    assert.equal(proxied.properties.baz.anyOf[0][id], 'https://example.com/schemas/example-proxy');
  });

  it('Schema Proxy creates a JSON schema with Filename References', () => {
    const proxied = loader()('proxy.schema.json', example);

    assert.equal(proxied[filename], 'proxy.schema.json');
    assert.equal(proxied.properties[filename], 'proxy.schema.json');
    assert.equal(proxied.properties.foo[filename], 'proxy.schema.json');
    assert.equal(proxied['meta:license'][filename], 'proxy.schema.json');
    assert.equal(proxied.properties.baz.anyOf[0][filename], 'proxy.schema.json');
  });

  it('Schema Proxy creates a JSON schema with title References', () => {
    const proxied = loader()('proxy.schema.json', example);

    assert.deepStrictEqual(proxied[titles], ['Example Proxy']);
    assert.deepStrictEqual(proxied.properties.zip[titles], ['Example Proxy', undefined, 'An object']);
  });

  describe('titles of untitled schemas', () => {
    const load = () => loader()('names.schema.json', {
      $id: 'https://example.com/schemas/names',
      title: 'Names',
      properties: {
        plain: { type: 'string' },
        empty: { type: 'string', title: '' },
        titled: { type: 'string', title: 'Explicit' },
        properties: { type: 'array', items: { type: 'string' } },
        definitions: { type: 'object', properties: { nested: { type: 'string' } } },
        reftitled: { $ref: '#/definitions/titled' },
        refuntitled: { $ref: '#/definitions/untitled' },
      },
      patternProperties: { '^x-': { type: 'string' } },
      dependentSchemas: { plain: { required: ['titled'] } },
      definitions: {
        titled: { type: 'object', title: 'Titled Definition' },
        untitled: { type: 'object' },
      },
      $defs: { other: { type: 'object' } },
      allOf: [{ $ref: '#/$defs/other' }],
    });
    const title = (schema) => gentitle(schema[titles], schema.type);

    it('uses the names of untitled properties and definitions', () => {
      const proxied = load();
      assert.equal(title(proxied.properties.plain), 'plain');
      assert.equal(title(proxied.properties.empty), 'empty');
      assert.equal(title(proxied.definitions.untitled), 'untitled');
      assert.equal(title(proxied.$defs.other), 'other');
    });

    it('prefers explicit titles', () => {
      const proxied = load();
      assert.equal(title(proxied), 'Names');
      assert.equal(title(proxied.properties.titled), 'Explicit');
      assert.equal(title(proxied.definitions.titled), 'Titled Definition');
    });

    it('titles references like the schemas they reference', () => {
      const proxied = load();
      assert.equal(title(proxied.properties.reftitled), 'Titled Definition');
      assert.equal(title(proxied.properties.refuntitled), 'untitled');
      assert.equal(title(proxied.allOf[0]), 'other');
    });

    it('does not mistake properties named like keywords for keywords', () => {
      const proxied = load();
      assert.equal(title(proxied.properties.properties), 'properties');
      assert.equal(title(proxied.properties.properties.items), 'Untitled string in Names');
      assert.equal(title(proxied.properties.definitions), 'definitions');
      assert.equal(title(proxied.properties.definitions.properties.nested), 'nested');
    });

    it('does not name schemas that are not properties or definitions', () => {
      const proxied = load();
      assert.equal(title(proxied.patternProperties['^x-']), 'Untitled string in Names');
      assert.equal(title(proxied.dependentSchemas.plain), 'Untitled undefined type in Names');
    });

    it('does not change the slugs of untitled schemas', () => {
      const proxied = load();
      assert.equal(proxied.properties.plain[slug], 'names-properties-plain');
      assert.equal(proxied.properties.properties[slug], 'names-properties-properties');
      assert.equal(proxied.properties.properties.items[slug], 'names-properties-properties-items');
      assert.equal(proxied.definitions.untitled[slug], 'names-definitions-untitled');
      assert.equal(proxied.$defs.other[slug], 'names-defs-other');
      assert.equal(proxied.properties.plain.title, undefined);
    });
  });

  it('Schema proxy resolves JSON Pointers', () => {
    const myloader = loader();
    const proxied1 = myloader('proxy.schema.json', example);

    assert.deepStrictEqual(proxied1.properties, proxied1[resolve]('/properties'));
    assert.deepStrictEqual(proxied1.properties.foo, proxied1[resolve]('/properties/foo'));
    assert.deepStrictEqual(proxied1.properties.foo, proxied1.properties[resolve]('/foo'));
  });

  it('Schema proxy resolves Reference Pointers', () => {
    const myloader = loader();
    myloader('proxy.schema.json', example);
    const proxied2 = myloader('referencing.schema.json', referencing);

    assert.deepStrictEqual(new Set(Object.keys(proxied2.properties)), new Set([
      '$ref', 'zap', // the two properties from the original declaration
      'foo', 'bar', 'zip', 'zup', 'baz', // plus all the referenced properties
    ]));
  });

  it('Schema proxy resolves local Reference Pointers in schemas without $id', () => {
    const myloader = loader();
    const withoutId = (type) => ({
      definitions: { value: { type } },
      properties: { list: { items: { anyOf: [{ $ref: '#/definitions/value' }] } } },
    });
    const first = myloader('/schemas/first.schema.json', withoutId('string'));
    const second = myloader('/schemas/second.schema.json', withoutId('number'));

    assert.equal(first.properties.list.items.anyOf[0].type, 'string');
    assert.equal(second.properties.list.items.anyOf[0].type, 'number');
  });

  it('Schema proxy generates unique names', () => {
    const myloader = loader();
    const proxied1 = myloader('proxy.schema.json', example);
    const proxied2 = myloader('referencing.schema.json', referencing);
    const proxied3 = myloader('anotherreference.schema.json', {
      title: 'Referencing',
    });

    assert.equal(proxied1[slug], 'proxy');

    assert.equal(proxied1.properties.zip[slug], 'proxy-properties-an-object');
    assert.equal(proxied1.properties.zup[slug], 'proxy-properties-an-object-1'); // avoid duplicates

    assert.equal(proxied2[slug], 'referencing');
    assert.equal(proxied2[slug], 'referencing'); // make sure the slug stays stable
    assert.equal(proxied3[slug], 'anotherreference');
  });

  it('Schema proxy resolves $refs against the referenced schema, not an earlier $ref site', () => {
    const myloader = loader();
    myloader('b.schema.json', { $id: 'https://example.com/b', type: 'array', items: { $ref: 'https://example.com/c' } });
    myloader('c.schema.json', { $id: 'https://example.com/c', type: 'string' });
    const proxied = myloader('a.schema.json', {
      $id: 'https://example.com/a',
      properties: { x: { type: 'array', items: { $ref: 'https://example.com/b' } } },
    });

    const nested = proxied.properties.x.items.items;
    assert.equal(nested.type, 'string');
    // each access used to wrap the schema in yet another proxy
    assert.strictEqual(proxied.properties.x.items.items, nested);
  });

  it('Schema proxy resolves $refs to embedded schemas with their own $id', () => {
    const proxied = loader()('embedded.schema.json', {
      $id: 'https://example.com/embedded',
      definitions: { inner: { $id: 'https://example.com/inner', type: 'string' } },
      properties: { x: { $ref: 'https://example.com/inner' } },
    });

    assert.equal(proxied.definitions.inner.type, 'string');
    assert.equal(proxied.properties.x.type, 'string');
  });

  it('Schema proxy loads actual schemas with meta information', () => {
    const myloader = loader();

    const examplefile = path.resolve(__dirname, '..', 'examples', 'schemas', 'definitions.schema.json');
    // eslint-disable-next-line import/no-dynamic-require, global-require
    const exampleschema = myloader(examplefile, fs.readJSONSync(examplefile));

    assert.equal(exampleschema[meta].shortdescription, 'This is an example of using a definitions object within a schema');
  });

  it('Schema proxy loads description and example files from a path with dots in a directory name', () => {
    const schemafile = path.resolve(__dirname, 'fixtures', 'dot.in.path', 'sidecar.schema.json');
    const proxied = loader()(schemafile, fs.readJSONSync(schemafile));

    assert.equal(proxied[meta].description, 'Long description from `sidecar.description.md`.\n');
    assert.deepStrictEqual(proxied.examples, [{ from: 'sidecar.example.1.json' }]);
  });

  it('Schema proxy does not read a schema file without extension as its description', () => {
    const schemafile = path.resolve(__dirname, 'fixtures', 'no-extension', 'core');
    const proxied = loader()(schemafile, fs.readJSONSync(schemafile));

    assert.equal(proxied[meta].description, 'Described in the schema. More text.');
    assert.equal(proxied[meta].shortdescription, 'Described in the schema');
  });

  it('Schema proxy loads complex schemas with meta information', () => {
    const myloader = loader();

    const files = [
      'abstract.schema.json',
      'simple.schema.json',
      'complex.schema.json',
      'custom.schema.json',
      'examples.schema.json',
      'extending.schema.json',
    ];

    const schemas = files.map((file) => {
      const fname = path.resolve(__dirname, '..', 'examples', 'schemas', file);
      // eslint-disable-next-line import/no-dynamic-require, global-require
      return myloader(fname, fs.readJSONSync(fname));
    });

    assert.equal(schemas[0][slug], 'abstract');

    assert.deepEqual(schemas[2].title, 'Complex References');
    assert.equal(schemas[2].properties.refnamed.title, 'Simple');
    assert.equal(schemas[2].properties.refrefed.title, 'Simple');
    assert.equal(schemas[2].properties.reflocalfile.title, 'Simple');
    assert.equal(schemas[2].properties.reflocalfiledef.properties.third.properties.baz.title, 'BAAAZ!');

    assert.equal(schemas[3].allOf[2].properties.bar.type, 'string');

    assert.equal(schemas[4].examples.length, 2);
  });

  it('Schema proxy loads complex schemas with meta information', () => {
    const myloader = loader();

    const files = [
      'deadref.schema.json',
    ];

    const schemas = files.map((file) => {
      const fname = path.resolve(__dirname, 'fixtures', 'deadref', file);
      // eslint-disable-next-line import/no-dynamic-require, global-require
      return myloader(fname, fs.readJSONSync(fname));
    });

    assert.equal(schemas[0][slug], 'deadref');
    assert.deepEqual(schemas[0].properties.foo, { $ref: 'http://unknown-ref' });
  });

  describe('references into another schema with local references', () => {
    const load = () => {
      const myloader = loader();
      myloader('a.schema.json', {
        $id: 'https://example.com/schemas/a',
        definitions: {
          list: { type: 'array', items: { $ref: '#/definitions/item' } },
          alias: { $ref: '#/definitions/item' },
          item: { title: 'A Item', type: 'string' },
        },
      });
      return myloader('b.schema.json', {
        $id: 'https://example.com/schemas/b',
        properties: {
          list: { $ref: 'https://example.com/schemas/a#/definitions/list' },
          alias: { $ref: 'https://example.com/schemas/a#/definitions/alias' },
        },
        definitions: {
          item: { title: 'B Item', type: 'integer' },
        },
      });
    };

    it('resolves local references in the referenced subschema against its own schema', () => {
      const { items } = load().properties.list;

      assert.equal(items.title, 'A Item');
      assert.equal(items.type, 'string');
    });

    it('keeps resolving a referenced subschema that is itself a reference against its own schema', () => {
      const proxied = load();

      assert.equal(proxied.properties.alias.title, 'A Item');
      // resolving again must not use the local reference copied from the referenced subschema
      assert.equal(proxied.properties.alias.title, 'A Item');
      assert.equal(proxied.properties.alias.$ref, 'https://example.com/schemas/a#/definitions/alias');
    });
  });

  it('Schema proxy warns about references to non-existent paths in known schemas', () => {
    const warnings = [];
    const { error } = console;
    // eslint-disable-next-line no-console
    console.error = (...args) => warnings.push(args.join(' '));
    try {
      const myloader = loader();
      myloader(path.resolve(__dirname, 'other.schema.json'), {
        $id: 'https://example.com/schemas/other',
        definitions: { exists: { type: 'string' } },
      });
      const proxied = myloader(path.resolve(__dirname, 'complex.schema.json'), {
        $id: 'https://example.com/schemas/complex',
        properties: {
          refnamed: { type: 'string' },
          refrefed: { $ref: '#/properties/refnamed' },
          refbroken: { $ref: '#/properties/refnamed2' },
          relbroken: { $ref: 'other.schema.json#/definitions/nope' },
          absbroken: { $ref: 'https://example.com/schemas/other#/definitions/nope' },
        },
      });

      assert.equal(proxied.properties.refrefed.type, 'string');
      assert.deepEqual(proxied.properties.refbroken, { $ref: '#/properties/refnamed2' });
      assert.deepEqual(proxied.properties.relbroken, { $ref: 'other.schema.json#/definitions/nope' });
      assert.deepEqual(proxied.properties.absbroken, { $ref: 'https://example.com/schemas/other#/definitions/nope' });
    } finally {
      // eslint-disable-next-line no-console
      console.error = error;
    }

    assert.deepEqual(warnings, [
      'cannot resolve https://example.com/schemas/complex#/properties/refnamed2',
      'cannot resolve other.schema.json#/definitions/nope',
      'cannot resolve https://example.com/schemas/other#/definitions/nope',
    ]);
  });

  it('Schema proxy handles a property named $id', () => {
    const proxied = loader()('id.schema.json', {
      $id: 'https://example.com/schemas/id',
      properties: {
        $id: { type: 'string' },
      },
    });

    assert.equal(proxied.properties.$id.type, 'string');
    assert.equal(proxied.properties[id], 'https://example.com/schemas/id');
  });

  it('Schema proxy handles a property named $ref', () => {
    const proxied = loader()('ref.schema.json', {
      $id: 'https://example.com/schemas/ref',
      properties: {
        $ref: { type: 'string' },
      },
    });

    assert.equal(proxied.properties.$ref.type, 'string');
    assert.equal(proxied.properties.$ref[pointer], '/properties/$ref');
  });

  it('Schema proxy handles a $ref to a boolean schema', () => {
    const proxied = loader()('boolean.schema.json', {
      $id: 'https://example.com/schemas/boolean',
      properties: {
        anything: { $ref: '#/definitions/anything' },
      },
      definitions: {
        anything: true,
      },
    });

    assert.deepEqual(proxied.properties.anything, { $ref: '#/definitions/anything' });
  });

  it('Schema proxy resolves $anchor and $dynamicAnchor references', () => {
    const proxied = loader()('anchors.schema.json', {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      $id: 'https://example.com/schemas/anchors',
      $defs: {
        name: { $anchor: 'name', type: 'string' },
        node: { $dynamicAnchor: 'node', type: 'object' },
      },
      properties: {
        plain: { $ref: '#name' },
        absolute: { $ref: 'https://example.com/schemas/anchors#name' },
        dynamic: { $dynamicRef: '#node' },
      },
    });

    assert.equal(proxied.properties.plain.type, 'string');
    assert.equal(proxied.properties.absolute.type, 'string');
    assert.equal(proxied.properties.dynamic.type, 'object');
    assert.equal(proxied.properties.dynamic.$dynamicRef, '#node');
  });

  it('Schema proxy resolves $recursiveRef to the root of its schema resource', () => {
    const proxied = loader()('tree.schema.json', {
      $schema: 'https://json-schema.org/draft/2019-09/schema',
      $id: 'https://example.com/schemas/tree',
      $recursiveAnchor: true,
      type: 'object',
      properties: { children: { type: 'array', items: { $recursiveRef: '#' } } },
    });

    assert.equal(proxied.properties.children.items.type, 'object');
    assert.equal(proxied.properties.children.items.properties.children.type, 'array');
  });

  it('Schema proxy unescapes JSON Pointers in references', () => {
    const proxied = loader()('escapes.schema.json', {
      $id: 'https://example.com/schemas/escapes',
      $defs: {
        'a/b': { type: 'string' },
        'c~d': { type: 'integer' },
        'e f': { type: 'boolean' },
      },
      properties: {
        slash: { $ref: '#/$defs/a~1b' },
        tilde: { $ref: '#/$defs/c~0d' },
        space: { $ref: '#/$defs/e%20f' },
      },
    });

    assert.equal(proxied.properties.slash.type, 'string');
    assert.equal(proxied.properties.tilde.type, 'integer');
    assert.equal(proxied.properties.space.type, 'boolean');
  });

  it('Schema proxy resolves references against the base URI of embedded relative $ids', () => {
    const proxied = loader()('base.schema.json', {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      $id: 'https://example.com/schemas/base',
      $defs: {
        child: {
          $id: 'nested/child',
          type: 'object',
          properties: { sibling: { $ref: 'sibling' } },
        },
        sibling: { $id: 'nested/sibling', type: 'string' },
      },
      properties: {
        absolute: { $ref: 'https://example.com/schemas/nested/child' },
        relative: { $ref: 'nested/child' },
      },
    });

    assert.equal(proxied.properties.absolute.type, 'object');
    assert.equal(proxied.properties.relative.type, 'object');
    assert.equal(proxied.$defs.child.properties.sibling.type, 'string');
  });

  it('Schema proxy shows relative $ids resolved against the base URI', () => {
    const load = loader();
    const proxied = load('base.schema.json', {
      $id: 'https://example.com/schemas/base',
      definitions: {
        child: { $id: 'nested/child', type: 'object', properties: { name: { type: 'string' } } },
      },
      properties: { child: { $ref: 'nested/child' } },
    });
    const local = load('local.schema.json', { $id: 'local', type: 'object' });

    const childid = 'https://example.com/schemas/nested/child';
    assert.equal(proxied.definitions.child[id], childid);
    assert.equal(proxied.properties.child[id], childid);
    assert.equal(schemaref(proxied.definitions.child), childid);
    assert.equal(schemaref(proxied.definitions.child.properties.name), `${childid}#/properties/name`);
    assert.equal(schemaref(proxied.properties.child), childid);
    // resolved against where the schema was loaded from only, so shown as declared
    assert.equal(local[id], 'local');
    assert.equal(schemaref(load('anonymous.schema.json', { type: 'object' })), 'anonymous.schema.json');
  });

  it('Schema proxy escapes `/` and `~` in JSON Pointers', () => {
    const proxied = loader()('escaped.schema.json', {
      properties: { 'a/b': { type: 'string' }, 'c~d': { type: 'integer' } },
    });

    const slash = proxied.properties['a/b'];
    assert.equal(slash[pointer], '/properties/a~1b');
    assert.equal(proxied.properties['c~d'][pointer], '/properties/c~0d');
    assert.equal(proxied[resolve](slash[pointer]), slash);
    assert.equal(slash[slug], 'escaped-properties-ab');
    assert.equal(schemaref(slash), 'escaped.schema.json#/properties/a~1b');
  });

  it('Schema proxy uses draft-04 `id` as schema ID and anchor', () => {
    const proxied = loader()('legacy.schema.json', {
      $schema: 'http://json-schema.org/draft-04/schema#',
      id: 'https://example.com/schemas/legacy',
      definitions: { thing: { id: '#thing', type: 'string' } },
      properties: {
        anchored: { $ref: '#thing' },
        pointed: { $ref: 'https://example.com/schemas/legacy#/definitions/thing' },
      },
    });

    assert.equal(proxied[id], 'https://example.com/schemas/legacy');
    assert.equal(proxied.properties.anchored[id], 'https://example.com/schemas/legacy');
    assert.equal(proxied.properties.anchored.type, 'string');
    assert.equal(proxied.properties.pointed.type, 'string');
  });

  it('Schema proxy ignores `id` in drafts that use `$id`', () => {
    const proxied = loader()('modern.schema.json', {
      $schema: 'http://json-schema.org/draft-07/schema#',
      id: 'https://example.com/schemas/ignored',
      properties: { x: { type: 'string' } },
    });

    assert.equal(proxied[id], undefined);
  });

  it('Schema proxy tolerates malformed references', () => {
    const warnings = [];
    const { error } = console;
    // eslint-disable-next-line no-console
    console.error = (...args) => warnings.push(args.join(' '));
    try {
      const proxied = loader()('lenient.schema.json', {
        definitions: { thing: { type: 'string' }, '100%': { type: 'integer' } },
        properties: {
          noslash: { $ref: '#definitions/thing' },
          percent: { $ref: '#/definitions/100%' },
          invalid: { $ref: 'http://[invalid' },
        },
      });

      assert.equal(proxied.properties.noslash.type, 'string');
      assert.equal(proxied.properties.percent.type, 'integer');
      assert.deepEqual(proxied.properties.invalid, { $ref: 'http://[invalid' });
    } finally {
      // eslint-disable-next-line no-console
      console.error = error;
    }

    assert.deepEqual(warnings, ['cannot resolve http://[invalid']);
  });

  it('Schema proxy resolves relative references between schemas loaded without a path', () => {
    const myloader = loader();
    const proxied = myloader('a.schema.json', { properties: { x: { $ref: 'b.schema.json#/$defs/b' } } });
    myloader('b.schema.json', { $defs: { b: { type: 'string' } } });

    assert.equal(proxied.properties.x.type, 'string');
  });

  it('Schema proxy keeps keywords next to $ref in 2019-09 and later', () => {
    const referenced = { $defs: { a: { type: 'string', description: 'referenced' } } };
    const local = { $ref: '#/$defs/a', description: 'local' };
    const modern = loader()('modern.schema.json', {
      $schema: 'https://json-schema.org/draft/2020-12/schema', ...referenced, properties: { x: local },
    });
    const legacy = loader()('legacy.schema.json', {
      $schema: 'http://json-schema.org/draft-07/schema#', ...structuredClone(referenced), properties: { x: { ...local } },
    });

    assert.equal(modern.properties.x.description, 'local');
    assert.equal(modern.properties.x.type, 'string');
    assert.equal(legacy.properties.x.description, 'referenced');
  });

  it('Schema proxy reads schemas that declare no published draft as 2020-12', () => {
    const schema = ($schema) => ({
      $schema,
      $defs: { a: { type: 'string', description: 'referenced' } },
      properties: { x: { $ref: '#/$defs/a', description: 'local' } },
    });
    const description = ($schema) => loader()('s.schema.json', schema($schema)).properties.x.description;

    assert.equal(description(undefined), 'local');
    assert.equal(description('https://spec.openapis.org/oas/3.1/dialect/base'), 'local');
    assert.equal(description('http://json-schema.org/schema#'), 'local');
    assert.equal(description('http://json-schema.org/draft-07/schema#'), 'referenced');

    // an embedded resource with its own `$schema` does not take the dialect of the one around it
    const embedded = loader()('embedded.schema.json', {
      ...schema('http://json-schema.org/draft-07/schema#'),
      definitions: {
        resource: { $id: 'https://example.com/resource', ...schema('https://spec.openapis.org/oas/3.1/dialect/base') },
      },
    });
    assert.equal(embedded.properties.x.description, 'referenced');
    assert.equal(embedded.definitions.resource.properties.x.description, 'local');
  });

  it('Schema proxy treats keywords with subschemas next to $ref like allOf in 2019-09 and later', () => {
    const myloader = loader();
    const a = myloader('a.schema.json', {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      properties: {
        ext: { $ref: 'b.schema.json', description: 'local', properties: { extra: { type: 'number' } } },
        both: { $ref: 'b.schema.json', allOf: [{ required: ['orig'] }], $defs: { d: { type: 'string' } } },
      },
    });
    const legacy = myloader('legacy.schema.json', {
      $schema: 'http://json-schema.org/draft-07/schema#',
      properties: { ext: { $ref: 'b.schema.json', properties: { extra: { type: 'number' } } } },
    });
    const b = myloader('b.schema.json', { properties: { orig: { type: 'string' } } });

    const { ext, both } = a.properties;
    assert.equal(ext.$ref, undefined);
    assert.equal(ext.description, 'local');
    assert.deepEqual(Object.keys(ext.properties), ['extra']);
    assert.equal(ext.properties.extra[slug], 'a-properties-ext-properties-extra');
    assert.equal(ext.allOf.length, 1);
    assert.equal(ext.allOf[0][slug], 'b');
    assert.deepEqual(Object.keys(ext.allOf[0].properties), ['orig']);
    assert.equal(both.allOf[1][slug], 'b');
    assert.equal(b.properties.orig[slug], 'b-properties-orig');
    assert.deepEqual(both.allOf.map((schema) => schema.required), [['orig'], undefined]);
    assert.equal(both.$defs.d.type, 'string');

    assert.equal(legacy.properties.ext.$ref, 'b.schema.json');
    assert.deepEqual(Object.keys(legacy.properties.ext.properties), ['orig']);
  });

  it('Schema proxy keeps the locations of allOf next to $ref in 2019-09 and later', () => {
    const { error } = console;
    const warnings = [];
    console.error = (...args) => warnings.push(args.join(' '));
    try {
      const proxied = loader()('anchored.schema.json', {
        $schema: 'https://json-schema.org/draft/2020-12/schema',
        $defs: { base: { type: 'number' } },
        properties: {
          x: { $ref: '#/$defs/base', allOf: [{ $anchor: 'extra', type: 'integer' }] },
          y: { $ref: '#extra' },
          z: { $ref: '#/$defs/base', allOf: { type: 'integer' } },
        },
      });

      const { x, y, z } = proxied.properties;
      assert.deepEqual(x.allOf.map((schema) => schema.type), ['integer', 'number']);
      assert.equal(y.type, 'integer');
      assert.deepEqual(z.allOf.map((schema) => schema.type), ['number']);
      assert.deepEqual(warnings, ['ignoring allOf that is not an array next to #/$defs/base']);
    } finally {
      console.error = error;
    }
  });

  it('Schema proxy documents a reference at the top level like allOf', () => {
    const myloader = loader();
    const extended = myloader('extended.schema.json', {
      $id: 'https://example.com/extended',
      title: 'Extended',
      $ref: 'base',
      allOf: [{ required: ['name'] }],
      unevaluatedProperties: false,
    });
    const alias = myloader('alias.schema.json', {
      $schema: 'http://json-schema.org/draft-07/schema#',
      $ref: '#/definitions/inner',
      definitions: { inner: { type: 'string' } },
    });
    myloader('base.schema.json', {
      $id: 'https://example.com/base',
      title: 'Base',
      properties: { name: { type: 'string' } },
    });

    assert.equal(extended.$ref, undefined);
    assert.equal(extended.title, 'Extended');
    assert.equal(extended.unevaluatedProperties, false);
    assert.deepEqual(extended.allOf.map((schema) => schema.title), [undefined, 'Base']);
    assert.equal(extended.allOf[1][slug], 'base');
    assert.equal(extended.allOf[1].properties.name.type, 'string');
    assert.equal(alias.allOf[0].type, 'string');
  });

  describe('dynamic scope', () => {
    const modern = 'https://json-schema.org/draft/2020-12/schema';
    const tree = (extra = {}) => ({
      $schema: modern,
      $id: 'https://example.com/tree',
      $dynamicAnchor: 'node',
      title: 'Tree',
      type: 'object',
      properties: { data: true, children: { type: 'array', items: { $dynamicRef: '#node' } } },
      ...extra,
    });
    const stricttree = (extra = {}) => ({
      $schema: modern,
      $id: 'https://example.com/strict-tree',
      $dynamicAnchor: 'node',
      title: 'Strict Tree',
      $ref: 'tree',
      unevaluatedProperties: false,
      ...extra,
    });

    it('resolves $dynamicRef to the outermost $dynamicAnchor in the dynamic scope', () => {
      const myloader = loader();
      const base = myloader('tree.schema.json', tree());
      const strict = myloader('strict-tree.schema.json', stricttree());

      const [extended] = strict.allOf;
      assert.equal(extended.title, 'Tree');
      assert.equal(extended[slug], 'strict-tree-allof-tree');
      assert.equal(extended[filename], 'tree.schema.json');
      assert.equal(extended.properties.children.items[slug], 'strict-tree');
      assert.equal(extended.properties.children.items.unevaluatedProperties, false);
      // the referenced schema is documented in its own dynamic scope, too
      assert.equal(base.properties.children.items[slug], 'tree');
      assert.equal(base.properties.children.items.unevaluatedProperties, undefined);
      // reading the reference again sees the same copy
      assert.equal(strict.allOf[0], extended);
      assert.equal(strict.allOf[0].properties.children, extended.properties.children);
    });

    it('resolves $dynamicRef through schemas that extend each other', () => {
      const myloader = loader();
      myloader('tree.schema.json', tree());
      myloader('strict-tree.schema.json', stricttree());
      const strictest = myloader('strictest-tree.schema.json', stricttree({
        $id: 'https://example.com/strictest-tree',
        title: 'Strictest Tree',
        $ref: 'strict-tree',
        required: ['data'],
      }));

      const [strict] = strictest.allOf;
      assert.equal(strict[slug], 'strictest-tree-allof-strict-tree');
      assert.equal(strict.allOf[0][slug], 'strictest-tree-allof-strict-tree-allof-tree');
      assert.equal(strict.allOf[0].properties.children.items[slug], 'strictest-tree');
    });

    it('resolves $dynamicRef again in schemas loaded after it was read', () => {
      const myloader = loader();
      myloader('base.schema.json', {
        $schema: modern,
        $dynamicAnchor: 'n',
        properties: { child: { $dynamicRef: 'late.schema.json#n' } },
      });
      const ext = myloader('ext.schema.json', {
        $schema: modern, title: 'Ext', $dynamicAnchor: 'n', $ref: 'base.schema.json',
      });
      assert.equal(ext.allOf[0][slug], 'base');
      myloader('late.schema.json', { $schema: modern, $dynamicAnchor: 'n', type: 'number' });

      // the copy gets a page of its own instead of overwriting the page of the original
      assert.equal(ext.allOf[0][slug], 'ext-allof-0');
      assert.equal(ext.allOf[0].properties.child[slug], 'ext');
    });

    it('keeps the dynamic scope of copies when more schemas are loaded', () => {
      const myloader = loader();
      myloader('base.schema.json', {
        $schema: modern,
        $id: 'https://example.com/base',
        $dynamicAnchor: 'x',
        properties: { x: { $dynamicRef: '#x' }, y: { $dynamicRef: 'late#y' } },
      });
      const ext = myloader('ext.schema.json', {
        $schema: modern,
        $id: 'https://example.com/ext',
        $dynamicAnchor: 'x',
        $ref: 'base',
        $defs: { y: { $dynamicAnchor: 'y', type: 'string' } },
      });
      const [extended] = ext.allOf;
      myloader('late.schema.json', {
        $schema: modern, $id: 'https://example.com/late', $dynamicAnchor: 'y', type: 'integer',
      });

      assert.equal(extended.properties.y.type, 'string');
      assert.equal(ext.allOf[0].properties.y.type, 'string');
    });

    it('ignores $dynamicAnchor in schemas before 2019-09', () => {
      const myloader = loader();
      myloader('tree.schema.json', tree());
      const wrapper = myloader('wrapper.schema.json', {
        $schema: 'http://json-schema.org/draft-07/schema#',
        $id: 'https://example.com/wrapper',
        $dynamicAnchor: 'node',
        properties: { tree: { $ref: 'tree' } },
      });

      assert.equal(wrapper.properties.tree[slug], 'tree');
      assert.equal(wrapper.properties.tree.properties.children.items[slug], 'tree');
    });

    it('resolves $dynamicRef statically in documents that cannot be copied', () => {
      const myloader = loader();
      const cyclic = tree();
      cyclic.$defs = { self: cyclic };
      myloader('tree.schema.json', cyclic);
      const strict = myloader('strict-tree.schema.json', stricttree());

      assert.equal(strict.allOf[0][slug], 'tree');
      assert.equal(strict.allOf[0].properties.children.items[slug], 'tree');
    });

    it('resolves $dynamicRef in generic schemas to the anchor of the extending schema', () => {
      const myloader = loader();
      const list = myloader('list.schema.json', {
        $schema: modern,
        $id: 'https://example.com/list',
        type: 'array',
        items: { $dynamicRef: '#itemType' },
        $defs: { anything: { $dynamicAnchor: 'itemType', description: 'anything' } },
      });
      const strings = myloader('strings.schema.json', {
        $schema: modern,
        $id: 'https://example.com/strings',
        $ref: 'list',
        $defs: { string: { $dynamicAnchor: 'itemType', type: 'string' } },
      });
      const unrelated = myloader('unrelated.schema.json', {
        $schema: modern,
        properties: { list: { $ref: 'https://example.com/list' } },
      });

      assert.equal(list.items.description, 'anything');
      assert.equal(strings.allOf[0].items.type, 'string');
      assert.equal(strings.allOf[0].items[slug], 'strings-defs-string');
      // a dynamic scope without the anchor documents the referenced schema itself
      assert.equal(unrelated.properties.list[slug], 'list');
      assert.equal(unrelated.properties.list.items.description, 'anything');
    });

    it('resolves $dynamicRef to an $anchor like $ref', () => {
      const myloader = loader();
      myloader('tree.schema.json', tree({
        $dynamicAnchor: undefined,
        $anchor: 'node',
      }));
      const strict = myloader('strict-tree.schema.json', stricttree({
        // not a URI-reference
        $defs: { broken: { $dynamicRef: 'https://[' } },
      }));

      assert.equal(strict.allOf[0][slug], 'tree');
      assert.equal(strict.allOf[0].properties.children.items[slug], 'tree');
    });

    it('resolves $recursiveRef to the outermost resource with $recursiveAnchor', () => {
      const recursive = (anchors) => {
        const myloader = loader();
        myloader('tree.schema.json', {
          $schema: 'https://json-schema.org/draft/2019-09/schema',
          $id: 'https://example.com/tree',
          $recursiveAnchor: anchors.tree,
          type: 'object',
          properties: { children: { type: 'array', items: { $recursiveRef: '#' } } },
        });
        const strict = myloader('strict-tree.schema.json', {
          $schema: 'https://json-schema.org/draft/2019-09/schema',
          $id: 'https://example.com/strict-tree',
          $recursiveAnchor: anchors.strict,
          $ref: 'tree',
          unevaluatedProperties: false,
        });
        return strict.allOf[0].properties.children.items[slug];
      };

      assert.equal(recursive({ tree: true, strict: true }), 'strict-tree');
      assert.equal(recursive({ tree: true }), 'tree');
      assert.equal(recursive({ strict: true }), 'tree');
      assert.equal(recursive({ tree: true, strict: false }), 'tree');
    });

    it('resolves cyclic dynamic references in finitely many copies', () => {
      const myloader = loader();
      const a = myloader('a.schema.json', {
        $schema: modern,
        $id: 'https://example.com/a',
        $dynamicAnchor: 'node',
        title: 'A',
        properties: { self: { $ref: '#' }, b: { $ref: 'b' } },
      });
      myloader('b.schema.json', {
        $schema: modern,
        $id: 'https://example.com/b',
        $dynamicAnchor: 'node',
        title: 'B',
        properties: { back: { $dynamicRef: '#node' }, a: { $ref: 'a' } },
      });

      const { b } = a.properties;
      assert.equal(b[slug], 'a-properties-b');
      assert.equal(b.properties.back[slug], 'a');
      assert.equal(b.properties.a.properties.b, b);
      assert.equal(a.properties.self.properties.b.properties.back[slug], 'a');
    });
  });
});
