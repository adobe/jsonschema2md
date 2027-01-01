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
/* eslint-disable no-unused-expressions */
import assert from 'assert';
import * as yaml from 'js-yaml';
import { unified } from 'unified';
import gfm from 'remark-gfm';
import stringify from 'remark-stringify';
import { assertMarkdown, traverseSchemas } from './testUtils.js';

import build from '../lib/markdownBuilder.js';
import loader from '../lib/schemaProxy.js';
import traverse from '../lib/traverseSchema.js';

describe('Testing Markdown Builder: content', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('content');
    const builder = build({ header: false });
    results = builder(schemas);
  });

  it('PNG Schema looks OK', () => {
    assertMarkdown(results.png)
      .contains('**encoding**: the string content must be using the base64 content encoding.');
  });

  it('HTML Schema looks OK', () => {
    assertMarkdown(results.html)
      .contains('**media type**: the media type of the contents of this string is: `text/html`');
  });

  it('JWT Schema looks OK', () => {
    assertMarkdown(results.jwt)
      .contains('**schema**: the contents of this string should follow this schema: [JSON Web Token](jwt-json-web-token.md "check type definition")')
      .contains('**media type**: the media type of the contents of this string is: `application/jwt`');
  });
});

describe('Testing Markdown Builder: not', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('not');
    const builder = build({ header: false });
    results = builder(schemas);
  });

  it('Not Schema looks OK', () => {
    assertMarkdown(results.not)
      .fuzzy`## Not true Type

merged type ([Not true](not.md))

not

* [True](not-true.md "check type definition")`;
  });
});

describe('Testing Markdown Builder: conditional', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('conditional');
    const builder = build({ header: false });
    results = builder(schemas);
  });

  it('Conditional Schema links to if, then, and else', () => {
    assertMarkdown(results.conditional)
      .fuzzy`conditional

* if: [Untitled schema](conditional-if.md "check type definition")

* then: [Untitled schema](conditional-then.md "check type definition")

* else: [Untitled schema](conditional-else.md "check type definition")`;
  });

  it('Conditional Schema renders boolean branches and omits missing ones', () => {
    assertMarkdown(results.partial)
      .contains('* if: [Untitled undefined type in Partial](partial-if.md "check type definition")')
      .contains('* then: `false`')
      .doesNotContain('else: ');
  });

  it('Schema with if but neither then nor else has no conditional', () => {
    assertMarkdown(results['partial-properties-if-only'])
      .doesNotContain('conditional');
  });
});

describe('Testing Markdown Builder: joined references', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('joinref');
    const builder = build({ header: false });
    results = builder(schemas);
  });

  it('links to a referenced schema instead of inlining its composition', () => {
    assertMarkdown(results['joinref-properties-ids-block'])
      .contains('* [Core identifiers](joinref-definitions-core-identifiers.md "check type definition")')
      .doesNotContain('Has alias');
    assertMarkdown(results['joinref-definitions-core-identifiers'])
      .contains('* [Has alias](joinref-definitions-core-identifiers-anyof-has-alias.md "check type definition")');
  });

  it('still inlines nested compositions that are not references', () => {
    assertMarkdown(results['joinref-properties-ids-block'])
      .contains('* any of')
      .contains('* [Short accession](joinref-properties-ids-block-allof-1-anyof-short-accession.md "check type definition")');
  });
});

describe('Testing Markdown Builder: nullable', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('nullable');
    const builder = build({ header: false });
    results = builder(schemas);
  });

  it('Nullable Array Type Schema looks OK', () => {
    assertMarkdown(results.array)
      .fuzzy`| [sampleProp](#sampleprop) | \`string\` | Required | can be null | [Type Array Repro](array-properties-sample-property.md "http://example.com/type-array-repro.json#/properties/sampleProp") |`;
  });
});

describe('Testing Markdown Builder: title', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('title');
    const builder = build({ header: false });
    results = builder(schemas);
  });

  it('Meta Schema looks OK', () => {
    assertMarkdown(results.meta)
      .fuzzy`defined in: [Meta](meta-definitions-meta-properties-title.md "https://ns.adobe.com/helix/pipeline/meta#/definitions/meta/properties/title")`;
  });

  it('Title Schema looks OK', () => {
    assertMarkdown(results['meta-definitions-meta-properties-title'])
      .fuzzy`## title Type\n\n\`string\`\n`;
  });
});

describe('Testing Markdown Builder: type', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('type');
    const builder = build({ header: false });
    results = builder(schemas);
  });

  it('Type Schema looks OK', () => {
    assertMarkdown(results.type)
      .fuzzy`The type of the Button (not used for anchors).`
      .print();
  });

  it('Button Schema looks OK', () => {
    assertMarkdown(results.button)
      .fuzzy`## Button Type`
      .print();
  });
});

describe('Testing Markdown Builder: format', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('format');
    const builder = build({ header: false });
    results = builder(schemas);
  });

  it('Format Schema looks OK', () => {
    assertMarkdown(results.format)
      .fuzzy`Formatting used to display the date.`;
  });

  it('Format Schema has JSON examples', () => {
    assertMarkdown(results.format)
      .fuzzy`## Properties Examples

\`\`\`json
{
  "format": "Coolness",
  "value": "Maximum"
}
\`\`\``;
  });
});

describe('Testing Markdown Builder: YAML examples', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('format');
    const builder = build({ header: false, exampleFormat: 'yaml' });
    results = builder(schemas);
  });

  it('Format Schema has JSON examples', () => {
    assertMarkdown(results.format)
      .fuzzy`## Properties Examples

\`\`\`yaml
format: Coolness
value: Maximum
\`\`\``;
  });

  it('YAML examples keep trailing newlines of block scalars', () => {
    const example = { text: 'hello\n\n' };
    const schema = loader()('yaml-examples.schema.json', {
      $id: 'https://example.com/yaml-examples',
      type: 'object',
      examples: [example],
    });
    const markdown = build({ header: false, exampleFormat: 'yaml' })(traverse([schema]));
    const output = unified().use(gfm).use(stringify).stringify(Object.values(markdown)[0]);
    const [, block] = output.match(/```yaml\n([\s\S]*?)```/);
    assert.deepStrictEqual(yaml.load(block), example);
  });
});

describe('Testing Markdown Builder: identifiers', () => {
  let results;

  before(() => {
    const schema = loader()('ids.schema.json', {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      $id: 'https://example.com/schemas/ids',
      type: 'object',
      properties: {
        'a/b': { type: 'object', properties: { c: { type: 'string' } } },
        item: { $ref: 'item' },
      },
      $defs: {
        item: { $id: 'item', type: 'object', properties: { name: { type: 'string' } } },
      },
    });
    results = build({ header: true })(traverse([schema]));
  });

  it('shows the JSON Pointer to a property with `/` in its name escaped', () => {
    assertMarkdown(results['ids-properties-ab'])
      .contains('https://example.com/schemas/ids#/properties/a~1b')
      .contains('a/b Properties');
  });

  it('shows relative $ids resolved, and JSON Pointers from the schema resource', () => {
    assertMarkdown(results.ids)
      .contains('{"$ref":"https://example.com/schemas/item"}')
      .contains('[Untitled schema](ids-defs-item.md "https://example.com/schemas/item")');
    assertMarkdown(results['ids-defs-item-properties-name'])
      .contains('https://example.com/schemas/item#/properties/name');
  });
});

describe('Testing Markdown Builder: Skip titles', () => {
  let results;
  let defaults;

  before(async () => {
    const schemas = await traverseSchemas('skiptitles');
    results = build({ header: false, linkTitles: false })(schemas);
    defaults = build({ header: false })(schemas);
  });

  it('Links have titles by default', () => {
    assertMarkdown(defaults.complete)
      .contains('[Complete JSON Schema](complete-properties-foo.md "complete.schema.json#/properties/foo")');
  });

  it('Links have no titles', () => {
    assertMarkdown(results.complete)
      .contains('[Complete JSON Schema](complete-properties-foo.md)')
      .doesNotContain('[Complete JSON Schema](complete-properties-foo.md "complete.schema.json#/properties/foo")');
  });
});

describe('Testing Markdown Builder: YAML default', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('format');
    const builder = build({ header: false, exampleFormat: 'yaml' });
    results = builder(schemas);
  });

  it('Format Schema has YAML default', () => {
    assertMarkdown(results.format)
      .fuzzy`## Properties Default Value

The default value is:

\`\`\`yaml
format: Coolness
value: Maximum
\`\`\``;
  });

  it('False default renders as YAML', async () => {
    const schemas = await traverseSchemas('boolean-defaults');
    const builder = build({ header: false, exampleFormat: 'yaml' });
    assertMarkdown(builder(schemas)['boolean-defaults'])
      .contains('```yaml\nfalse\n```');
  });
});

describe('Testing Markdown Builder: enums', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('enums');
    const builder = build({ header: true, includeProperties: ['foo', 'bar'] });
    results = builder(schemas);
  });

  it('Enums Schema looks OK', () => {
    assertMarkdown(results.enums)
      .contains('| `"bas"` | from ancient Egyptian religion, an aspect of the soul |')
      .contains('| `"baa"` |             |')
      .contains('foo: bar')
      .contains('bar: foo')
      .contains('**enum**: the value of this property must be equal to one of the following values:');
  });

  it('Object Enums Schema looks OK', () => {
    assertMarkdown(results.objectenums)
      .contains('| `{"kind":"a"}` | the first kind')
      .contains('| `{"kind":"b"}` | the second kind');
  });

  it('Array Enums Schema looks OK', () => {
    assertMarkdown(results.arrayenums)
      .contains('| `["P","M"]` | Post Meridiem? |');
  });

  it('Tables have one alignment per column', () => {
    const tables = Object.values(results)
      .flatMap((page) => page.children.flat(Infinity))
      .filter((node) => node && node.type === 'table');

    assert.ok(tables.some(({ children }) => children[0].children.length === 2));
    tables.forEach(({ align, children }) => {
      assert.deepStrictEqual(align, children[0].children.map(() => 'left'));
    });
  });

  it('Enum values named like Object members have no inherited explanation', () => {
    assertMarkdown(results.inheritedenums)
      .matches(/\| `"constructor"` +\| +\|/)
      .matches(/\| `"toString"` +\| +\|/)
      .matches(/\| `"read"` +\| Fetch +\|/)
      .doesNotContain('native code')
      .doesNotContain('object Object');
  });
});

describe('Testing Markdown Builder: custom attributes', () => {
  let schemas;
  let results;

  before(async () => {
    schemas = await traverseSchemas('custom-attributes');
    results = build({
      includeProperties: ['x-false', 'x-zero', 'x-empty', 'x-null', 'x-true', 'x-text', 'x-missing'],
    })(schemas);
  });

  [['x-false', 'false'], ['x-zero', '0'], ['x-empty', ''], ['x-null', 'null']].forEach(([name, value]) => {
    it(`includes the explicitly selected ${name} attribute`, () => {
      assertMarkdown(results['custom-attributes'])
        .contains(`${name}: ${value}`.trimEnd());
    });
  });

  it('preserves truthy attributes and omits missing or unselected attributes', () => {
    assertMarkdown(results['custom-attributes'])
      .contains('x-true: true')
      .contains('x-text: retained')
      .doesNotContain('x-missing:')
      .doesNotContain('x-unselected:');
  });

  it('omits custom attributes when none are selected', () => {
    const defaultResults = build()(schemas);
    assertMarkdown(defaultResults['custom-attributes'])
      .doesNotContain('x-false:')
      .doesNotContain('x-zero:')
      .doesNotContain('x-empty:')
      .doesNotContain('x-null:')
      .doesNotContain('x-true:')
      .doesNotContain('x-text:')
      .doesNotContain('x-unselected:');
  });
});

describe('Testing Markdown Builder: null', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('null');
    const builder = build({ header: true });
    results = builder(schemas);
  });

  it('Null Schema looks OK', () => {
    assertMarkdown(results.null)
      .contains('the value must be null')
      .contains('can be null')
      .contains('the value of this property must be equal to:');
  });
});

describe('Testing Markdown Builder: additionalprops', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('additionalprops');
    const builder = build({ header: true });
    results = builder(schemas);
  });

  it('Additional Properties Schema looks OK', () => {
    assertMarkdown(results.additionalprops)
      .contains('**maximum number of properties**: the maximum number of properties for this object is: `99`')
      .contains('**minimum number of properties**: the minimum number of properties for this object is: `10`')
      .has('heading > text[value="Additional Properties"]');
  });

  it('Arrays Schema looks OK', () => {
    assertMarkdown(results.arrays)
      .contains('**minimum number of contained items**: this array may not contain fewer than 1 items that validate against the schema: [Untitled boolean](arrays-contains.md "check type definition")')
      .contains('**maximum number of contained items**: this array may not contain more than 9 items that validate against the schema: [Untitled boolean](arrays-contains.md "check type definition")')
      .contains('**unique items**: all items in this array must be unique. Duplicates are not allowed.');
  });
});

describe('Testing Markdown Builder: types', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('types');
    const builder = build({ header: true });
    results = builder(schemas);
  });

  it('Object Schema looks OK', () => {
    assertMarkdown(results.object)
      .has('paragraph > inlineCode[value="object"]');
  });

  it('Merged Schema looks OK', () => {
    assertMarkdown(results.merged)
      .has('paragraph > text[value^="merged type"]');
  });

  it('Multiple Typed Schema looks OK', () => {
    assertMarkdown(results.objectorarray)
      .has('paragraph > text[value="any of the following: "]');
  });

  it('Undefined Schema looks OKish', () => {
    assertMarkdown(results.undefined)
      .has('paragraph > text[value="unknown"]');
  });

  it('Wrong Schema looks OKish', () => {
    assertMarkdown(results.wrong)
      .has('paragraph > text[value="unknown"]');
  });
});

describe('Testing Markdown Builder: identifiable', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('identifiable');
    const builder = build({ header: true });
    results = builder(schemas);
  });

  it('Identifiable Schema looks OK', () => {
    assertMarkdown(results.identifiable)
      .has('table > tableRow > tableCell > text[value="Identifiable"]')
      .has('table > tableRow > tableCell > text[value="Yes"]');
  });
});

describe('Testing Markdown Builder: arrays', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('arrays');
    const builder = build({ header: true });
    results = builder(schemas);
  });

  it('Arrays Schema looks OK', () => {
    assertMarkdown(results.arrays)
      .contains('and all following items may follow any schema');
  });

  it('Tuple Schema looks OK', () => {
    assertMarkdown(results.tuple)
      .fuzzy`
* is optional

* Type: an array where each item follows the corresponding schema in the following list:

  1. [Positive Integer](tuple-properties-tuple-items-positive-integer.md "check type definition")

  2. [Negative Integer](tuple-properties-tuple-items-negative-integer.md "check type definition")

  3. and all following items must follow the schema: [Zero](tuple-properties-tuple-zero.md "check type definition")

* cannot be null

* defined in: [Arrays](tuple-properties-tuple.md "https://example.com/schemas/arrays#/properties/tuple")

### tuple Type

an array where each item follows the corresponding schema in the following list:

1. [Positive Integer](tuple-properties-tuple-items-positive-integer.md "check type definition")

2. [Negative Integer](tuple-properties-tuple-items-negative-integer.md "check type definition")

3. and all following items must follow the schema: [Zero](tuple-properties-tuple-zero.md "check type definition")`;
  });

  it('Tuple Schema falls back to plain array type when arrayfact is skipped', async () => {
    const schemas = await traverseSchemas('arrays');
    const skipped = build({ header: true, skipProperties: ['arrayfact'] })(schemas);
    assertMarkdown(skipped.tuple)
      .fuzzy`
* Type: \`array\`

* cannot be null

* defined in: [Arrays](tuple-properties-tuple.md "https://example.com/schemas/arrays#/properties/tuple")

### tuple Type

\`array\``
      .doesNotContain('an array where each item follows');
  });
});

describe('Testing Markdown Builder: stringformats', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('stringformats');
    const builder = build({ header: true });
    results = builder(schemas);
  });

  it('Simple Types Schema looks OK', () => {
    assertMarkdown(results.simpletypes)
      .contains('maximum (exclusive)')
      .contains('minimum (exclusive)')
      .fuzzy`### string\\_pattern Constraints

**pattern**: the string must match the following regular expression:${null}
\`\`\`regexp
^ba.$
`
      .fuzzy`### string\\_date Constraints

**date time**: the string must be a date time string, according to [RFC 3339, section 5.6](https://tools.ietf.org/html/rfc3339 "check the specification")
`;
  });
});

describe('Testing Markdown Builder: readme-1', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('readme-1');
    const builder = build({ header: true, links: { abstract: 'fooabstract.html' } });
    results = builder(schemas);
  });

  it('Abstract Schema looks OK', () => {
    assertMarkdown(results.abstract)
      .equals('heading > text', { type: 'text', value: 'Abstract Schema' })
      .contains('cannot be read or written')
      .contains('nonfoo Access Restrictions')
      .contains('bar Access Restrictions')
      .contains('### foo Access Restrictions')
      .fuzzy`
## Definitions group second

Reference this group by using

\`\`\`json
{"$ref":"https://example.com/schemas/abstract#/$defs/second"}
\`\`\``
      .fuzzy`
\`bar\`

* is optional

* Type: \`string\`

* cannot be null

* defined in: [Abstract](abstract-defs-second-properties-bar.md "https://example.com/schemas/abstract#/$defs/second/properties/bar")

#### bar Type

\`string\``
      .contains('fooabstract.html');
    //      .inspect()
    //      .print();
  });

  it('Complex Schema looks OK', () => {
    assertMarkdown(results.complex)
      .contains('Read only')
      .contains('# Complex References Schema');
  });

  it('Simple Schema looks OK', () => {
    assertMarkdown(results.simple)
      .contains('Deprecated')
      .contains('"Simply Untitled"')
      .contains('Write only')
      .contains('> This should be here')
      .contains('living a simple life')
      .contains('# Simple Schema');
  });
});

describe('Testing Markdown Builder: Skip properties', () => {
  let schemas;

  before(async () => {
    schemas = await traverseSchemas('skipproperties');
  });

  it('Skipped properties exist', () => {
    const builder = build({});
    const results = builder(schemas);

    assertMarkdown(results.complete)
      .contains('### bar Type')
      .contains('| Property          | Type      | Required |')
      .contains('* defined in: [Complete JSON Schema]');
  });

  it('Skips the expected properties', () => {
    const builder = build({ skipProperties: ['typesection', 'definedinfact', 'proptable'] });
    const results = builder(schemas);

    assertMarkdown(results.complete)
      .doesNotContain('### bar Type')
      .doesNotContain('| Property          | Type      | Required |')
      .doesNotContain('-   defined in: [Complete JSON Schema]');
  });
});

describe('Testing Markdown Builder: singleFile', () => {
  it('Single-file mode omits Defined by column and defined in fact', async () => {
    const schemas = await traverseSchemas('type');
    const builder = build({ header: false, singleFile: true });
    const results = builder(schemas);

    assertMarkdown(results.type)
      .doesNotContain('Defined by')
      .doesNotContain('defined in:')
      .doesNotContain('.md');
  });

  it('Single-file mode strips file links from type references', async () => {
    const schemas = await traverseSchemas('type');
    const builder = build({ header: false, singleFile: true });
    const results = builder(schemas);

    assertMarkdown(results.button)
      .contains('Properties')
      .doesNotContain('button-properties-properties.md');
  });

  it('Single-file mode strips links from tuple item references', async () => {
    const schemas = await traverseSchemas('arrays');
    const builder = build({ header: true, singleFile: true });
    const results = builder(schemas);

    assertMarkdown(results.tuple)
      .contains('Positive Integer')
      .contains('Negative Integer')
      .doesNotContain('tuple-properties-tuple-items-positive-integer.md')
      .doesNotContain('tuple-properties-tuple-items-negative-integer.md')
      .doesNotContain('tuple-properties-tuple-zero.md');
  });

  it('Single-file mode strips links from additionalProperties row', async () => {
    const schemas = await traverseSchemas('additionalprops');
    const builder = build({ header: true, singleFile: true });
    const results = builder(schemas);

    assertMarkdown(results.additionalprops)
      .doesNotContain('Defined by')
      .doesNotContain('.md');
  });

  it('Single-file mode strips links from contains constraints', async () => {
    const schemas = await traverseSchemas('additionalprops');
    const builder = build({ header: true, singleFile: true });
    const results = builder(schemas);

    assertMarkdown(results.arrays)
      .contains('minimum number of contained items')
      .contains('maximum number of contained items')
      .doesNotContain('arrays-contains.md');
  });

  it('Single-file mode strips links from contentSchema references', async () => {
    const schemas = await traverseSchemas('content');
    const builder = build({ header: false, singleFile: true });
    const results = builder(schemas);

    assertMarkdown(results.jwt)
      .contains('JSON Web Token')
      .doesNotContain('jwt-json-web-token.md');
  });

  it('Single-file mode preserves titled type names but strips their links', async () => {
    const schemas = await traverseSchemas('type');
    const builder = build({ header: false, singleFile: true });
    const results = builder(schemas);

    // Titled type text ("Properties") should remain visible, but
    // the .md link target should be stripped
    assertMarkdown(results.button)
      .contains('Properties')
      .doesNotContain('button-properties-properties.md');
  });

  it('Single-file mode omits Details links for untitled object types', async () => {
    const schemas = await traverseSchemas('readme-1');
    const builder = build({ header: true, singleFile: true });
    const results = builder(schemas);

    assertMarkdown(results.complex)
      .doesNotContain('(Details)')
      .doesNotContain('Defined by')
      .doesNotContain('defined in:');
  });

  it('Single-file mode still renders property tables', async () => {
    const schemas = await traverseSchemas('readme-1');
    const builder = build({ header: true, singleFile: true });
    const results = builder(schemas);

    // Table header should have 4 columns, not 5
    assertMarkdown(results.abstract)
      .contains('| Property')
      .contains('| Type')
      .contains('| Required')
      .contains('| Nullable')
      .doesNotContain('| Defined by');
  });
});

describe('Testing Markdown Builder: boolean defaults', () => {
  let results;

  before(async () => {
    const schemas = await traverseSchemas('boolean-defaults');
    const builder = build({ header: false });
    results = builder(schemas);
  });

  it('Boolean true default renders correctly', () => {
    assertMarkdown(results['boolean-defaults'])
      .contains('enabledByDefault Default Value')
      .contains('The default value is:')
      .contains('true');
  });

  it('Boolean false default renders correctly', () => {
    assertMarkdown(results['boolean-defaults'])
      .contains('disabledByDefault Default Value')
      .contains('The default value is:')
      .contains('false');
  });

  it('Boolean with no default does not render default section', () => {
    assertMarkdown(results['boolean-defaults'])
      .doesNotContain('noDefault Default Value');
  });
});

describe('Testing Markdown Builder: untitled properties and definitions', () => {
  let results;

  before(() => {
    const schema = loader()('names.schema.json', {
      $id: 'https://example.com/schemas/names',
      title: 'Names',
      type: 'object',
      properties: {
        address: { type: 'object', properties: { street: { type: 'string' } } },
        titled: { type: 'object', title: 'Explicit' },
      },
      definitions: { base: { type: 'object' } },
      allOf: [{ $ref: '#/definitions/base' }],
    });
    results = build({ header: true })(traverse([schema]));
  });

  it('titles untitled properties and definitions by their names', () => {
    assertMarkdown(results['names-properties-address'])
      .contains('# address Schema')
      .doesNotContain('Untitled');
    assertMarkdown(results['names-properties-address-properties-street'])
      .contains('# street Schema');
    assertMarkdown(results['names-definitions-base'])
      .contains('# base Schema');
    assertMarkdown(results['names-properties-explicit'])
      .contains('# Explicit Schema');
  });

  it('links to references to untitled definitions by their names', () => {
    assertMarkdown(results.names)
      .contains('* [base](names-');
  });
});

describe('Testing Markdown Builder: keyword-named properties', () => {
  it('Property named default in an untyped schema is not mistaken for a default value', () => {
    // the items schema has no `type: object`, and `default` references a recursive schema
    const schema = loader()('keywords.schema.json', {
      $id: 'https://example.org/keywords',
      type: 'object',
      properties: {
        arguments: {
          type: 'array',
          items: {
            properties: {
              name: { type: 'string' },
              default: { $ref: '#/definitions/recursive' },
            },
          },
        },
      },
      definitions: {
        recursive: {
          $id: 'https://example.org/recursive',
          items: {
            oneOf: [
              { type: 'string' },
              { $ref: 'https://example.org/recursive' },
            ],
          },
        },
      },
    });
    const results = build({ header: false })(traverse([schema]));

    assert.ok(!('keywords-properties-arguments-items-properties' in results));
    assertMarkdown(results['keywords-properties-arguments-items'])
      .contains('| [default](#default)')
      .doesNotContain('Default Value');
  });
});

describe('Testing Markdown Builder: 2020-12 keywords and earlier forms', () => {
  let results;

  before(() => {
    const myloader = loader();
    const modern = myloader('modern.schema.json', {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      $id: 'https://example.com/schemas/modern',
      type: 'object',
      properties: {
        closed: { type: 'array', prefixItems: [{ type: 'string' }, { type: 'number' }], items: false },
        open: { type: 'array', prefixItems: [{ type: 'string' }], items: { type: 'boolean' } },
        anything: { type: 'array', prefixItems: [true, { type: 'string' }] },
        tags: { type: 'array', items: { type: 'string' }, contains: { title: 'Tag', type: 'string' } },
        rest: { type: 'array', unevaluatedItems: { title: 'Rest', type: 'integer' } },
        strict: { type: 'array', unevaluatedItems: false },
        extra: { type: 'object', unevaluatedProperties: { title: 'Extra', type: 'string' } },
        labels: { type: 'object', propertyNames: { title: 'Label Name', type: 'string' } },
        whatever: true,
        never: false,
        customer: {
          $ref: '#/$defs/person',
          description: 'A customer',
          properties: { number: { type: 'integer' } },
        },
      },
      $defs: { person: { title: 'Person', type: 'object', properties: { name: { type: 'string' } } } },
      dependentRequired: { credit_card: ['billing_address', 'name'] },
      dependentSchemas: { bank_account: { title: 'Bank', type: 'object' } },
      unevaluatedProperties: false,
    });
    const legacy = myloader('legacy.schema.json', {
      $schema: 'http://json-schema.org/draft-04/schema#',
      $id: 'https://example.com/schemas/legacy',
      type: 'object',
      properties: {
        closed: { type: 'array', items: [{ type: 'string' }], additionalItems: false },
        nothing: { type: 'array', items: [false], additionalItems: { type: 'string' } },
        positive: { type: 'number', minimum: 0, exclusiveMinimum: true },
        small: { type: 'number', maximum: 10, exclusiveMaximum: true },
        inclusive: { type: 'number', minimum: 0, exclusiveMinimum: false },
      },
      dependencies: { credit_card: ['billing_address'], bank_account: { title: 'Bank', type: 'object' } },
    });
    results = build({ header: true })(traverse([modern, legacy]));
  });

  it('renders prefixItems as a tuple, and items as the schema of the following items', () => {
    assertMarkdown(results['modern-properties-closed'])
      .contains('an array where each item follows the corresponding schema in the following list:')
      .contains('and no further items are allowed')
      .doesNotContain('[]');
    assertMarkdown(results['modern-properties-open'])
      .contains('and all following items must follow the schema:');
    assertMarkdown(results['legacy-properties-closed'])
      .contains('and no further items are allowed');
  });

  it('renders boolean schemas in tuples inline', () => {
    assertMarkdown(results['modern-properties-anything'])
      .contains('1. `true`')
      .doesNotContain('undefined.md');
    assertMarkdown(results['legacy-properties-nothing'])
      .contains('1. `false`')
      .contains('(legacy-properties-nothing-additionalitems.md "check type definition")')
      .doesNotContain('undefined.md');
  });

  it('renders boolean schemas of properties without a page', () => {
    assertMarkdown(results.modern)
      .contains('| [whatever](#whatever) | Not specified | Optional | cannot be null | `true`')
      .contains('| [never](#never)       | Not specified | Optional | cannot be null | `false`')
      .doesNotContain('undefined.md');
  });

  it('renders keywords with subschemas next to $ref like allOf, on their own page', () => {
    assertMarkdown(results.modern)
      .contains('| [customer](#customer) | Merged ');
    assertMarkdown(results['modern-properties-customer'])
      .contains('A customer')
      .contains('all of\n\n* [Person](modern-defs-person.md "check type definition")')
      .contains('[number](#number)');
    assertMarkdown(results['modern-defs-person'])
      .contains('[name](#name)')
      .doesNotContain('[number](#number)');
  });

  it('renders contains without minContains or maxContains', () => {
    assertMarkdown(results['modern-properties-tags'])
      .contains('**contains**: this array must contain at least one item that validates against the schema: [Tag](modern-properties-tags-tag.md');
  });

  it('renders propertyNames and unevaluated keywords', () => {
    assertMarkdown(results['modern-properties-labels'])
      .contains('**property names**: the names of all properties of this object must validate against the schema: [Label Name](');
    assertMarkdown(results['modern-properties-rest'])
      .contains('**unevaluated items**: all items that no other keyword evaluates, including in subschemas, must validate against the schema: [Rest](');
    assertMarkdown(results['modern-properties-strict'])
      .contains('**unevaluated items**: this array may not contain items other than the ones evaluated by other keywords');
    assertMarkdown(results['modern-properties-extra'])
      .contains('**unevaluated properties**: all properties that no other keyword evaluates, including in subschemas, must validate against the schema: [Extra](');
    assertMarkdown(results.modern)
      .contains('**unevaluated properties**: this object may not have properties other than the ones evaluated by other keywords')
      .contains('| Unknown status | No           | Forbidden         | Forbidden             |');
  });

  it('renders dependentRequired, dependentSchemas and both forms of dependencies', () => {
    assertMarkdown(results.modern)
      .contains('* `credit_card`: `billing_address`, `name`')
      .contains('* `bank_account`: [Bank](modern-dependentschemas-bank.md "check type definition")');
    assertMarkdown(results.legacy)
      .contains('**dependent required**')
      .contains('* `credit_card`: `billing_address`')
      .contains('**dependent schemas**')
      .contains('* `bank_account`: [Bank](legacy-dependencies-bank.md "check type definition")');
  });

  it('renders boolean exclusiveMinimum and exclusiveMaximum of draft-04', () => {
    assertMarkdown(results['legacy-properties-positive'])
      .contains('**minimum (exclusive)**: the value of this number must be greater than: `0`')
      .doesNotContain('greater than or equal to');
    assertMarkdown(results['legacy-properties-small'])
      .contains('**maximum (exclusive)**: the value of this number must be smaller than: `10`')
      .doesNotContain('smaller than or equal to');
    assertMarkdown(results['legacy-properties-inclusive'])
      .contains('**minimum**: the value of this number must greater than or equal to: `0`');
  });
});

describe('Testing Markdown Builder: vocabularies', () => {
  it('renders the required and optional vocabularies of a meta-schema', () => {
    const schema = loader()('meta.schema.json', {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      $id: 'https://example.com/schemas/meta',
      title: 'Meta',
      $vocabulary: {
        'https://json-schema.org/draft/2020-12/vocab/core': true,
        'https://example.com/vocab/extension': false,
        'urn:example:vocab': true,
        'https://example.com/vocab/a|b': false,
        'https://example.com/vocab/invalid': 'yes',
      },
    });
    const results = build({ header: false })(traverse([schema]));

    assertMarkdown(results.meta)
      .contains('## Meta Vocabularies')
      .matches(/\| <https:\/\/json-schema\.org\/draft\/2020-12\/vocab\/core> +\| required +\|/)
      .matches(/\| <https:\/\/example\.com\/vocab\/extension> +\| optional +\|/)
      .matches(/\| `urn:example:vocab` +\| required +\|/)
      .matches(/\| `https:\/\/example\.com\/vocab\/a\\\|b` +\| optional +\|/)
      .doesNotContain('invalid');
  });

  it('renders no vocabularies section for values that are not objects of booleans', () => {
    const myloader = loader();
    const values = { list: [true], uri: 'https://example.com/vocab', flags: { 'https://example.com/vocab': 'yes' } };
    const schemas = Object.entries(values).map(([name, $vocabulary]) => myloader(`${name}.schema.json`, {
      $id: `https://example.com/schemas/${name}`,
      $vocabulary,
    }));
    const results = build({ header: false })(traverse(schemas));

    Object.keys(values).forEach((name) => assertMarkdown(results[name]).doesNotContain('Vocabularies'));
  });
});

describe('Testing Markdown Builder: dynamic references', () => {
  it('documents a schema extended with $dynamicRef on a page of its own', () => {
    const myloader = loader();
    const schemas = traverse([
      myloader('tree.schema.json', {
        $schema: 'https://json-schema.org/draft/2020-12/schema',
        $id: 'https://example.com/tree',
        $dynamicAnchor: 'node',
        title: 'Tree',
        type: 'object',
        properties: { children: { type: 'array', items: { $dynamicRef: '#node' } } },
      }),
      myloader('strict-tree.schema.json', {
        $schema: 'https://json-schema.org/draft/2020-12/schema',
        $id: 'https://example.com/strict-tree',
        $dynamicAnchor: 'node',
        title: 'Strict Tree',
        $ref: 'tree',
        unevaluatedProperties: false,
      }),
    ]);
    const results = build({ header: false })(schemas);

    assertMarkdown(results['strict-tree'])
      .contains('[Tree](strict-tree-allof-tree.md "check type definition")');
    assertMarkdown(results['strict-tree-allof-tree-properties-children'])
      .contains('an array of merged types ([Strict Tree](strict-tree.md))');
    assertMarkdown(results['tree-properties-children'])
      .contains('`object[]` ([Tree](tree.md))');
  });
});
