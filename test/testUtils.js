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
import assert from 'assert';
import fs from 'fs-extra';
import GhSlugger from 'github-slugger';
import { toString } from 'mdast-util-to-string';
import { unified } from 'unified';
import parse from 'remark-parse';
import stringify from 'remark-stringify';
import { inspect } from 'unist-util-inspect';
import { select, selectAll } from 'unist-util-select';
import path from 'path';
import gfm from 'remark-gfm';
import http from 'http';
import { readdirpPromise } from 'readdirp';
import { fileURLToPath } from 'url';
import loader from '../lib/schemaProxy.js';
import traverse from '../lib/traverseSchema.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export function assertMarkdown(node) {
  const processor = unified()
    .use(gfm)
    .use(stringify);
  try {
    const result = processor.stringify(node);
    const tester = {};
    tester.contains = (str) => {
      assert.ok(result.indexOf(str) >= 0, `Markdown output does not contain search string "${str}"
${result}`);
      return tester;
    };
    tester.doesNotContain = (str) => {
      assert.ok(result.indexOf(str) < 0, `Markdown output contains search string "${str}"
${result}`);
      return tester;
    };
    tester.matches = (re) => {
      assert.ok(result.match(re), `Markdown output does not match regex "${String(re)}"
${result}`);
      return tester;
    };
    tester.inspect = () => {
      console.log(inspect(node));
      return tester;
    };
    tester.print = () => {
      console.log(result);
      return tester;
    };
    tester.has = (selector) => {
      assert.ok(select(selector, node), `Markdown AST does not include node matching selector "${selector}"
${inspect(node)}`);
      return tester;
    };
    tester.equals = (selector, value) => {
      assert.deepStrictEqual(select(selector, node), value);
      return tester;
    };
    tester.fuzzy = (expr) => {
      const matches = expr.filter((line) => result.indexOf(line) >= 0);
      if (matches.length < expr.length) {
        assert.equal(result, expr.join(''));
      }
      return tester;
    };
    return tester;
  } catch (e) {
    assert.fail(`Invalid Markdown:\n${inspect(node)}\n${e}\n${JSON.stringify(node, undefined, 2)}`);
  }
  return null;
}

export async function loadSchemas(dir) {
  const schemaDir = path.resolve(__dirname, 'fixtures', dir);
  const schemas = await readdirpPromise(schemaDir, { fileFilter: (f) => f.path.endsWith('.schema.json') });

  return schemas.map((schema) => ({
    fileName: schema.basename,
    fullPath: schema.fullPath,
  }));
}

export async function traverseSchemas(dir) {
  const schemas = await loadSchemas(dir);
  const schemaloader = loader();

  return traverse(schemas.map(({ fullPath }) => schemaloader(fullPath, fs.readJSONSync(fullPath))));
}

/**
 * Finds the relative links in the Markdown files of a directory (and its subdirectories)
 * that point to files that don't exist, or to headings that don't exist.
 * @param {string} dir directory with Markdown files
 * @returns {Promise<{ files: string[], links: number, broken: string[] }>} the Markdown files
 * (relative to `dir`, with forward slashes), the number of relative links, and the broken links
 */
export async function findBrokenLinks(dir) {
  const parser = unified().use(parse).use(gfm);
  const tree = (file) => parser.parse(fs.readFileSync(file, 'utf-8'));
  const anchors = (file) => {
    const slugger = new GhSlugger();
    return selectAll('heading', tree(file)).map((heading) => slugger.slug(toString(heading)));
  };
  const files = await readdirpPromise(dir, { fileFilter: (f) => f.path.endsWith('.md') });
  const links = files
    .flatMap(({ fullPath }) => selectAll('link, definition', tree(fullPath))
      .map(({ url }) => [fullPath, url]))
    // leave out absolute links like `https://…` and `/…`
    .filter(([, url]) => !/^([a-z][a-z0-9+.-]*:|\/)/i.test(url));
  const broken = links
    .filter(([file, url]) => {
      const [target, anchor] = url.split('#');
      const linked = target ? path.resolve(path.dirname(file), decodeURIComponent(target)) : file;
      if (!fs.existsSync(linked)) {
        return true;
      }
      return anchor !== undefined && linked.endsWith('.md') && !anchors(linked).includes(anchor);
    })
    .map(([file, url]) => `${path.relative(dir, file)} -> ${url}`);
  return {
    files: files.map((f) => f.path.split(path.sep).join('/')).sort(),
    links: links.length,
    broken,
  };
}

/**
 * Serves schemas over HTTP on a free local port, so tests do not need the network.
 * @param {(base: string) => { [path: string]: [number, object, string] }} routes the status,
 * headers and body of the response for each path, given the URL of the server
 * @returns {Promise<{ base: string, requests: string[], close: () => Promise<void> }>} the URL
 * of the server without slash at the end, and the paths requested from it
 */
export async function serve(routes) {
  const requests = [];
  let responses = {};
  const server = http.createServer((req, res) => {
    requests.push(req.url);
    const [status, headers, body] = responses[req.url] ?? [404, {}, 'Not Found'];
    res.writeHead(status, headers);
    res.end(body);
  });
  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  responses = routes(base);
  return {
    base,
    requests,
    close: () => new Promise((resolve) => {
      server.close(() => resolve());
    }),
  };
}
