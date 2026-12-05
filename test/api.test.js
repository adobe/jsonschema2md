/*
 * Copyright 2021 Adobe. All rights reserved.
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
import fs from 'fs-extra';
import path from 'path';
import { readdirpPromise } from 'readdirp';
import { fileURLToPath } from 'url';
import { assertMarkdown, loadSchemas } from './testUtils.js';
import { jsonschema2md } from '../lib/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const example = fs.readJSONSync(path.resolve(__dirname, './fixtures/example/api.schema.json'));

describe('Testing Public API', () => {
  for (const keyword of ['oneOf', 'anyOf', 'allOf']) {
    it(`keeps local reference links stable inside ${keyword}`, () => {
      const result = jsonschema2md({
        $id: '/',
        $defs: {
          sample: { type: 'object', properties: { value: { type: 'string' } } },
        },
        properties: {
          choice: { [keyword]: [{ $ref: '#/$defs/sample' }, { type: 'object' }] },
        },
      }, { includeReadme: false });
      const names = new Set(result.markdown.map(({ fileName }) => fileName));
      let checked = 0;
      function checkLinks(node) {
        if (node.type === 'link' && node.url.endsWith('.md')) {
          assert.ok(names.has(node.url.replace(/^\.\//, '')), `Missing page: ${node.url}`);
          checked += 1;
        }
        (node.children || []).forEach(checkLinks);
      }
      result.markdown.forEach(({ markdownAst }) => checkLinks(markdownAst));

      assert.ok(checked > 0);
    });
  }

  [false, true].forEach((reverse) => {
    it(`links to generated pages for referenced schema IDs (reverse=${reverse})`, () => {
      const schemas = [{
        fileName: 'bar.schema.json',
        content: {
          $id: 'https://example.org/bar',
          type: 'object',
          properties: { moo: { type: 'string' } },
        },
      }, {
        fileName: 'foo.schema.json',
        content: {
          $id: 'https://example.org/foo',
          type: 'object',
          properties: { bar: { $ref: 'https://example.org/bar' } },
        },
      }];
      const result = jsonschema2md(reverse ? schemas.reverse() : schemas, {
        includeReadme: true,
      });
      const files = new Set(result.markdown.map(({ fileName }) => fileName));
      const checkLinks = (node) => {
        if (node.type === 'link' && node.url.endsWith('.md')) {
          assert.ok(files.has(node.url.replace(/^\.\//, '')), `Missing page: ${node.url}`);
        }
        (node.children || []).forEach(checkLinks);
      };
      [...result.markdown, result.readme].forEach(({ markdownAst }) => checkLinks(markdownAst));
      const foo = result.markdown.find(({ fileName }) => fileName === 'foo.md');
      assert.match(foo.content, /\[Details\]\(bar\.md\)/);
    });
  });

  describe('README links of the examples', () => {
    const examplesDir = path.resolve(__dirname, '..', 'examples');

    it('only link to generated pages', async () => {
      const files = await readdirpPromise(path.resolve(examplesDir, 'schemas'), {
        fileFilter: (f) => f.path.endsWith('.schema.json'),
      });
      const result = jsonschema2md(
        files.map(({ basename, fullPath }) => ({ fileName: basename, fullPath })),
        { includeReadme: true },
      );
      const pages = new Set(result.markdown.map(({ fileName }) => fileName));
      const links = [];
      const collectLinks = (node) => {
        if (node.type === 'link' && node.url.endsWith('.md')) {
          links.push(node.url.replace(/^\.\//, ''));
        }
        (node.children || []).forEach(collectLinks);
      };
      collectLinks(result.readme.markdownAst);

      assert.ok(links.length > 0);
      assert.deepStrictEqual(links.filter((link) => !pages.has(link)), []);
      // $ref'd schemas are documented on the referenced page, not listed again
      assert.ok(!result.readme.content.includes('simple#/properties/refnamed'));
    });

    it('only link to existing pages in the checked-in docs', async () => {
      const docsDir = path.resolve(examplesDir, 'docs');
      const readme = await fs.readFile(path.resolve(docsDir, 'README.md'), 'utf-8');
      const links = [...readme.matchAll(/\]\(\.\/([^\s)]+\.md)/g)].map(([, link]) => link);
      const missing = links.filter((link) => !fs.existsSync(path.resolve(docsDir, link)));

      assert.ok(links.length > 0);
      assert.deepStrictEqual(missing, []);
    });
  });

  it('renders local references in schemas without $id like schemas with $id', () => {
    const createSchema = (extra = {}) => ({
      ...extra,
      definitions: {
        ItemLink: { type: 'object', properties: { class: { type: 'string' } } },
      },
      properties: {
        items: { type: 'array', items: { anyOf: [{ $ref: '#/definitions/ItemLink' }] } },
      },
    });
    const links = ({ markdown }) => markdown.flatMap(({ fileName, markdownAst }) => {
      const found = [];
      const collect = (node) => {
        if (node.type === 'link' && node.url.endsWith('.md')) {
          found.push(`${fileName} -> ${node.url}`);
        }
        (node.children || []).forEach(collect);
      };
      collect(markdownAst);
      return found;
    }).sort();

    const withoutId = jsonschema2md(createSchema(), { includeReadme: false });
    const withId = jsonschema2md(createSchema({ $id: 'https://example.com/item' }), { includeReadme: false });

    assert.deepStrictEqual(links(withoutId), links(withId));
    assert.ok(links(withoutId).includes('definition-properties-items-items.md -> definition-definitions-itemlink.md'));
  });

  beforeEach(async () => {
    try {
      await fs.rm(path.resolve(__dirname, '..', 'tmp'), { recursive: true });
    } catch {
      console.log('leaving tmp dir dirty');
    }
  });

  afterEach(async () => {
    try {
      await fs.rm(path.resolve(__dirname, '..', 'tmp'), { recursive: true });
    } catch {
      console.log('leaving tmp dir dirty');
    }
  });

  it('Public API processes multiple schemas with full path', async () => {
    const schemasFiles = await loadSchemas('readme-1');
    const result = jsonschema2md(schemasFiles, {
      links: { abstract: 'fooabstract.html' },
      header: true,
      includeReadme: true,
    });
    // console.log('done!', res);
    assert(result === Object(result));
    assert.ok(result.readme.content);
    assertMarkdown(result.readme.markdownAst)
      .contains('# README')
      .contains('The schemas linked above')
      .fuzzy`# README

## Top-level Schemas

* [Abstract](./abstract.md "This is an abstract schema") – \`https://example.com/schemas/abstract\`

* [Complex References](./complex.md "This is an example schema that uses types defined in other schemas") – \`https://example.com/schemas/complex\`

* [Simple](./simple.md "This is a very simple example of a JSON schema") – \`https://example.com/schemas/simple\`

## Other Schemas

### Objects

* [definitionnamed](./complex-definitions-definitionnamed.md) – \`https://example.com/schemas/complex#/definitions/definitionnamed\`

* [first](./abstract-defs-first.md) – \`https://example.com/schemas/abstract#/$defs/first\`

* [refnestedobj](./complex-properties-refnestedobj.md) – \`https://example.com/schemas/complex#/properties/refnestedobj\`

* [refobj](./complex-properties-refobj.md) – \`https://example.com/schemas/complex#/properties/refobj\`

* [refobj](./complex-properties-refnestedobj-properties-refobj.md) – \`https://example.com/schemas/complex#/properties/refnestedobj/properties/refobj\`

* [second](./abstract-defs-second.md) – \`https://example.com/schemas/abstract#/$defs/second\`

### Arrays



## Version Note

The schemas linked above follow the JSON Schema Spec version: \`http://json-schema.org/draft-06/schema#\`
`;
    assert.strictEqual(result.markdown.length, 27);
  });

  it('Public API processes multiple schemas with content', async () => {
    const schemasFiles = await loadSchemas('readme-1');
    const schemas = schemasFiles.map(({ fileName, fullPath }) => ({
      fileName,
      content: fs.readJSONSync(fullPath),
    }));

    const result = jsonschema2md(schemas, {
      schemaPath: path.resolve(__dirname, 'fixtures/readme-1'),
      outDir: 'tmp',
      schemaOut: 'tmp',
      includeReadme: true,
    });
    const readme = await fs.stat(path.resolve(__dirname, '..', 'tmp', 'README.md'));
    assert.ok(readme.isFile());
    assert.notStrictEqual(readme.size, 0);
    assert.ok(result.readme.content);
    assertMarkdown(result.readme.markdownAst)
      .contains('# README')
      .contains('The schemas linked above');
    assert.strictEqual(result.schema.length, 3);
    assert.strictEqual(result.markdown.length, 27);
  });

  /**
   * When running with no `outDir` and no `schemaOut`, links to JSON Schema
   * should use `fullPath`, even if it can't be resolved.
   */
  it('Public API with non-existent schema path works', async () => {
    const schemasFiles = await loadSchemas('readme-1');
    const schemas = schemasFiles.map(({ fileName, fullPath }) => ({
      fileName: path.posix.join('/my-custom-path-to-schema', fileName),
      content: fs.readJSONSync(fullPath),
    }));

    const result = jsonschema2md(schemas, {
      // don't output anything
      header: true,
    });
    assert.strictEqual(result.readme, undefined);
    assert.strictEqual(result.schema.length, 3);
    assert.strictEqual(result.markdown.length, 28);

    assertMarkdown(result.markdown.find(({ fileName }) => fileName === 'simple.md').markdownAst)
      .contains('[simple.schema.json](/my-custom-path-to-schema/simple.schema.json "open original schema")');
  });

  it('Public API processes from single schema', async () => {
    const result = jsonschema2md(example, {
      includeReadme: true,
      outDir: 'tmp',
      metadata: {
        key: 'value',
      },
    });
    // console.log('done!', result);
    assert(result === Object(result));
    assert.ok(result.readme.content);
    assertMarkdown(result.readme.markdownAst)
      .contains('# README')
      .matches(/Top-level Schemas/)
      .contains('https://example.com/schemas/example-api');
    assert.strictEqual(result.markdown.length, 7);
    assertMarkdown(result.markdown[0].markdownAst)
      .contains('# Example API Properties')
      .contains('## foo')
      .contains('## bar')
      .contains('## baz')
      .contains('properties within properties')
      .contains('## examples');
  });

  it('Public API with singleFile generates one markdown per top-level schema', async () => {
    const result = jsonschema2md(example, {
      includeReadme: false,
      singleFile: true,
    });
    assert.strictEqual(result.markdown.length, 1);
    assertMarkdown(result.markdown[0].markdownAst)
      .contains('## foo')
      .contains('## bar')
      .doesNotContain('defined in:')
      .doesNotContain('Defined by');
  });

  it('Public API with singleFile filters child schemas from multi-schema input', async () => {
    const schemasFiles = await loadSchemas('readme-1');
    const result = jsonschema2md(schemasFiles, {
      includeReadme: false,
      singleFile: true,
    });
    // readme-1 has 3 top-level schemas (abstract, complex, simple)
    // without singleFile it produces 31 markdown files for all nested properties
    assert.strictEqual(result.markdown.length, 3);
    result.markdown.forEach(({ markdownAst }) => {
      assertMarkdown(markdownAst)
        .doesNotContain('Defined by')
        .doesNotContain('defined in:');
    });
  });

  it('Public API with singleFile preserves property content', async () => {
    const result = jsonschema2md(example, {
      includeReadme: false,
      singleFile: true,
    });
    // All property sections should still be present in the single file
    assertMarkdown(result.markdown[0].markdownAst)
      .contains('## foo')
      .contains('## bar')
      .contains('## baz')
      .contains('## examples')
      .contains('A simple string.');
  });

  describe('nested layout', () => {
    const schemas = [{
      fileName: 'order.schema.json',
      content: {
        $id: 'https://example.com/order',
        type: 'object',
        properties: {
          items: {
            type: 'array',
            items: { type: 'object', properties: { buyer: { $ref: 'https://example.com/customer' } } },
          },
          address: { $ref: 'https://example.com/customer#/definitions/address' },
          first: { title: 'Note', type: 'string' },
          second: { title: 'Note', type: 'string' },
        },
      },
    }, {
      fileName: 'customer.schema.json',
      content: {
        $id: 'https://example.com/customer',
        type: 'object',
        properties: { name: { type: 'string' } },
        additionalProperties: { type: 'string' },
        definitions: {
          address: {
            $id: 'https://example.com/address',
            type: 'object',
            properties: { street: { type: 'string' } },
          },
        },
      },
    }];
    const fileNames = ({ markdown }) => markdown.map(({ fileName }) => fileName).sort();

    it('puts the pages of sub-schemas into a folder per top-level schema', () => {
      const result = jsonschema2md(schemas, { includeReadme: true, layout: 'nested' });

      assert.deepStrictEqual(fileNames(result), [
        'customer.md',
        'customer/additionalproperties.md',
        'customer/definitions-address-properties-street.md',
        'customer/definitions-address.md',
        'customer/properties-name.md',
        'order.md',
        'order/properties-items-items.md',
        'order/properties-items.md',
        'order/properties-note-1.md',
        'order/properties-note.md',
      ]);
      // the same pages as in the flat layout
      assert.deepStrictEqual(
        fileNames(jsonschema2md(schemas, { includeReadme: true })),
        fileNames(result).map((fileName) => fileName.replace('/', '-')).sort(),
      );
    });

    it('links pages relative to the folder of the linking page', () => {
      const result = jsonschema2md(schemas, { includeReadme: true, layout: 'nested' });
      const pages = result.markdown.map(({ fileName }) => fileName);
      const content = (name) => result.markdown.find(({ fileName }) => fileName === name).content;

      assert.match(content('order.md'), /\]\(order\/properties-items\.md[ )]/);
      assert.match(content('order.md'), /\]\(customer\/definitions-address\.md[ )]/);
      assert.match(content('customer.md'), /\]\(customer\/additionalproperties\.md[ )]/);
      assert.match(content('order/properties-items.md'), /\]\(properties-items-items\.md[ )]/);
      assert.match(content('order/properties-items-items.md'), /\]\(\.\.\/customer\.md[ )]/);
      assert.match(result.readme.content, /\]\(\.\/order\/properties-items\.md[ )]/);

      const links = [result.readme, ...result.markdown].flatMap(({ fileName, markdownAst }) => {
        const found = [];
        const collect = (node) => {
          if (node.type === 'link' && node.url.endsWith('.md')) {
            found.push(path.posix.join(path.posix.dirname(fileName), node.url));
          }
          (node.children || []).forEach(collect);
        };
        collect(markdownAst);
        return found;
      });
      assert.ok(links.length > 20);
      assert.deepStrictEqual(links.filter((link) => !pages.includes(link)), []);
    });

    it('makes relative --link-* links work from sub-pages', () => {
      const result = jsonschema2md(schemas, {
        includeReadme: false,
        header: true,
        layout: 'nested',
        links: { abstract: 'glossary.md#abstract', status: 'https://example.com/status' },
      });
      const content = (name) => result.markdown.find(({ fileName }) => fileName === name).content;

      assert.match(content('order.md'), /\| \[Abstract\]\(glossary\.md#abstract /);
      assert.match(content('order/properties-items.md'), /\| \[Abstract\]\(\.\.\/glossary\.md#abstract /);
      assert.match(content('order/properties-items.md'), /\[Status\]\(https:\/\/example\.com\/status /);
    });

    it('keeps a page in the output directory if its name in the folder would be empty', () => {
      const result = jsonschema2md({
        type: 'array',
        items: { title: '???', type: 'object', properties: { a: { type: 'string' } } },
      }, { includeReadme: false, layout: 'nested' });
      const items = result.markdown.find(({ fileName }) => fileName === 'definition-.md');

      assert.deepStrictEqual(fileNames(result), ['definition-.md', 'definition.md', 'definition/-properties-a.md']);
      assert.match(items.content, /\]\(definition\/-properties-a\.md[ )]/);
    });

    it('cannot be combined with singleFile', () => {
      assert.throws(
        () => jsonschema2md(schemas, { layout: 'nested', singleFile: true }),
        /cannot be combined with single-file mode/,
      );
    });
  });

  it('Public API with invalid schema', async () => {
    try {
      jsonschema2md('test', {
        outDir: 'tmp',
        includeReadme: true,
      });
    } catch (e) {
      assert.strictEqual(e.message, 'Input is not valid. Provide JSON schema either as Object or Array.');
    }
  });

  it('Public API with unsupported output directory', async () => {
    if (process.platform === 'win32') {
      // give up
      return;
    }
    const outDir = path.resolve(__dirname, '..', 'tmp');
    await fs.ensureDir(outDir);

    await fs.chmod(outDir, 0o400);
    await jsonschema2md(example, {
      outDir,
      includeReadme: true,
    });
    const files = await fs.readdir(outDir);
    assert.strictEqual(files.length, 0);
  });

  it('generates markdown quickly for many $refs to an array schema of $refs (#251)', function test() {
    // used to hang in "generating markdown"
    this.timeout(2000);
    const names = ['extends', 'extends2', 'extends3', 'extends4', 'extends5'];
    const result = jsonschema2md([{
      fileName: 'A.json',
      content: {
        $id: 'https://foo.bar/A',
        $schema: 'http://json-schema.org/draft-07/schema#',
        type: 'object',
        properties: Object.fromEntries(names.map((name) => [name, {
          type: 'array',
          items: { $ref: 'https://foo.bar/B' },
        }])),
      },
    }, {
      fileName: 'B.json',
      content: {
        $id: 'https://foo.bar/B',
        $schema: 'http://json-schema.org/draft-07/schema#',
        type: 'array',
        items: { $ref: 'https://foo.bar/C' },
      },
    }, {
      fileName: 'C.json',
      content: {
        $id: 'https://foo.bar/C',
        $schema: 'http://json-schema.org/draft-07/schema#',
        type: 'string',
      },
    }], { includeReadme: false });

    const a = result.markdown.find(({ fileName }) => fileName === 'a.md');
    assert.strictEqual(a.content.match(/Type: `string\[\]\[\]`/g).length, names.length);
  });

  it('generates markdown quickly for long chains of $refs to array schemas (#234)', function test() {
    // used to take exponential time in the length of the chain
    this.timeout(2000);
    const depth = 22;
    const result = jsonschema2md(Array.from({ length: depth }, (_, i) => ({
      fileName: `level${i}.schema.json`,
      content: {
        $id: `https://example.com/level${i}`,
        title: `Level ${i}`,
        type: 'array',
        items: i + 1 < depth ? { $ref: `https://example.com/level${i + 1}` } : { type: 'string' },
      },
    })), { includeReadme: false });

    assert.strictEqual(result.markdown.filter(({ fileName }) => /^level\d+\.md$/.test(fileName)).length, depth);
  });
});
