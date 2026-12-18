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
import { parseSchema, readSchemaFile } from './schemaFile.js';
import loader from './schemaProxy.js';

/**
 * @typedef {{ prefix: string, target: string, remote: boolean }} Mapping
 */

const isobject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

const ishttp = (uri) => /^https?:\/\//i.test(uri);

// how long fetching a schema may take, in milliseconds
const TIMEOUT = 30000;

/**
 * Parses the URI prefixes of the `resolve` option and where schemas under them are loaded from.
 * @param {{ [prefix: string]: string } | string[] | string} [resolve] an object from URI
 * prefixes to targets, or a list of `<prefix>=<target>` strings. A target is the path of a
 * folder or file, relative to the current directory, or an http(s) URL to fetch schemas from.
 * Without target, or with an empty one, schemas are fetched from their URIs.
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
    if (rawtarget !== undefined && rawtarget !== null && typeof rawtarget !== 'string') {
      throw new Error(`Cannot resolve schemas under "${rawprefix}" with ${JSON.stringify(rawtarget)}, which is neither a path nor a URL.`);
    }
    const target = rawtarget || '';
    if (target === '' || ishttp(target)) {
      if (!ishttp(target || prefix)) {
        throw new Error(`Cannot fetch the schemas under "${rawprefix}", which is not an http(s) URL. Give a folder or file to load them from, as in "${rawprefix}=schemas/".`);
      }
      let url;
      try {
        url = new URL(target || prefix).href;
      } catch {
        throw new Error(`Cannot fetch the schemas under "${rawprefix}" from "${target}", which is not a valid URL.`);
      }
      // a prefix that ends in `/` is replaced by a folder
      mappings.set(prefix, {
        target: prefix.endsWith('/') && !url.endsWith('/') ? `${url}/` : url,
        remote: true,
      });
      return;
    }
    if (/^[a-z][a-z0-9+.-]+:/i.test(target)) {
      throw new Error(`Cannot load the schemas under "${rawprefix}" from "${target}", which is neither a local path nor an http(s) URL.`);
    }
    const folder = prefix.endsWith('/') || /[\\/]$/.test(target);
    mappings.set(prefix, { target: `${path.resolve(target)}${folder ? path.sep : ''}`, remote: false });
  });
  return [...mappings]
    .map(([prefix, { target, remote }]) => ({ prefix, target, remote }))
    .sort((a, b) => b.prefix.length - a.prefix.length);
}

/**
 * Where a document is loaded from: the target of the longest prefix of its URI, followed by the
 * rest of the URI.
 * @param {Mapping[]} mappings see resolvers()
 * @param {string} uri absolute URI of the document, without fragment
 * @returns {{ location: string, remote: boolean } | undefined} the absolute path of the file,
 * or the URL to fetch, if a prefix matches
 */
export function sourceof(mappings, uri) {
  const mapping = mappings.find(({ prefix }) => uri.startsWith(prefix));
  if (!mapping) {
    return undefined;
  }
  const { target, remote } = mapping;
  let rest = uri.substring(mapping.prefix.length);
  if (remote) {
    if (rest.startsWith('/') && target.endsWith('/')) {
      rest = rest.substring(1);
    }
    return { location: new URL(`${target}${rest}`).href, remote };
  }
  try {
    rest = decodeURIComponent(rest);
  } catch {
    // a `%` that does not start an escape sequence stands for itself
  }
  if (rest.startsWith('/') && target.endsWith(path.sep)) {
    rest = rest.substring(1);
  }
  return { location: path.resolve(`${target}${rest}`), remote };
}

/**
 * The name of a fetched schema, like the name of a schema file: the last segment of its URL.
 * @param {string} url
 * @returns {string}
 */
function nameof(url) {
  const { pathname, hostname } = new URL(url);
  const segment = pathname.substring(pathname.lastIndexOf('/') + 1);
  try {
    return decodeURIComponent(segment) || hostname;
  } catch {
    return segment;
  }
}

/**
 * Loads the documents that references in the loaded schemas point to under the prefixes of the
 * `resolve` option, then those that references in them point to, and so on. A document that is
 * known by its URI, e.g. as the `$id` of a loaded schema, is not loaded again. Documents under
 * prefixes with URLs as targets are taken from the fetched schemas, see fetchreferenced().
 * @param {any} load the schema loader, see schemaProxy.js
 * @param {Mapping[]} mappings see resolvers()
 * @param {object} [options]
 * @param {{ [url: string]: any }} [options.fetched] the schemas fetched by URL
 * @param {boolean} [options.quiet=false] whether to leave files that cannot be read unreported
 * @returns {{ loaded: any[], pending: string[] }} the loaded documents, and the URLs of the
 * documents to load that are not fetched
 */
export function loadreferenced(load, mappings, { fetched = {}, quiet = false } = {}) {
  const loaded = [];
  const pending = new Set();
  if (mappings.length === 0) {
    return { loaded, pending: [] };
  }
  const tried = new Set();
  let uris = load.missing();
  while (uris.length > 0) {
    uris.forEach((uri) => {
      tried.add(uri);
      // a document loaded for another URI may have declared this one
      const source = load.knows(uri) ? undefined : sourceof(mappings, uri);
      if (!source || load.alias(uri, source.location)) {
        return;
      }
      const { location, remote } = source;
      if (remote) {
        if (!Object.hasOwn(fetched, location)) {
          pending.add(location);
        } else if (isobject(fetched[location])) {
          // the same fetched schemas may be documented again
          loaded.push(load(nameof(location), structuredClone(fetched[location]), uri, location));
        }
        return;
      }
      let schema;
      try {
        schema = readSchemaFile(location);
        if (!isobject(schema)) {
          throw new Error('not a JSON Schema object');
        }
      } catch (e) {
        // the reference itself is reported when it is documented, as it cannot be resolved
        if (!quiet) {
          // eslint-disable-next-line no-console
          console.error(`cannot load ${uri}: ${e.message}`);
        }
        return;
      }
      loaded.push(load(location, schema, uri));
    });
    uris = load.missing().filter((uri) => !tried.has(uri));
  }
  return { loaded, pending: [...pending] };
}

/**
 * Fetches a schema, as YAML if its URL ends in `.yaml` or `.yml` or the server says it is YAML,
 * as JSON otherwise.
 * @param {string} url
 * @returns {Promise<any>} the schema
 */
async function fetchschema(url) {
  const response = await fetch(url, {
    headers: { accept: 'application/schema+json, application/json, application/yaml;q=0.9, */*;q=0.8' },
    redirect: 'follow',
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const text = await response.text();
  const yaml = /\.ya?ml$/i.test(new URL(response.url || url).pathname)
    || /yaml/i.test(response.headers.get('content-type') ?? '');
  const schema = parseSchema(text, url, yaml);
  if (!isobject(schema)) {
    throw new Error('not a JSON Schema object');
  }
  return schema;
}

/**
 * Fetches the documents that references point to under the prefixes of the `resolve` option
 * that have URLs as targets, also in documents that are fetched or loaded from files, until
 * no more are needed. Each URL is fetched once, and if that fails, it is reported.
 * @param {[string, any][]} documents name and content of each input schema, as for the loader
 * @param {Mapping[]} mappings see resolvers()
 * @returns {Promise<{ [url: string]: any }>} the fetched schemas by URL
 */
export async function fetchreferenced(documents, mappings) {
  /** @type {{ [url: string]: any }} */
  const fetched = {};
  const failed = new Set();
  for (;;) {
    // loading changes the schemas, which are documented later
    const load = loader();
    documents.forEach(([name, schema]) => load(name, structuredClone(schema)));
    const { pending } = loadreferenced(load, mappings, { fetched, quiet: true });
    const urls = pending.filter((url) => !failed.has(url));
    if (urls.length === 0) {
      return fetched;
    }
    // eslint-disable-next-line no-await-in-loop
    const results = await Promise.all(urls.map(async (url) => {
      try {
        return [url, await fetchschema(url)];
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error(`cannot load ${url}: ${e.cause?.code || e.cause?.message || e.message}`);
        return [url];
      }
    }));
    results.forEach(([url, schema]) => {
      if (schema) {
        fetched[url] = schema;
      } else {
        failed.add(url);
      }
    });
  }
}
