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
import * as yaml from 'js-yaml';
import path from 'path';
import { fileURLToPath } from 'url';
import { main } from '../lib/index.js';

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
