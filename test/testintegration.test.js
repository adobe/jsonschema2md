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
import { spawnSync } from 'child_process';
import fs from 'fs-extra';
import * as yaml from 'js-yaml';
import path from 'path';
import { fileURLToPath } from 'url';
import { main } from '../lib/index.js';
import { findBrokenLinks, serve } from './testUtils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const { AssertionError } = assert;

describe('Integration Test', () => {
  let oldargs = [];
  let oldexit;

  beforeEach(async () => {
    oldargs = process.argv;
    oldexit = process.exit;
    try {
      await fs.rm(path.resolve(__dirname, '..', 'tmp'), { recursive: true });
    } catch {
      console.log('leaving tmp dir dirty');
    }
  });

  afterEach(async () => {
    process.argv = oldargs;
    process.exit = oldexit;
    try {
      await fs.rm(path.resolve(__dirname, '..', 'tmp'), { recursive: true });
    } catch {
      console.log('leaving tmp dir dirty');
    }
  });

  it.skip('CLI needs arguments to run', async (done) => {
    process.exit = () => {
      done();
      throw new Error('Intercepted Exit');
    };

    try {
      console.log('running main');
      await main();
      assert.fail('CLI called without args should exit');
    } catch (e) {
      console.log('caught', e);
      if (e instanceof AssertionError) {
        throw e;
      }
      assert.equal(e.message, 'Intercepted Exit');
    }
  });

  ['arrays', 'cyclic'].forEach((dir) => it(`CLI processes ${dir} directory`, async () => {
    const res = await main((`jsonschema2md -d test/fixtures/${dir} -o tmp -x tmp -m input1=test1 -m input2=test2`).split(' '));
    console.log('done!', res);
    const readme = await fs.stat(path.resolve(__dirname, '..', 'tmp', 'README.md'));
    assert.ok(readme.isFile());
    assert.notStrictEqual(readme.size, 0);
  }));

  it('CLI passes README skip values to the README', async () => {
    await main('jsonschema2md -d test/fixtures/readme-1 -o tmp -x - -s readmeheading -s readmeother -s readmeversion'.split(' '));
    const readme = await fs.readFile(path.resolve(__dirname, '..', 'tmp', 'README.md'), 'utf-8');
    assert.ok(readme.startsWith('## Top-level Schemas\n'));
    assert.ok(!/^#+ (README|Other Schemas|Objects|Arrays|Version Note)$/m.test(readme));
  });

  ['json-logic-js/schemas'].forEach((dir) => it(`CLI processes ${dir} directory`, async () => {
    const res = await main((`jsonschema2md -d node_modules/${dir} -o tmp -x tmp -e json`).split(' '));
    console.log('done!', res);
    const readme = await fs.stat(path.resolve(__dirname, '..', 'tmp', 'README.md'));
    assert.ok(readme.isFile());
    assert.notStrictEqual(readme.size, 0);
  }));

  describe('--layout nested', () => {
    const tmp = path.resolve(__dirname, '..', 'tmp');

    it('writes the pages of sub-schemas into folders, with working links', async function test() {
      this.timeout(20000);
      await main('jsonschema2md -d examples/schemas -o tmp/flat -x -'.split(' '));
      await main('jsonschema2md -d examples/schemas -o tmp/nested -x - --layout nested'.split(' '));
      const flat = await findBrokenLinks(path.resolve(tmp, 'flat'));
      const nested = await findBrokenLinks(path.resolve(tmp, 'nested'));

      assert.ok(nested.files.includes('README.md'));
      assert.ok(nested.files.includes('complex.md'));
      assert.ok(nested.files.includes('complex/properties-and.md'));
      assert.ok(nested.files.includes('subdir.md'));
      assert.ok(nested.files.includes('subdir/definitions-content.md'));
      assert.ok(nested.files.every((file) => file.split('/').length <= 2));
      // the same pages as in the flat layout: `<schema>/<rest>.md` stands for `<schema>-<rest>.md`
      assert.deepStrictEqual(nested.files.map((file) => file.replace('/', '-')).sort(), flat.files);
      // including the links to the schemas in examples/schemas
      assert.ok(nested.links > 500);
      assert.deepStrictEqual(nested.broken, []);
    });

    it('links to the schemas written with -x', async () => {
      await main('jsonschema2md -d test/fixtures/readme-1 -o tmp/docs -x tmp/schemas --layout nested'.split(' '));
      const page = await fs.readFile(path.resolve(tmp, 'docs', 'complex', 'properties-and.md'), 'utf-8');
      const { broken } = await findBrokenLinks(path.resolve(tmp, 'docs'));

      assert.match(page, /\]\(\.\.\/\.\.\/schemas\/complex\.schema\.json /);
      assert.deepStrictEqual(broken, []);
    });

    it('cannot be combined with -S', async () => {
      process.exit = (code) => {
        throw new Error(`exit ${code}`);
      };
      await assert.rejects(
        main('jsonschema2md -d test/fixtures/readme-1 -o tmp -x - -S --layout nested'.split(' ')),
        /exit 1/,
      );
    });
  });

  describe('README location', () => {
    const tmp = path.resolve(__dirname, '..', 'tmp');

    [
      ['', 'tmp/docs/schemas/README.md', './'],
      ['--readme tmp/docs/index.md', 'tmp/docs/index.md', 'schemas/'],
      ['--readme tmp/docs/schemas/index.md', 'tmp/docs/schemas/index.md', './'],
      ['--readme tmp/docs/schemas/sub/README.md', 'tmp/docs/schemas/sub/README.md', '../'],
    ].forEach(([args, readme, prefix]) => it(`CLI with ${args || 'no --readme'} writes ${readme} linking to ${prefix}`, async () => {
      await main(`jsonschema2md -d test/fixtures/readme-1 -o tmp/docs/schemas -x - ${args}`.trim().split(' '));
      const readmePath = path.resolve(readme);
      const content = await fs.readFile(readmePath, 'utf-8');
      const links = [...content.matchAll(/\]\(([^\s)]+\.md)/g)].map(([, link]) => link);
      const readmeDir = path.dirname(readmePath);

      assert.ok(links.length > 0);
      assert.deepStrictEqual(links.filter((link) => !link.startsWith(prefix)), []);
      const missing = links.filter((link) => !fs.existsSync(path.resolve(readmeDir, link)));
      assert.deepStrictEqual(missing, []);
      assert.strictEqual(fs.existsSync(path.resolve(tmp, 'docs', 'schemas', 'README.md')), !args);
    }));

    [
      '--no-readme',
      '-n --readme tmp/index.md',
      '--readme tmp/index.md --no-readme',
    ].forEach((args) => it(`CLI writes no README with ${args}`, async () => {
      await main(`jsonschema2md -d test/fixtures/readme-1 -o tmp -x - ${args}`.split(' '));
      assert.ok(fs.existsSync(path.resolve(tmp, 'abstract.md')));
      assert.ok(!fs.existsSync(path.resolve(tmp, 'README.md')));
      assert.ok(!fs.existsSync(path.resolve(tmp, 'index.md')));
    }));
  });

  it('CLI moves headings to --heading-level', async () => {
    await main('jsonschema2md -d test/fixtures/arrays -o tmp -x - --heading-level 3'.split(' '));
    const readme = await fs.readFile(path.resolve(__dirname, '..', 'tmp', 'README.md'), 'utf-8');
    assert.match(readme, /^### README$/m);
    assert.match(readme, /^#### Top-level Schemas$/m);
    assert.match(readme, /^##### Objects$/m);
  });

  it('CLI rejects invalid --heading-level values', async () => {
    const errors = [];
    /* eslint-disable no-console */
    const olderror = console.error;
    console.error = (...msg) => errors.push(msg.join(' '));
    process.exit = (code) => {
      throw new Error(`exit ${code}`);
    };
    try {
      for (const level of ['0', '7', '2.5', 'two']) {
        const args = `jsonschema2md -d test/fixtures/arrays -o tmp -x - --heading-level ${level}`;
        // eslint-disable-next-line no-await-in-loop
        await assert.rejects(main(args.split(' ')), /exit 1/);
      }
    } finally {
      console.error = olderror;
    }
    /* eslint-enable no-console */
    assert.strictEqual(errors.filter((msg) => msg.includes('Argument: heading-level')).length, 4);
  });

  ['flat', 'nested'].forEach((layout) => it(`CLI keeps the subdirectories of the schemas in -x (--layout ${layout})`, async () => {
    const tmp = path.resolve(__dirname, '..', 'tmp');
    await main(`jsonschema2md -d test/fixtures/exclude -o tmp/docs -x tmp/schemas --layout ${layout}`.split(' '));
    const schemas = fs.readdirSync(path.resolve(tmp, 'schemas'), { recursive: true })
      .filter((file) => file.endsWith('.json'))
      .map((file) => file.split(path.sep).join('/'))
      .sort();
    const { links, broken } = await findBrokenLinks(path.resolve(tmp, 'docs'));

    assert.deepStrictEqual(schemas, [
      'drafts/draft.schema.json',
      'drafts/nested/deep.schema.json',
      'main.schema.json',
      'sub/keep.schema.json',
      'sub/scratch.schema.json',
    ]);
    assert.ok(links > 0);
    assert.deepStrictEqual(broken, []);
  }));

  describe('single schema file', () => {
    const tmp = path.resolve(__dirname, '..', 'tmp');
    const simple = path.resolve(__dirname, 'fixtures', 'readme-1', 'simple.schema.json');
    const cli = (...args) => spawnSync(process.execPath, [path.resolve(__dirname, '..', 'cli.js'), ...args], {
      cwd: path.resolve(__dirname, '..'),
      encoding: 'utf-8',
    });

    it('CLI documents a schema file in an output directory', async () => {
      await main(['jsonschema2md', '-d', simple, '-o', 'tmp', '-x', '-']);
      assert.deepStrictEqual((await fs.readdir(tmp)).sort(), [
        'README.md', 'simple-properties-id.md', 'simple-properties-name.md', 'simple.md',
      ]);
    });

    it('CLI writes the documentation of a schema file to an output file', async () => {
      await fs.ensureDir(tmp);
      const cwd = process.cwd();
      process.chdir(tmp);
      try {
        await main(['jsonschema2md', '-d', simple, '-o', 'docs/simple.md', '-e', 'none']);
      } finally {
        process.chdir(cwd);
      }
      // no README, no pages of the properties and no JSON Schemas in ./out
      assert.deepStrictEqual(await fs.readdir(tmp), ['docs']);
      assert.deepStrictEqual(await fs.readdir(path.resolve(tmp, 'docs')), ['simple.md']);
      const page = await fs.readFile(path.resolve(tmp, 'docs', 'simple.md'), 'utf-8');
      assert.match(page, /^# Simple Schema\n/);
      assert.match(page, /\n## name\n/);
    });

    it('CLI writes JSON Schemas with an output file if -x is given', async () => {
      await main(['jsonschema2md', '-d', simple, '-o', 'tmp/docs/simple.md', '-x', 'tmp/schemas']);
      assert.ok(fs.existsSync(path.resolve(tmp, 'schemas', 'simple.schema.json')));
      const page = await fs.readFile(path.resolve(tmp, 'docs', 'simple.md'), 'utf-8');
      assert.ok(page.includes('[simple.schema.json](../schemas/simple.schema.json "open original schema")'));
    });

    it('CLI fails to write several schemas to an output file', function test() {
      this.timeout(10000);
      const { status, stderr } = cli('-d', 'test/fixtures/readme-1', '-o', 'tmp/readme.md', '-x', '-');
      assert.strictEqual(status, 1);
      assert.match(stderr, /Found 3 top-level schemas, but the output file .*readme\.md can only hold one\. Use an output directory instead\./);
      assert.doesNotMatch(stderr, /\n\s+at /);
      assert.ok(!fs.existsSync(path.resolve(tmp, 'readme.md')));
    });

    it('CLI fails for an input path that does not exist', function test() {
      this.timeout(10000);
      const { status, stderr } = cli('-d', 'test/fixtures/missing.schema.json', '-x', '-');
      assert.strictEqual(status, 1);
      assert.ok(stderr.includes('Input path "test/fixtures/missing.schema.json" does not exist!'));
    });
  });

  describe('CLI --exclude', () => {
    const out = path.resolve(__dirname, '..', 'tmp');
    const run = async (patterns) => {
      await fs.rm(out, { recursive: true, force: true });
      await main(['-d', 'test/fixtures/exclude', '-o', 'tmp', '-x', '-',
        ...patterns.flatMap((pattern) => ['--exclude', pattern])]);
      const files = (await fs.readdir(out)).sort();
      return Object.fromEntries(await Promise.all(files.map(async (file) => [file, await fs.readFile(path.resolve(out, file), 'utf-8')])));
    };

    [
      [[], ['README.md', 'deep.md', 'draft.md', 'keep.md', 'main.md', 'scratch.md']],
      [['drafts/**'], ['README.md', 'keep.md', 'main.md', 'scratch.md']],
      [['**/scratch.schema.json'], ['README.md', 'deep.md', 'draft.md', 'keep.md', 'main.md']],
      [['*.schema.json'], ['README.md', 'deep.md', 'draft.md', 'keep.md', 'scratch.md']],
      [['./drafts/**', 'sub/scratch.schema.json'], ['README.md', 'keep.md', 'main.md']],
    ].forEach(([patterns, expected]) => it(`skips the files matching ${JSON.stringify(patterns)}`, async () => {
      assert.deepStrictEqual(Object.keys(await run(patterns)), expected);
    }));

    it('leaves the output unchanged if no file matches', async () => {
      const unchanged = await run([]);
      assert.deepStrictEqual(await run(['nomatch/**', '**/*.draft.schema.json']), unchanged);
    });

    it('logs how many files were excluded', async () => {
      const { write } = process.stdout;
      let output = '';
      process.stdout.write = (chunk) => {
        output += chunk;
        return true;
      };
      try {
        await run(['drafts/**']);
      } finally {
        process.stdout.write = write;
      }
      assert.ok(output.includes('loading 3 schemas (2 excluded)\n'), output);
    });
  });

  describe('CLI --custom-properties-ref', () => {
    // examples/schemas/custom.schema.json lists the $ref of Adobe XDM in its allOf
    const custom = async (...args) => {
      await main(['-d', 'examples/schemas/custom.schema.json', '-o', 'tmp/custom.md', ...args]);
      const page = await fs.readFile(path.resolve(__dirname, '..', 'tmp', 'custom.md'), 'utf-8');
      const [titles, , values] = page.split('\n').filter((line) => line.startsWith('|'))
        .map((row) => row.split('|').map((cell) => cell.trim()));
      return values[titles.indexOf('Custom Properties')];
    };

    it('passes the $refs that allow custom properties', async () => {
      assert.strictEqual(await custom(), 'Allowed');
      assert.strictEqual(await custom('--custom-properties-ref', 'https://example.com/custom'), 'Forbidden');
      assert.strictEqual(await custom('--custom-properties-ref', ''), 'Forbidden');
    });
  });

  describe('CLI --resolve', () => {
    const tmp = path.resolve(__dirname, '..', 'tmp');
    const fixtures = 'test/fixtures/resolve';
    const resolve = [
      '--resolve', `https://example.com/schemas/=${fixtures}/schemas`,
      '--resolve', `https://example.com/schemas/special/special.schema.json=${fixtures}/special/special.schema.json`,
    ];

    it('documents the schemas that $refs point to, and links to their files', async () => {
      await main(['-d', `${fixtures}/input`, '-o', 'tmp/docs', '-x', 'tmp/schemas', ...resolve]);
      const { links, broken } = await findBrokenLinks(path.resolve(tmp, 'docs'));
      assert.ok(links > 0);
      assert.deepStrictEqual(broken, []);
      // only the inputs are copied
      assert.deepStrictEqual((await fs.readdir(path.resolve(tmp, 'schemas'))).sort(), [
        'known.schema.json', 'main.schema.json', 'other.schema.json',
      ]);
      const header = await fs.readFile(path.resolve(tmp, 'docs', 'header.md'), 'utf-8');
      assert.ok(header.includes('[header.schema.json](../../test/fixtures/resolve/schemas/header/v1/header.schema.json "open original schema")'));
      const special = await fs.readFile(path.resolve(tmp, 'docs', 'special.md'), 'utf-8');
      assert.match(special, /^# Special Schema\n/);
    });

    it('documents a schema with the schemas that $refs point to in an output file', async () => {
      await main(['-d', `${fixtures}/input/main.schema.json`, '-o', 'tmp/main.md', '-x', '-', ...resolve]);
      assert.deepStrictEqual(await fs.readdir(tmp), ['main.md']);
      const page = await fs.readFile(path.resolve(tmp, 'main.md'), 'utf-8');
      assert.match(page, /\n\| \[header\]\(#header\) +\| `object` +\|/);
      assert.match(page, /\n\| \[special\]\(#special\) +\| `integer` +\|/);
    });

    it('documents the schemas it fetches, and links to their URLs', async () => {
      const server = await serve(() => ({
        '/mirror/one.json': [200, {}, JSON.stringify({ title: 'One', type: 'object', properties: { two: { $ref: 'two.yaml' } } })],
        '/mirror/two.yaml': [200, {}, 'title: Two\ntype: integer\n'],
      }));
      try {
        await main(['-d', `${fixtures}/schemas/remote.schema.json`, '-o', 'tmp/docs', '-x', 'tmp/schemas',
          '--resolve', `https://schemas.example.org/=${server.base}/mirror/`]);
      } finally {
        await server.close();
      }
      assert.deepStrictEqual(server.requests.sort(), ['/mirror/one.json', '/mirror/two.yaml']);
      const { broken } = await findBrokenLinks(path.resolve(tmp, 'docs'));
      assert.deepStrictEqual(broken, []);
      assert.deepStrictEqual(await fs.readdir(path.resolve(tmp, 'schemas')), ['remote.schema.json']);
      const one = await fs.readFile(path.resolve(tmp, 'docs', 'one.md'), 'utf-8');
      assert.ok(one.includes(`[one.json](${server.base}/mirror/one.json "open original schema")`), one);
      const two = await fs.readFile(path.resolve(tmp, 'docs', 'two.md'), 'utf-8');
      assert.match(two, /^# Two Schema\n/);
    });

    it('rejects invalid prefixes', async () => {
      const errors = [];
      /* eslint-disable no-console */
      const olderror = console.error;
      console.error = (...msg) => errors.push(msg.join(' '));
      process.exit = (code) => {
        throw new Error(`exit ${code}`);
      };
      try {
        await assert.rejects(main(['-d', `${fixtures}/input`, '-o', 'tmp', '--resolve', 'schemas/=schemas/']), /exit 1/);
        await assert.rejects(main(['-d', `${fixtures}/input`, '-o', 'tmp', '--resolve', 'urn:example:']), /exit 1/);
      } finally {
        console.error = olderror;
      }
      /* eslint-enable no-console */
      assert.ok(errors.some((msg) => msg.includes('Cannot resolve schemas under "schemas/", which is not an absolute URI.')), errors.join('\n'));
      assert.ok(errors.some((msg) => msg.includes('Cannot fetch the schemas under "urn:example:", which is not an http(s) URL.')), errors.join('\n'));
    });
  });

  describe('YAML schemas', () => {
    const tmp = path.resolve(__dirname, '..', 'tmp');

    // test/fixtures/yaml-json holds the JSON equivalents of the YAML files in test/fixtures/yaml
    const generate = async () => {
      await main('jsonschema2md -d test/fixtures/yaml -e schema.yaml -e schema.yml -e schema.json -o tmp/yaml/docs -x tmp/yaml/schemas'.split(' '));
      await main('jsonschema2md -d test/fixtures/yaml-json -o tmp/json/docs -x tmp/json/schemas'.split(' '));
    };

    it('CLI documents YAML schemas like their JSON equivalents', async () => {
      await generate();
      const read = (format, page) => fs.readFile(path.resolve(tmp, format, 'docs', page), 'utf-8');
      // links to the schema files differ in their extension, and so do the widths of tables
      const normalize = (markdown) => markdown
        .replace(/\.schema\.ya?ml/g, '.schema.json')
        .replace(/ {2,}/g, ' ')
        .replace(/-{2,}/g, '-');

      const pages = (await fs.readdir(path.resolve(tmp, 'json', 'docs'))).sort();
      assert.deepStrictEqual((await fs.readdir(path.resolve(tmp, 'yaml', 'docs'))).sort(), pages);
      // YAML aliases are documented like copies
      assert.ok(pages.includes('person-properties-familyname.md'));
      await Promise.all(pages.map(async (page) => {
        assert.strictEqual(normalize(await read('yaml', page)), normalize(await read('json', page)), page);
      }));

      const person = await read('yaml', 'person.md');
      assert.ok(person.includes('[person.schema.yaml](../schemas/person.schema.yaml "open original schema")'));
      // from person.example.2.yml
      assert.ok(person.includes('"familyName": "Hopper"'));
    });

    it('CLI writes schemas read from YAML back as YAML', async () => {
      await generate();
      const readYaml = async (file) => yaml.load(await fs.readFile(path.resolve(tmp, 'yaml', 'schemas', file), 'utf-8'));
      const readJson = (format, file) => fs.readJSON(path.resolve(tmp, format, 'schemas', file));

      assert.deepStrictEqual(
        (await fs.readdir(path.resolve(tmp, 'yaml', 'schemas'))).sort(),
        ['address.schema.json', 'person.schema.yaml', 'pet.schema.yml'],
      );
      const person = await readJson('json', 'person.schema.json');
      person.properties.pet.$ref = 'pet.schema.yml';
      assert.strictEqual(person.examples.length, 2);
      assert.deepStrictEqual(await readYaml('person.schema.yaml'), person);
      assert.deepStrictEqual(await readYaml('pet.schema.yml'), await readJson('json', 'pet.schema.json'));
      assert.deepStrictEqual(await readJson('yaml', 'address.schema.json'), await readJson('json', 'address.schema.json'));
    });
  });
});
