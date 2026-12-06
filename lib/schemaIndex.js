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
import path from 'path';
import { URL, pathToFileURL } from 'url';
import { keyword, schemaMapKeywords, nonSchemaKeywords } from './keywords.js';

/**
 * The dialect of schemas that declare no `$schema`, or one that is not a published draft.
 */
export const defaultdialect = '2020-12';

/**
 * The JSON Schema dialect that a `$schema` URI declares.
 * @param {unknown} uri
 * @returns {string | undefined} `draft-03` to `draft-07`, `2019-09` or `2020-12`, which is also
 * assumed for other URIs, like that of the OpenAPI 3.1 dialect. `undefined` if `uri` is not a
 * string, as the schema then has the dialect of the schema around it.
 */
export function dialectof(uri) {
  if (typeof uri !== 'string') {
    return undefined;
  }
  const match = uri.match(/json-schema\.org\/(?:draft\/(2019-09|2020-12)|(draft-0[3-7]))\//);
  return match ? match[1] || match[2] : defaultdialect;
}

/**
 * From 2019-09, `$ref` applies next to its sibling keywords instead of replacing its schema.
 * Only schemas that declare draft-07 or earlier keep the earlier behavior.
 * @param {string | undefined} dialect `undefined` for schemas without a declared dialect
 */
export function ismodern(dialect) {
  return !/^draft-0[3-7]$/.test(dialect ?? defaultdialect);
}

/**
 * The URI-reference that a schema declares as its ID: `$id`, or `id` up to draft-04.
 * Many schemas that declare draft-04 use `$id` anyway, so that is the fallback.
 * @param {any} schema
 * @param {string | undefined} dialect
 * @returns {string | undefined}
 */
export function idof(schema, dialect) {
  const legacy = dialect === 'draft-03' || dialect === 'draft-04' ? schema.id : undefined;
  const id = typeof legacy === 'string' ? legacy : schema[keyword`$id`];
  return typeof id === 'string' ? id : undefined;
}

/**
 * Escapes a reference token for a JSON Pointer, e.g. `a/b` gives `a~1b`.
 * @param {string} token
 */
export function escapetoken(token) {
  return String(token).replace(/~/g, '~0').replace(/\//g, '~1');
}

/**
 * Unescapes a reference token of a JSON Pointer, e.g. `a~1b` gives `a/b`.
 * @param {string} token
 */
export function unescapetoken(token) {
  return token.replace(/~1/g, '/').replace(/~0/g, '~');
}

/**
 * The tokens of the JSON Pointer in a URI fragment, e.g. `/$defs/a~1b` gives `$defs`, `a/b`.
 * @param {string} fragment percent-encoded, without `#`
 * @returns {string[]}
 */
export function pointertokens(fragment) {
  let pointer = fragment;
  try {
    pointer = decodeURIComponent(fragment);
  } catch {
    // a `%` that does not start an escape sequence stands for itself
  }
  return pointer.split('/').slice(1).map(unescapetoken);
}

/**
 * The URI a schema document was retrieved from, its initial base URI. Schemas that were
 * not read from a file are placed in a common directory, so they can refer to each other.
 * @param {string | undefined} fullpath
 * @param {string} filename
 */
export function retrievaluri(fullpath, filename) {
  if (fullpath) {
    return pathToFileURL(path.resolve(fullpath)).href;
  }
  return `jsonschema2md:///${encodeURIComponent(filename)}`;
}

function resolveuri(reference, base) {
  try {
    return new URL(reference, base).href;
  } catch {
    return undefined;
  }
}

function splituri(uri) {
  const hash = uri.indexOf('#');
  return hash < 0 ? [uri, ''] : [uri.substring(0, hash), uri.substring(hash + 1)];
}

/**
 * Indexes the base URIs, dialects, schema resources and anchors of schema documents, so
 * that references resolve like RFC 3986 and JSON Schema specify, regardless of which
 * parts of the documents have been read before.
 */
export function createindex() {
  const bases = new WeakMap();
  // schema -> absolute URI of the schema resource it is the root of
  const ids = new WeakMap();
  const dialects = new WeakMap();
  // absolute URI without fragment -> location of the schema resource
  const resources = new Map();
  // absolute URI with a plain-name fragment -> location of the schema
  const anchors = new Map();

  /**
   * @param {string} file key of the document in the loaded schema files
   * @param {any} document
   * @param {string} retrieval URI of the document
   */
  function add(file, document, retrieval) {
    const visited = new Set();
    // Walks the schemas the same way as traverseSchema.js, which decides what gets documented
    const walk = (node, tokens, parentbase, parentdialect) => {
      if (Array.isArray(node)) {
        node.forEach((item, i) => walk(item, [...tokens, String(i)], parentbase, parentdialect));
        return;
      }
      if (!node || typeof node !== 'object' || visited.has(node)) {
        return;
      }
      visited.add(node);
      const dialect = dialectof(node[keyword`$schema`]) || parentdialect;
      const location = { file, tokens };
      let base = parentbase;
      // up to draft-07, `$ref` replaces its schema, including the schema's ID
      const replaced = typeof node[keyword`$ref`] === 'string' && !ismodern(dialect);
      const id = replaced ? undefined : idof(node, dialect);
      const absolute = id && resolveuri(id, parentbase);
      if (absolute) {
        const [uri, fragment] = splituri(absolute);
        if (!id.startsWith('#')) {
          base = uri;
          resources.set(uri, location);
          ids.set(node, uri);
        }
        // up to draft-07, an ID like `#name` defines a plain-name anchor
        if (fragment && !fragment.startsWith('/')) {
          anchors.set(absolute, location);
        }
      }
      [keyword`$anchor`, keyword`$dynamicAnchor`].forEach((anchorkeyword) => {
        const anchor = node[anchorkeyword];
        const anchoruri = typeof anchor === 'string' && anchor && resolveuri(`#${anchor}`, base);
        if (anchoruri) {
          anchors.set(anchoruri, location);
        }
      });
      bases.set(node, base);
      dialects.set(node, dialect);

      Object.keys(node)
        .filter((key) => !nonSchemaKeywords.has(key))
        .forEach((key) => {
          const value = node[key];
          if (schemaMapKeywords.has(key) && value && typeof value === 'object' && !Array.isArray(value)) {
            Object.keys(value).forEach((name) => {
              walk(value[name], [...tokens, key, name], base, dialect);
            });
          } else {
            walk(value, [...tokens, key], base, dialect);
          }
        });
    };
    resources.set(retrieval, { file, tokens: [] });
    walk(document, [], retrieval, undefined);
  }

  /**
   * Finds the schema that a reference points to.
   * @param {string} reference URI-reference, e.g. the value of `$ref`
   * @param {string} base URI to resolve the reference against
   * @returns {{ file: string, tokens: string[] } | undefined} the document and the path to the
   * schema in it, if the reference points into a known schema resource
   */
  function locate(reference, base) {
    const absolute = resolveuri(reference, base);
    if (!absolute) {
      return undefined;
    }
    const [uri, fragment] = splituri(absolute);
    if (fragment === '' || fragment.startsWith('/')) {
      const resource = resources.get(uri);
      return resource && {
        file: resource.file,
        tokens: [...resource.tokens, ...pointertokens(fragment)],
      };
    }
    return anchors.get(absolute);
  }

  return {
    add,
    locate,
    /** @param {object} schema the raw schema */
    base: (schema) => bases.get(schema),
    /** @param {object} schema the raw schema */
    dialect: (schema) => dialects.get(schema),
    /**
     * The absolute URI of the schema resource that a schema is the root of, if it declared an ID
     * @param {object} schema the raw schema
     */
    id: (schema) => ids.get(schema),
  };
}
