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
import {
  assertMarkdown, findBrokenLinks, loadSchemas, serve,
} from './testUtils.js';
import { fetchSchemas, jsonschema2md } from '../lib/index.js';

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

    it('do not change the pages when parts of the README are skipped', async () => {
      const files = await readdirpPromise(path.resolve(examplesDir, 'schemas'), {
        fileFilter: (f) => f.path.endsWith('.schema.json'),
      });
      const pages = (skipProperties) => jsonschema2md(
        files.map(({ basename, fullPath }) => ({ fileName: basename, fullPath })),
        { includeReadme: true, skipProperties },
      ).markdown.map(({ fileName, content }) => [fileName, content]);

      assert.deepStrictEqual(pages(['readmeheading', 'readmeother', 'readmeversion']), pages([]));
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

  [
    ['another', path.resolve(__dirname, 'fixtures', 'arrays')],
    ['no', undefined],
  ].forEach(([name, schemaPath]) => it(`Public API with ${name} schemaPath links to the schemas written to schemaOut`, async () => {
    const schemas = await loadSchemas('readme-1');
    // the schemas are not in schemaPath, so they are written to schemaOut itself
    jsonschema2md(schemas, {
      schemaPath,
      outDir: 'tmp/docs',
      schemaOut: 'tmp/schemas',
      includeReadme: false,
      header: true,
    });
    const { broken } = await findBrokenLinks(path.resolve('tmp', 'docs'));
    const simple = await fs.readFile(path.resolve('tmp', 'docs', 'simple.md'), 'utf-8');

    assert.deepStrictEqual((await fs.readdir(path.resolve('tmp', 'schemas'))).sort(), [
      'abstract.schema.json', 'complex.schema.json', 'simple.schema.json',
    ]);
    assert.ok(simple.includes('](../schemas/simple.schema.json "open original schema")'));
    assert.deepStrictEqual(broken, []);
  }));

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
    assert.strictEqual(result.markdown.length, 27);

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

  it('Public API writes the README to readmePath, relative to the current directory', async () => {
    const schemasFiles = await loadSchemas('readme-1');
    const result = jsonschema2md(schemasFiles, {
      includeReadme: true,
      outDir: 'tmp/docs/schemas',
      readmePath: 'tmp/docs/index.md',
    });
    assert.strictEqual(result.readme.fileName, 'index.md');
    assert.strictEqual(result.readme.fullPath, path.resolve('tmp', 'docs', 'index.md'));
    assert.strictEqual(await fs.readFile(result.readme.fullPath, 'utf-8'), result.readme.content);
    assert.ok(!fs.existsSync(path.resolve('tmp', 'docs', 'schemas', 'README.md')));
    assertMarkdown(result.readme.markdownAst)
      .contains('[Abstract](schemas/abstract.md "This is an abstract schema")');
  });

  it('Public API names the README after readmePath without writing it if outDir is missing', async () => {
    const result = jsonschema2md(example, {
      includeReadme: true,
      readmePath: 'tmp/docs/index.md',
    });
    assert.strictEqual(result.readme.fileName, 'index.md');
    assert.strictEqual(result.readme.fullPath, undefined);
    assert.ok(!fs.existsSync(path.resolve('tmp', 'docs', 'index.md')));
    assert.match(result.readme.content, /\]\(\.\/definition\.md/);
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

    it('cannot be combined with outFile', () => {
      assert.throws(
        () => jsonschema2md(schemas, { layout: 'nested', outFile: 'tmp/one.md' }),
        /cannot be combined with single-file mode or an output file/,
      );
    });
  });

  describe('Public API with headingLevel', () => {
    const generate = (options) => jsonschema2md(example, { includeReadme: true, ...options });
    const depths = (node) => [
      ...(node.type === 'heading' ? [node.depth] : []),
      ...(node.children || []).flatMap(depths),
    ];

    it('moves every heading of pages and README down by the same number of levels', () => {
      const before = generate({});
      const after = generate({ headingLevel: 2 });
      assert.deepStrictEqual(generate({ headingLevel: 1 }).markdown, before.markdown);
      assert.deepStrictEqual(generate({ headingLevel: null }).markdown, before.markdown);
      [before.readme, ...before.markdown].forEach((page, i) => {
        const shifted = [after.readme, ...after.markdown][i];
        assert.deepStrictEqual(
          depths(shifted.markdownAst),
          depths(page.markdownAst).map((d) => d + 1),
        );
        assert.strictEqual(shifted.content, page.content.replace(/^#+ /gm, '#$&'));
      });
      assertMarkdown(after.readme.markdownAst)
        .matches(/^## README$/m)
        .matches(/^### Top-level Schemas$/m)
        .matches(/^#### Objects$/m);
    });

    it('does not move headings below level 6', () => {
      const result = generate({ headingLevel: 5 });
      assert.deepStrictEqual(depths(result.readme.markdownAst), [5, 6, 6, 6, 6, 6]);
      result.markdown.forEach(({ markdownAst }) => {
        assert.ok(depths(markdownAst).every((d) => d === 5 || d === 6));
      });
    });

    it('applies to single-file pages', () => {
      const result = generate({ singleFile: true, headingLevel: 2 });
      assertMarkdown(result.markdown[0].markdownAst)
        .matches(/^## Example API Properties$/m)
        .matches(/^### foo$/m)
        .matches(/^#### foo Type$/m);
    });

    it('rejects invalid heading levels', () => {
      [0, 7, 2.5, '2'].forEach((headingLevel) => {
        assert.throws(() => generate({ headingLevel }), /Invalid heading level/);
      });
    });
  });

  describe('Public API with customPropertiesRef', () => {
    const xdm = 'https://ns.adobe.com/xdm/common/extensible.schema.json#/definitions/@context';
    const marker = 'https://example.com/schemas/extensible#/definitions/custom';
    const missing = 'https://example.com/schemas/missing';

    // the "Custom Properties" fact of a schema that lists `ref` in its `allOf`
    const generate = (ref, options) => {
      const warnings = [];
      /* eslint-disable no-console */
      const { error } = console;
      console.error = (...args) => warnings.push(args.join(' '));
      try {
        const { markdown } = jsonschema2md({
          $id: 'https://example.com/schemas/custom',
          type: 'object',
          allOf: [{ $ref: ref }, { $ref: missing }],
        }, { header: true, ...options });
        const rows = markdown[0].content.split('\n').filter((line) => line.startsWith('|'));
        const [titles, , values] = rows.map((row) => row.split('|').map((cell) => cell.trim()));
        return { custom: values[titles.indexOf('Custom Properties')], warnings };
      } finally {
        console.error = error;
      }
      /* eslint-enable no-console */
    };

    it('allows custom properties with the $ref of Adobe XDM by default', () => {
      const { custom, warnings } = generate(xdm, {});
      assert.strictEqual(custom, 'Allowed');
      assert.ok(!warnings.some((warning) => warning.includes(xdm)), warnings.join('\n'));
      assert.ok(warnings.includes(`cannot resolve ${missing}`), warnings.join('\n'));
    });

    it('allows custom properties with the configured $refs only', () => {
      assert.strictEqual(generate(marker, { customPropertiesRef: marker }).custom, 'Allowed');
      assert.strictEqual(generate(marker, { customPropertiesRef: [xdm, marker] }).custom, 'Allowed');
      const { custom, warnings } = generate(xdm, { customPropertiesRef: marker });
      assert.strictEqual(custom, 'Forbidden');
      assert.ok(warnings.includes(`cannot resolve ${xdm}`), warnings.join('\n'));
    });

    it('does not report the configured $ref if it cannot be resolved', () => {
      const { warnings } = generate(marker, { customPropertiesRef: [marker] });
      assert.ok(!warnings.some((warning) => warning.includes(marker)), warnings.join('\n'));
      assert.ok(warnings.includes(`cannot resolve ${missing}`), warnings.join('\n'));
    });

    it('allows custom properties in no schema if empty', () => {
      ['', [], ['']].forEach((customPropertiesRef) => {
        const { custom, warnings } = generate(xdm, { customPropertiesRef });
        assert.strictEqual(custom, 'Forbidden');
        assert.ok(warnings.includes(`cannot resolve ${xdm}`), warnings.join('\n'));
      });
    });
  });

  describe('Public API with resolve', () => {
    const fixtures = 'test/fixtures/resolve';
    const inputs = ['main.schema.json', 'known.schema.json', 'other.schema.json']
      .map((fileName) => ({ fileName, fullPath: path.resolve(fixtures, 'input', fileName) }));
    const resolve = {
      'https://example.com/schemas/': `${fixtures}/schemas`,
      'https://example.com/schemas/special/special.schema.json': `${fixtures}/special/special.schema.json`,
      'https://example.com/input/': `${fixtures}/input/`,
    };

    const generate = (schema, options) => {
      const warnings = [];
      /* eslint-disable no-console */
      const { error } = console;
      console.error = (...args) => warnings.push(args.join(' '));
      try {
        const result = jsonschema2md(schema, { includeReadme: true, ...options });
        const pages = Object.fromEntries(result.markdown
          .map(({ fileName, content }) => [fileName, content]));
        return { result, pages, warnings };
      } finally {
        console.error = error;
      }
      /* eslint-enable no-console */
    };
    // the type of each property in the table of properties of a page
    const types = (page) => Object.fromEntries(page.split('\n')
      .filter((line) => /^\| \[\w+\]\(#\w+\)/.test(line))
      .map((row) => row.split('|').map((cell) => cell.trim()))
      .map(([, name, type]) => [name.replace(/^\[(\w+)\].*$/, '$1'), type]));

    it('loads the documents that $refs point to from the folders and files of the prefixes', () => {
      const { result, pages, warnings } = generate(inputs, { resolve });
      assert.deepStrictEqual(warnings, []);
      assert.deepStrictEqual(Object.keys(pages).sort(), [
        'files-items.md', 'files.md', 'header-definitions-bundled-known.md', 'header.md',
        'known.md', 'main.md', 'other.md', 'signature-properties-signer.md', 'signature.md',
        'special.md',
      ]);
      assert.deepStrictEqual(types(pages['main.md']), {
        // loaded from the folder of the prefix, and the documents it refers to as well
        header: '`object`',
        // the input that declares the `$id`, not the mapped file or a copy in the header
        known: '`string`',
        // the file of the longest prefix
        special: '`integer`',
        // the input file the prefix maps to, which has no `$id`
        other: '`boolean`',
      });
      assert.deepStrictEqual(types(pages['header.md']), {
        signature: '`object`',
        // from a YAML file
        files: '`array`',
      });
      // the documents are listed like the inputs
      assert.ok(result.readme.content.includes('* [Header](./header.md) – `https://example.com/schemas/header/v1/header.schema.json`'));
      // but only the inputs are written to `schemaOut`
      assert.deepStrictEqual(
        result.schema.map(({ fileName }) => fileName).sort(),
        inputs.map(({ fileName }) => fileName).sort(),
      );
    });

    it('accepts a list of <prefix>=<path> strings', () => {
      const { pages } = generate(inputs, { resolve });
      const list = generate(inputs, { resolve: Object.entries(resolve).map((entry) => entry.join('=')) });
      assert.deepStrictEqual(list.pages, pages);
      assert.deepStrictEqual(list.warnings, []);
    });

    it('leaves the output unchanged without prefixes', () => {
      const { pages, warnings } = generate(inputs, {});
      assert.deepStrictEqual(Object.keys(pages).sort(), [
        'known.md', 'main-properties-header.md', 'main-properties-other.md',
        'main-properties-special.md', 'main.md', 'other.md',
      ]);
      assert.ok(warnings.includes('cannot resolve header/v1/header.schema.json'), warnings.join('\n'));
      [[], {}, undefined].forEach((none) => {
        assert.deepStrictEqual(generate(inputs, { resolve: none }), generate(inputs, {}));
      });
    });

    it('reports documents it cannot load', () => {
      const { pages, warnings } = generate({
        $id: 'https://example.com/schemas/missing/main.schema.json',
        properties: { missing: { $ref: 'missing.schema.json' } },
      }, { resolve });
      assert.deepStrictEqual(Object.keys(pages), ['definition.md', 'definition-properties-missing.md']);
      assert.match(warnings[0], /^cannot load https:\/\/example\.com\/schemas\/missing\/missing\.schema\.json: .*ENOENT/);
      assert.ok(warnings.includes('cannot resolve missing.schema.json'), warnings.join('\n'));
    });

    it('reports documents that are not schema objects', () => {
      const { warnings } = generate({
        $id: 'https://example.com/schemas/main.schema.json',
        properties: { list: { $ref: 'list.json' } },
      }, { resolve });
      assert.ok(warnings.includes('cannot load https://example.com/schemas/list.json: not a JSON Schema object'), warnings.join('\n'));
      assert.ok(warnings.includes('cannot resolve list.json'), warnings.join('\n'));
    });

    it('does not load the meta-schema of $schema', () => {
      const { pages, warnings } = generate({
        $schema: 'http://json-schema.org/draft-07/schema#',
        $id: 'https://example.com/schemas/draft-07.schema.json',
        type: 'object',
      }, { resolve: { 'http://json-schema.org/': `${fixtures}/schemas` } });
      assert.deepStrictEqual(Object.keys(pages), ['definition.md']);
      assert.deepStrictEqual(warnings, []);
    });

    [
      [{ 'schemas/': 'schemas/' }, /"schemas\/", which is not an absolute URI/],
      [['urn:example:schemas/'], /which is not an http\(s\) URL/],
      [{ 'file:///schemas/': '' }, /which is not an http\(s\) URL/],
      [{ 'https://example.com/schemas/': 'https://' }, /which is not a valid URL/],
      [{ 'https://example.com/schemas/': 'ftp://example.org/schemas/' }, /neither a local path nor an http\(s\) URL/],
      [{ 'https://example.com/schemas/': 42 }, /neither a path nor a URL/],
    ].forEach(([invalid, message]) => it(`rejects ${JSON.stringify(invalid)}`, () => {
      assert.throws(() => jsonschema2md(inputs, { resolve: invalid }), message);
    }));

    describe('fetching schemas', () => {
      let server;
      let base;
      const yaml = { 'content-type': 'application/yaml' };
      const json = { 'content-type': 'application/schema+json' };

      before(async () => {
        server = await serve((url) => ({
          // like the 2019-09 meta-schema and its vocabularies
          '/draft/schema': [200, json, JSON.stringify({
            $schema: `${url}/not-a-reference`,
            $id: `${url}/draft/schema`,
            title: 'Draft Meta-Schema',
            allOf: [{ $ref: 'meta/core' }, { $ref: 'meta/data' }],
            type: ['object', 'boolean'],
          })],
          '/draft/meta/core': [200, json, JSON.stringify({
            $id: `${url}/draft/meta/core`,
            title: 'Core Vocabulary',
            type: 'object',
            properties: { $id: { type: 'string' }, $comment: true },
          })],
          // YAML by content type, without `$id`
          '/draft/meta/data': [200, yaml, 'title: Data Vocabulary\ntype: object\nproperties:\n  title:\n    type: string\n'],
          '/mirror/one.json': [200, {}, JSON.stringify({
            title: 'One', type: 'object', properties: { two: { $ref: 'two.yaml' } },
          })],
          // YAML by extension
          '/mirror/two.yaml': [200, { 'content-type': 'text/plain' }, 'title: Two\ntype: integer\n'],
          '/moved.json': [301, { location: '/target.json' }, ''],
          '/target.json': [200, json, JSON.stringify({ title: 'Target', type: 'string' })],
          '/list.json': [200, json, '[1, 2]'],
          '/broken.json': [200, json, '{ "title": '],
          '/names/a%20b.json': [200, json, JSON.stringify({ title: 'Spaced', type: 'string' })],
          '/names/c%zz.json': [200, json, JSON.stringify({ title: 'Escaped', type: 'string' })],
          '/': [200, json, JSON.stringify({ title: 'Root', type: 'string' })],
        }));
        ({ base } = server);
      });

      after(() => server.close());

      beforeEach(() => {
        server.requests.length = 0;
      });

      // the meta-schema of #178, with a remote $ref
      const custom = () => ({
        $schema: 'https://json-schema.org/draft/2019-09/schema',
        $id: 'https://example.com/custom.schema.json',
        title: 'Custom Meta-Schema',
        allOf: [
          { properties: { extra: { type: 'string' } } },
          { $ref: `${base}/draft/schema` },
        ],
      });

      const contains = (page, ...texts) => texts
        .forEach((text) => assert.ok(page.includes(text), page));

      const fetching = async (schema, options) => {
        const warnings = [];
        /* eslint-disable no-console */
        const { error } = console;
        console.error = (...args) => warnings.push(args.join(' '));
        try {
          return { fetched: await fetchSchemas(schema, options), warnings };
        } finally {
          console.error = error;
        }
        /* eslint-enable no-console */
      };

      it('fetches the schemas that $refs point to under a prefix, and those they refer to', async () => {
        const options = { resolve: [base] };
        const { fetched, warnings } = await fetching(custom(), options);
        assert.deepStrictEqual(warnings, []);
        assert.deepStrictEqual(Object.keys(fetched).sort(), [
          `${base}/draft/meta/core`, `${base}/draft/meta/data`, `${base}/draft/schema`,
        ]);
        assert.deepStrictEqual(server.requests.sort(), ['/draft/meta/core', '/draft/meta/data', '/draft/schema']);

        const generated = generate(custom(), { ...options, fetched, header: true });
        assert.deepStrictEqual(generated.warnings, []);
        assert.deepStrictEqual(Object.keys(generated.pages).sort(), [
          'core-properties-id.md', 'core.md', 'data-properties-title.md', 'data.md',
          'definition-allof-0-properties-extra.md', 'definition-allof-0.md', 'definition.md', 'schema.md',
        ]);
        contains(generated.pages['definition.md'], '* [Draft Meta-Schema](schema.md "check type definition")');
        contains(generated.pages['core.md'], `[core](${base}/draft/meta/core "open original schema")`, '| [$comment](#comment) | Not specified | Optional | cannot be null | `true`');
        contains(generated.pages['data.md'], `[data](${base}/draft/meta/data "open original schema")`);
        assert.ok(generated.result.readme.content.includes(`* [Draft Meta-Schema](./schema.md) – \`${base}/draft/schema\``));
        assert.deepStrictEqual(generated.result.schema.map(({ fileName }) => fileName), ['definition.schema.json']);
        // documenting fetches nothing, and does not change the fetched schemas
        const copy = structuredClone(fetched);
        const again = generate(custom(), { ...options, fetched, header: true });
        assert.deepStrictEqual(again.pages, generated.pages);
        assert.deepStrictEqual(fetched, copy);
        assert.strictEqual(server.requests.length, 3);
      });

      it('fetches from the URL of a prefix, and follows redirects', async () => {
        const schema = {
          $id: 'https://example.com/main.schema.json',
          type: 'object',
          properties: {
            one: { $ref: 'https://schemas.example.org/one.json' },
            moved: { $ref: `${base}/moved.json` },
          },
        };
        const options = { resolve: [`https://schemas.example.org/=${base}/mirror`, `${base}/=`] };
        const { fetched, warnings } = await fetching(schema, options);
        assert.deepStrictEqual(warnings, []);
        assert.deepStrictEqual(server.requests.sort(), ['/mirror/one.json', '/mirror/two.yaml', '/moved.json', '/target.json']);

        const { pages } = generate(schema, { ...options, fetched, header: true });
        assert.deepStrictEqual(types(pages['definition.md']), { one: '`object`', moved: '`string`' });
        assert.deepStrictEqual(types(pages['one.md']), { two: '`integer`' });
        contains(pages['one.md'], `[one.json](${base}/mirror/one.json "open original schema")`);
      });

      it('loads files and fetches schemas under the longest prefix, and in the files', async () => {
        const schema = {
          $id: 'https://example.com/main.schema.json',
          type: 'object',
          properties: {
            remote: { $ref: 'https://example.com/schemas/remote.schema.json' },
            meta: { $ref: `${base}/draft/schema` },
          },
        };
        const options = {
          resolve: {
            ...resolve,
            'https://schemas.example.org/': `${base}/mirror/`,
            [base]: '',
            [`${base}/draft/meta/core`]: `${fixtures}/special/special.schema.json`,
          },
        };
        const { fetched, warnings } = await fetching(schema, options);
        assert.deepStrictEqual(warnings, []);
        assert.deepStrictEqual(server.requests.sort(), ['/draft/meta/data', '/draft/schema', '/mirror/one.json', '/mirror/two.yaml']);

        const { pages } = generate(schema, { ...options, fetched });
        assert.deepStrictEqual(types(pages['remote.md']), { one: '`object`' });
        assert.deepStrictEqual(types(pages['one.md']), { two: '`integer`' });
        contains(pages['schema.md'], '* [Special](special.md "check type definition")', '* [Data Vocabulary](data.md "check type definition")');
      });

      it('does not fetch the schemas of known URIs', async () => {
        const core = { $id: `${base}/draft/meta/core`, title: 'Local Core', type: 'object' };
        const schemas = [
          { fileName: 'custom.schema.json', content: custom() },
          { fileName: 'core.schema.json', content: core },
        ];
        const { fetched } = await fetching(schemas, { resolve: [base] });
        assert.deepStrictEqual(server.requests.sort(), ['/draft/meta/data', '/draft/schema']);
        const { pages } = generate(schemas, { resolve: [base], fetched });
        contains(pages['schema.md'], '* [Local Core](core.md "check type definition")');
      });

      it('names fetched schemas after the last segment of their URL, or the host', async () => {
        const schema = {
          $id: 'https://example.com/main.schema.json',
          type: 'object',
          properties: {
            spaced: { $ref: `${base}/names/a%20b.json` },
            escaped: { $ref: `${base}/names/c%zz.json` },
            root: { $ref: `${base}/` },
          },
        };
        const options = { resolve: [base] };
        const { fetched } = await fetching(schema, options);
        const { pages } = generate(schema, { ...options, fetched, header: true });
        assert.deepStrictEqual(Object.keys(pages).sort(), ['127.md', 'a-b.md', 'czz.md', 'definition.md']);
        contains(pages['a-b.md'], `[a b.json](${base}/names/a%20b.json "open original schema")`);
        contains(pages['czz.md'], `[c%zz.json](${base}/names/c%zz.json "open original schema")`);
        contains(pages['127.md'], `[127.0.0.1](${base}/ "open original schema")`);
      });

      it('reports schemas it cannot fetch, once each', async () => {
        const down = await serve(() => ({}));
        await down.close();
        const schema = {
          $id: 'https://example.com/main.schema.json',
          type: 'object',
          properties: {
            missing: { $ref: `${base}/missing.json` },
            again: { $ref: `${base}/missing.json#/definitions/again` },
            list: { $ref: `${base}/list.json` },
            broken: { $ref: `${base}/broken.json` },
            down: { $ref: 'https://down.example.org/down.json' },
          },
        };
        const options = { resolve: [base, `https://down.example.org/=${down.base}`] };
        const { fetched, warnings } = await fetching(schema, options);
        assert.deepStrictEqual(fetched, {});
        assert.deepStrictEqual(server.requests.sort(), ['/broken.json', '/list.json', '/missing.json']);
        assert.deepStrictEqual(warnings.slice(0, 3).sort(), [
          `cannot load ${base}/list.json: not a JSON Schema object`,
          `cannot load ${base}/missing.json: HTTP 404`,
          `cannot load ${down.base}/down.json: ECONNREFUSED`,
        ].sort());
        assert.match(warnings[3], new RegExp(`^cannot load ${base}/broken\\.json: .*JSON`));
        assert.strictEqual(warnings.length, 4);

        // the references are reported like the others that cannot be resolved
        const generated = generate(schema, { ...options, fetched });
        assert.ok(generated.warnings.includes(`cannot resolve ${base}/missing.json`), generated.warnings.join('\n'));
        assert.ok(generated.warnings.includes('cannot resolve https://down.example.org/down.json'), generated.warnings.join('\n'));
        assert.ok(!generated.warnings.some((warning) => warning.startsWith('cannot load')), generated.warnings.join('\n'));
      });

      it('fetches nothing without prefixes with URLs, or before documenting', async () => {
        assert.deepStrictEqual(await fetchSchemas(custom()), {});
        assert.deepStrictEqual(await fetchSchemas(custom(), { resolve }), {});
        const { pages, warnings } = generate(custom(), { resolve: [base] });
        assert.deepStrictEqual(Object.keys(pages).sort(), [
          'definition-allof-0-properties-extra.md', 'definition-allof-0.md', 'definition-allof-1.md', 'definition.md',
        ]);
        assert.ok(warnings.includes(`cannot resolve ${base}/draft/schema`), warnings.join('\n'));
        assert.deepStrictEqual(server.requests, []);
      });
    });
  });

  it('Public API with outFile writes the page of the only top-level schema to that file', async () => {
    const outFile = path.resolve(__dirname, '..', 'tmp', 'docs', 'api.md');
    const result = jsonschema2md(example, {
      outFile,
      includeReadme: true,
    });
    assert.strictEqual(result.readme, undefined);
    assert.strictEqual(result.markdown.length, 1);
    assert.strictEqual(result.markdown[0].fileName, 'api.md');
    assert.strictEqual(result.markdown[0].fullPath, outFile);
    assert.deepStrictEqual(await fs.readdir(path.dirname(outFile)), ['api.md']);
    assert.strictEqual(await fs.readFile(outFile, 'utf-8'), result.markdown[0].content);
    assertMarkdown(result.markdown[0].markdownAst)
      .contains('## foo')
      .contains('## bar');
  });

  it('Public API with outFile fails for more than one top-level schema', async () => {
    const schemasFiles = await loadSchemas('readme-1');
    const outFile = path.resolve(__dirname, '..', 'tmp', 'readme.md');
    const schemaOut = path.resolve(__dirname, '..', 'tmp', 'schemas');
    assert.throws(
      () => jsonschema2md(schemasFiles, { outFile, schemaOut }),
      { message: `Found 3 top-level schemas, but the output file ${outFile} can only hold one. Use an output directory instead.` },
    );
    assert.ok(!fs.existsSync(outFile));
    assert.ok(!fs.existsSync(schemaOut));
  });

  it('Public API names the YAML file that cannot be parsed', async () => {
    // .YML: YAML files are recognized regardless of the case of their extension
    const fullPath = path.resolve(__dirname, '..', 'tmp', 'broken.schema.YML');
    await fs.outputFile(fullPath, 'title: Broken\ntitle: Twice\n');
    assert.throws(
      () => jsonschema2md([{ fileName: 'broken.schema.YML', fullPath }], { includeReadme: false }),
      (e) => e.message.startsWith(`${fullPath}: duplicated mapping key`),
    );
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

  it('generates the same pages with and without README for local $refs', () => {
    const schema = () => ({
      $id: 'https://example.com/extending',
      definitions: {
        third: { type: 'object', properties: { c: { type: 'string' } } },
      },
      allOf: [{ $ref: '#/definitions/third' }],
    });
    const pages = (includeReadme) => jsonschema2md(schema(), { includeReadme }).markdown
      .filter(({ fileName }) => fileName !== 'README.md')
      .map(({ fileName, content }) => [fileName, content]);

    const withReadme = pages(true);
    assert.deepStrictEqual(withReadme, pages(false));
    const [, third] = withReadme.find(([fileName]) => fileName === 'definition-definitions-third.md');
    assert.ok(third.includes('https://example.com/extending#/definitions/third'));
  });
});
