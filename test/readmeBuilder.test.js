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
import { assertMarkdown, traverseSchemas } from './testUtils.js';

import build from '../lib/readmeBuilder.js';
import loader from '../lib/schemaProxy.js';
import { writereadme } from '../lib/writeMarkdown.js';

describe('Testing Readme Builder', () => {
  it('Readme Builder is a function', () => {
    assert.equal(typeof build, 'function');
  });

  it('Readme Builder does nothing when not required', () => {
    const builder = build({ readme: false });
    assert.equal(builder(), null);
  });

  it('Readme Builder builds a README for type', async () => {
    const schemas = await traverseSchemas('type');
    const builder = build({ readme: true });
    const result = builder(schemas);

    assertMarkdown(result)
      .contains('# README')
      .print();
  });

  it('Readme Builder builds a medium README for multiple Schemas', async () => {
    const schemas = await traverseSchemas('readme-1');
    const builder = build({ readme: true });
    const result = builder(schemas);

    assertMarkdown(result)
      .contains('# README')
      .contains('The schemas linked above')
      .doesNotContain('complex-properties-definitionnamed.md')
      .fuzzy`
## Top-level Schemas

* [Abstract](./abstract.md "This is an abstract schema") – ${null}
* [Complex References](./complex.md "This is an example schema that uses types defined in other schemas") – ${null}
* [Simple](./simple.md "This is a very simple example of a JSON schema") – ${null}
`;
  });

  it('Readme Builder builds a small README for a single Schema', () => {
    const builder = build({ readme: true });
    const schemaloader = loader();
    const schemas = [
      schemaloader('example.schema.json', {
        type: 'object',
        title: 'Test Schema',
        description: 'Not much',
        properties: {
          foo: {
            const: 1,
          },
          obj: {
            type: 'object',
            title: 'An Object',
          },
          arr: {
            type: 'array',
            title: 'An Array',
          },
        },
      }),
    ];

    const result = builder(schemas);
    // eslint-disable-next-line no-unused-expressions
    assertMarkdown(result)
      .contains('# README')
      .matches(/Top-level Schemas/)
      .contains('[Test Schema](./example.md "Not much")')
      .has('heading > text')
      .equals('heading > text', {
        type: 'text',
        value: 'README',
      })
      .fuzzy`# README

## Top-level Schemas

* [Test Schema](./example.md "Not much") – ${undefined}

## Other Schemas

### Objects



### Arrays`;
  });
  it('Readme Builder should skip titles in links if flag is set', () => {
    const builder = build({ readme: true, linkTitles: false });
    const schemaloader = loader();
    const schemas = [
      schemaloader('example.schema.json', {
        type: 'object',
        title: 'Test Schema',
        description: 'Not much',
        properties: {
          foo: {
            const: 1,
          },
          obj: {
            type: 'object',
            title: 'An Object',
          },
          arr: {
            type: 'array',
            title: 'An Array',
          },
        },
      }),
    ];

    const result = builder(schemas);
    // eslint-disable-next-line no-unused-expressions
    assertMarkdown(result)
      .contains('[Test Schema](./example.md)')
      .doesNotContain('[Test Schema](./example.md "Not much")');
  });

  describe('Readme Builder skips parts of the README', () => {
    let schemas;
    const readmeParts = (skipProperties) => build({ readme: true, skipProperties })(schemas)
      .children;

    before(async () => {
      schemas = await traverseSchemas('readme-1');
    });

    it('includes all parts by default', () => {
      assert.deepStrictEqual(
        readmeParts().filter(({ type }) => type === 'heading').map(({ children }) => children[0].value),
        ['README', 'Top-level Schemas', 'Other Schemas', 'Objects', 'Arrays', 'Version Note'],
      );
      assert.deepStrictEqual(readmeParts([]), readmeParts());
    });

    it('readmeheading leaves out only the title', () => {
      assert.deepStrictEqual(readmeParts(['readmeheading']), readmeParts().slice(1));
    });

    it('readmeother leaves out only the Other Schemas section', () => {
      const all = readmeParts();
      assert.deepStrictEqual(readmeParts(['readmeother']), [...all.slice(0, 3), ...all.slice(8)]);
    });

    it('readmeversion leaves out only the version note', () => {
      assert.deepStrictEqual(readmeParts(['readmeversion']), readmeParts().slice(0, 8));
    });

    it('all README skip values leave only the top-level schemas', () => {
      const { content } = writereadme({})(build({
        readme: true,
        skipProperties: ['readmeheading', 'readmeother', 'readmeversion'],
      })(schemas));
      assert.strictEqual(content, `## Top-level Schemas

* [Abstract](./abstract.md "This is an abstract schema") – \`https://example.com/schemas/abstract\`

* [Complex References](./complex.md "This is an example schema that uses types defined in other schemas") – \`https://example.com/schemas/complex\`

* [Simple](./simple.md "This is a very simple example of a JSON schema") – \`https://example.com/schemas/simple\`
`);
    });
  });
});
