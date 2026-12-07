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
import { URL } from 'url';
import { readSchemaFile } from './schemaFile.js';

/**
 * @typedef {{ prefix: string, target: string }} Mapping
 */

const isobject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/**
 * Parses the URI prefixes of the `resolve` option and where schemas under them are loaded from.
 * @param {{ [prefix: string]: string } | string[] | string} [resolve] an object from URI
 * prefixes to targets, or a list of `<prefix>=<target>` strings. A target is the path of a
 * folder or file, relative to the current directory.
 * @returns {Mapping[]} the mappings, longest prefix first
 */
export function resolvers(resolve) {
  const entries = Array.isArray(resolve) || typeof resolve === 'string'
    ? [].concat(resolve).map((value) => {
      const text = String(value);
      const separator = text.indexOf('=');
      return separator < 0
        ? [text, '']
        : [text.substring(0, separator), text.substring(separator + 1)];
    })
    : Object.entries(resolve ?? {});
  // a later target for the same prefix replaces the earlier one
  const mappings = new Map();
  entries.forEach(([rawprefix, rawtarget]) => {
    let prefix;
    try {
      // like the URIs of references, without fragment
      prefix = new URL(rawprefix.replace(/#.*$/, '')).href;
    } catch {
      throw new Error(`Cannot resolve schemas under "${rawprefix}", which is not an absolute URI.`);
    }
    const target = typeof rawtarget === 'string' ? rawtarget : '';
    if (target === '') {
      throw new Error(`Cannot resolve schemas under "${rawprefix}" without a folder or file to load them from, as in "${rawprefix}=schemas/".`);
    }
    if (/^[a-z][a-z0-9+.-]+:/i.test(target)) {
      throw new Error(`Cannot load the schemas under "${rawprefix}" from "${target}", which is not a local path.`);
    }
    // a prefix that ends in `/` is replaced by a folder
    const folder = prefix.endsWith('/') || /[\\/]$/.test(target);
    mappings.set(prefix, `${path.resolve(target)}${folder ? path.sep : ''}`);
  });
  return [...mappings]
    .map(([prefix, target]) => ({ prefix, target }))
    .sort((a, b) => b.prefix.length - a.prefix.length);
}

/**
 * The file a document is loaded from: the target of the longest prefix of its URI, followed by
 * the rest of the URI.
 * @param {Mapping[]} mappings see resolvers()
 * @param {string} uri absolute URI of the document, without fragment
 * @returns {string | undefined} the absolute path of the file, if a prefix matches
 */
export function sourceof(mappings, uri) {
  const mapping = mappings.find(({ prefix }) => uri.startsWith(prefix));
  if (!mapping) {
    return undefined;
  }
  let rest = uri.substring(mapping.prefix.length);
  try {
    rest = decodeURI(rest);
  } catch {
    // a `%` that does not start an escape sequence stands for itself
  }
  if (rest.startsWith('/') && mapping.target.endsWith(path.sep)) {
    rest = rest.substring(1);
  }
  return path.resolve(`${mapping.target}${rest}`);
}

/**
 * Loads the documents that references in the loaded schemas point to under the prefixes of the
 * `resolve` option, then those that references in them point to, and so on. A document that is
 * known by its URI, e.g. as the `$id` of a loaded schema, is not loaded again.
 * @param {any} load the schema loader, see schemaProxy.js
 * @param {Mapping[]} mappings see resolvers()
 * @returns {any[]} the loaded documents
 */
export function loadreferenced(load, mappings) {
  const loaded = [];
  if (mappings.length === 0) {
    return loaded;
  }
  const tried = new Set();
  let uris = load.missing();
  while (uris.length > 0) {
    uris.forEach((uri) => {
      tried.add(uri);
      // a document loaded for another URI may have declared this one
      const file = !load.knows(uri) && sourceof(mappings, uri);
      if (!file || load.alias(uri, file)) {
        return;
      }
      let schema;
      try {
        schema = readSchemaFile(file);
        if (!isobject(schema)) {
          throw new Error('not a JSON Schema object');
        }
      } catch (e) {
        // the reference itself is reported when it is documented, as it cannot be resolved
        // eslint-disable-next-line no-console
        console.error(`cannot load ${uri}: ${e.message}`);
        return;
      }
      loaded.push(load(file, schema, uri));
    });
    uris = load.missing().filter((uri) => !tried.has(uri));
  }
  return loaded;
}
