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

const nodekey = (file, tokens) => JSON.stringify([file, ...tokens]);

function addto(map, key, value) {
  if (!map.has(key)) {
    map.set(key, new Set());
  }
  map.get(key).add(value);
}

/**
 * Indexes the base URIs, dialects, schema resources and anchors of schema documents, so
 * that references resolve like RFC 3986 and JSON Schema specify, regardless of which
 * parts of the documents have been read before.
 *
 * A dynamic scope, the schema resources entered on the way to a schema, is a Map from the names
 * of the `$dynamicAnchor`s declared in it, and `#` for `$recursiveAnchor: true`, to the URI of
 * the outermost resource that declares it.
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
  // absolute URI of an anchor declared with `$dynamicAnchor` -> the name of the anchor
  const dynamicanchors = new Map();
  // resource URI -> the names it declares in a dynamic scope
  const declared = new Map();
  // name in a dynamic scope -> URIs of the resources that declare it
  const declarers = new Map();
  // resource URI -> [keyword, reference, base URI] of the references in it
  const outgoing = new Map();
  // [reference, base URI] of all references, see missing()
  const allreferences = [];
  // location of a schema -> its base URI, and the base URI and dialect of the schema around it
  const nodes = new Map();
  // file -> the document as JSON, before resolving references changed it
  const pristine = new Map();
  // resource URI -> the names that may change how it is documented, see uses()
  let memo;

  // Walks the schemas the same way as traverseSchema.js, which decides what gets documented.
  // `stack` holds the URIs of the resources the schema is in, the innermost last. Only the
  // bases, dialects and IDs of the schemas are recorded unless `register` is set.
  const walk = (node, tokens, parentbase, parentdialect, stack, state) => {
    if (Array.isArray(node)) {
      node.forEach((item, i) => walk(
        item,
        [...tokens, String(i)],
        parentbase,
        parentdialect,
        stack,
        state,
      ));
      return;
    }
    if (!node || typeof node !== 'object' || state.visited.has(node)) {
      return;
    }
    state.visited.add(node);
    const { file, register, keep } = state;
    // a document added with `keep` doesn't take URIs that other documents declared
    const claim = (map, uri) => register && !(keep && map.has(uri));
    const dialect = dialectof(node[keyword`$schema`]) || parentdialect;
    const location = { file, tokens };
    let base = parentbase;
    let scope = stack;
    // up to draft-07, `$ref` replaces its schema, including the schema's ID
    const replaced = typeof node[keyword`$ref`] === 'string' && !ismodern(dialect);
    const id = replaced ? undefined : idof(node, dialect);
    const absolute = id && resolveuri(id, parentbase);
    if (absolute) {
      const [uri, fragment] = splituri(absolute);
      if (!id.startsWith('#')) {
        base = uri;
        scope = [...stack, uri];
        ids.set(node, uri);
        if (claim(resources, uri)) {
          resources.set(uri, location);
        }
      }
      // up to draft-07, an ID like `#name` defines a plain-name anchor
      if (fragment && !fragment.startsWith('/') && claim(anchors, absolute)) {
        anchors.set(absolute, location);
      }
    }
    bases.set(node, base);
    dialects.set(node, dialect);
    if (register) {
      // dynamic scopes only exist from 2019-09 on
      const dynamic = ismodern(dialect);
      [keyword`$anchor`, keyword`$dynamicAnchor`].forEach((anchorkeyword) => {
        const anchor = node[anchorkeyword];
        const anchoruri = typeof anchor === 'string' && anchor && resolveuri(`#${anchor}`, base);
        if (anchoruri && claim(anchors, anchoruri)) {
          anchors.set(anchoruri, location);
          if (dynamic && anchorkeyword === keyword`$dynamicAnchor`) {
            dynamicanchors.set(anchoruri, anchor);
            addto(declared, base, anchor);
            addto(declarers, anchor, base);
          }
        }
      });
      // `$recursiveAnchor` only applies to the root of a schema resource
      if (dynamic && node[keyword`$recursiveAnchor`] === true
        && (tokens.length === 0 || scope !== stack)) {
        addto(declared, base, '#');
        addto(declarers, '#', base);
      }
      [keyword`$ref`, keyword`$dynamicRef`, keyword`$recursiveRef`]
        .filter((refkeyword) => typeof node[refkeyword] === 'string')
        .forEach((refkeyword) => {
          allreferences.push([node[refkeyword], base]);
          scope.forEach((resource) => {
            if (!outgoing.has(resource)) {
              outgoing.set(resource, []);
            }
            outgoing.get(resource).push([dynamic ? refkeyword : keyword`$ref`, node[refkeyword], base]);
          });
        });
      nodes.set(nodekey(file, tokens), { base, parentbase, parentdialect });
    }

    Object.keys(node)
      .filter((key) => !nonSchemaKeywords.has(key))
      .forEach((key) => {
        const value = node[key];
        if (schemaMapKeywords.has(key) && value && typeof value === 'object' && !Array.isArray(value)) {
          Object.keys(value).forEach((name) => {
            walk(value[name], [...tokens, key, name], base, dialect, scope, state);
          });
        } else {
          walk(value, [...tokens, key], base, dialect, scope, state);
        }
      });
  };

  /**
   * @param {string} file key of the document in the loaded schema files
   * @param {any} document
   * @param {string} retrieval URI of the document
   * @param {boolean} [keep=false] whether the URIs and anchors that other documents declared
   * keep pointing to them, if this one declares them, too
   */
  function add(file, document, retrieval, keep = false) {
    memo = undefined;
    try {
      pristine.set(file, JSON.stringify(document));
    } catch {
      // a document that is not JSON, e.g. with cycles, is not copied, see copy()
      pristine.delete(file);
    }
    resources.set(retrieval, { file, tokens: [] });
    walk(document, [], retrieval, undefined, [retrieval], {
      file, register: true, keep, visited: new Set(),
    });
  }

  /**
   * Makes a document also known by another URI, e.g. the one it was referenced by.
   * @param {string} uri absolute URI without fragment
   * @param {string} file key of the document in the loaded schema files
   */
  function alias(uri, file) {
    memo = undefined;
    resources.set(uri, { file, tokens: [] });
  }

  /**
   * The URIs of the documents that references point to, but that are not loaded.
   * @returns {string[]} absolute URIs without fragment
   */
  function missing() {
    const uris = new Set();
    allreferences.forEach(([reference, base]) => {
      const absolute = resolveuri(reference, base);
      const [uri] = absolute ? splituri(absolute) : [];
      if (uri && !resources.has(uri) && !anchors.has(absolute)) {
        uris.add(uri);
      }
    });
    return [...uris];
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

  /**
   * The name that a reference looks up in a dynamic scope: the name of the `$dynamicAnchor` that
   * a `$dynamicRef` points to, or `#` for a `$recursiveRef` to a resource with
   * `$recursiveAnchor: true`. Other references, including a `$dynamicRef` to an `$anchor`,
   * point to the same schema in every scope.
   * @param {string} name the keyword of the reference, see refkeyword()
   * @param {string} reference URI-reference, the value of the keyword
   * @param {string} base URI to resolve the reference against
   * @returns {string | undefined}
   */
  function lookup(name, reference, base) {
    const absolute = resolveuri(reference, base);
    if (!absolute) {
      return undefined;
    }
    if (name === keyword`$dynamicRef`) {
      return dynamicanchors.get(absolute);
    }
    const [uri, fragment] = splituri(absolute);
    if (name === keyword`$recursiveRef` && fragment === '' && declared.get(uri)?.has('#')) {
      return '#';
    }
    return undefined;
  }

  /**
   * Finds the schema that a reference points to in a dynamic scope. A `$dynamicRef` to a
   * `$dynamicAnchor` points to the anchor of that name in the outermost resource that declares
   * it, a `$recursiveRef` to a resource with `$recursiveAnchor: true` to the outermost resource
   * with `$recursiveAnchor: true`. Other references point to the same schema in every scope.
   * @param {string} name the keyword of the reference, see refkeyword()
   * @param {string} reference URI-reference, the value of the keyword
   * @param {string} base URI to resolve the reference against
   * @param {Map<string, string>} [scope] the dynamic scope of the reference
   * @returns {{ file: string, tokens: string[] } | undefined}
   */
  function target(name, reference, base, scope) {
    const location = locate(reference, base);
    const anchor = location && scope && lookup(name, reference, base);
    if (!anchor || !scope.has(anchor)) {
      return location;
    }
    return locate(anchor === '#' ? '' : `#${anchor}`, scope.get(anchor)) ?? location;
  }

  /**
   * The URI of the innermost schema resource that a location is in.
   * @param {{ file: string, tokens: string[] }} location
   */
  function resourceof({ file, tokens }) {
    // a pointer may end in a keyword or in a schema that doesn't exist
    const known = tokens
      .map((_, i) => nodes.get(nodekey(file, tokens.slice(0, tokens.length - i))))
      .find((node) => node);
    return (known ?? nodes.get(nodekey(file, [])))?.base;
  }

  // For each resource, the names that the dynamic and recursive references in it, and in all
  // resources it may refer to, look up. A dynamic reference may refer to any resource that
  // declares its name. Each name is followed back from the resources that look it up directly.
  function analyze() {
    const lookups = new Map();
    const referrers = new Map();
    outgoing.forEach((references, resource) => {
      references.forEach(([refkeyword, reference, base]) => {
        const name = lookup(refkeyword, reference, base);
        if (name) {
          addto(lookups, name, resource);
          declarers.get(name).forEach((declarer) => addto(referrers, declarer, resource));
        }
        const location = locate(reference, base);
        const referenced = location && resourceof(location);
        if (referenced) {
          addto(referrers, referenced, resource);
        }
      });
    });
    const result = new Map();
    lookups.forEach((users, name) => {
      const queue = [...users];
      const visited = new Set(users);
      while (queue.length > 0) {
        const resource = queue.pop();
        addto(result, resource, name);
        (referrers.get(resource) ?? []).forEach((referrer) => {
          if (!visited.has(referrer)) {
            visited.add(referrer);
            queue.push(referrer);
          }
        });
      }
    });
    return result;
  }

  /**
   * The names in a dynamic scope that may change how the resource of a location is documented:
   * those that the dynamic and recursive references in it, and in all resources it may refer
   * to, look up.
   * @param {{ file: string, tokens: string[] }} location
   * @returns {Set<string>}
   */
  function uses(location) {
    if (declarers.size === 0) {
      return new Set();
    }
    memo ??= analyze();
    return memo.get(resourceof(location)) ?? new Set();
  }

  /**
   * The dynamic scope after entering a resource: names it declares that the scope doesn't have
   * yet are bound to it, as the outermost resource in the scope declares a name.
   * @param {Map<string, string>} scope
   * @param {string} uri of the resource
   * @returns {Map<string, string>}
   */
  function enter(scope, uri) {
    const names = [...(declared.get(uri) ?? [])].filter((name) => !scope.has(name));
    if (names.length === 0) {
      return scope;
    }
    const entered = new Map(scope);
    names.forEach((name) => entered.set(name, uri));
    return entered;
  }

  /**
   * A copy of a schema resource as it was loaded, to document it in another dynamic scope
   * than its own.
   * @param {string} uri of the resource
   * @returns {{ schema: object, file: string, tokens: string[] } | undefined} the copy of the
   * root of the resource, and the location of the root
   */
  function copy(uri) {
    const resource = resources.get(uri);
    const node = resource && nodes.get(nodekey(resource.file, resource.tokens));
    const json = node && pristine.get(resource.file);
    const schema = json !== undefined
      && resource.tokens.reduce((value, token) => value?.[token], JSON.parse(json));
    if (!schema || typeof schema !== 'object') {
      return undefined;
    }
    walk(schema, resource.tokens, node.parentbase, node.parentdialect, [], {
      file: resource.file, register: false, visited: new Set(),
    });
    return { schema, file: resource.file, tokens: resource.tokens };
  }

  return {
    add,
    alias,
    missing,
    /**
     * Whether a document is known by a URI
     * @param {string} uri absolute URI without fragment
     */
    knows: (uri) => resources.has(uri),
    locate,
    target,
    resourceof,
    uses,
    enter,
    copy,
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
