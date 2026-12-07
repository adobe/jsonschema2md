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
import GhSlugger from 'github-slugger';
import path from 'path';
import fs from 'fs-extra';
import { URL } from 'url';
import formatmeta from './formatInfo.js';
import { readSchemaFile } from './schemaFile.js';
import symbols, { url as urlsymbol, view as viewsymbol } from './symbols.js';
import {
  keyword, schemaMapKeywords, nonSchemaKeywords, refkeyword,
} from './keywords.js';
import {
  createindex, escapetoken, idof, ismodern, retrievaluri, unescapetoken,
} from './schemaIndex.js';

const myslug = Symbol('myslug');
const mapkeyword = Symbol('mapkeyword');
const reftitle = Symbol('reftitle');
const refid = Symbol('refid');
const baseuri = Symbol('baseuri');
const dialect = Symbol('dialect');
const dynamicscope = Symbol('dynamicscope');
// on a reference to a copy of a schema, see reference(): the copy
const viewsite = Symbol('viewsite');

// schema maps whose keys name their subschemas, so a key can stand in for a missing title.
// `patternProperties` keys are regular expressions, and `dependentSchemas` and `dependencies`
// keys name the property that triggers a subschema, not the subschema itself.
const namingKeywords = new Set(['properties', 'definitions', '$defs']);

/**
 * Loads the examples from `<name>.example.<num>.json` (or `.yaml`, `.yml`) files next to
 * the schema file, up to the first number without such a file.
 * @param {string} file
 * @param {number} [num=1]
 */
function loadExamples(file, num = 1) {
  const examplefile = ['json', 'yaml', 'yml']
    .map((ext) => path.resolve(path.dirname(file), path.basename(file).replace(/\..*$/, `.example.${num}.${ext}`)))
    .find((candidate) => fs.existsSync(candidate));
  if (!examplefile) {
    return [];
  }
  try {
    const example = readSchemaFile(examplefile);
    return [example, ...loadExamples(file, num + 1)];
  } catch {
    return [];
  }
}

const isobject = (value) => value !== null && typeof value === 'object';

// whether a keyword value contains schemas, which traverseSchema would document
const hasschema = (value) => isobject(value)
  && (!Array.isArray(value) || value.some(isobject));

/**
 * Rewrites a reference next to other keywords as what it means from 2019-09: all of the
 * referenced schema and its own keywords. The reference is appended to `allOf`, so that the
 * anchors and pointers into `allOf` still find their schemas.
 * @param {any} schema the raw schema, changed in place
 * @param {string} name the keyword of the reference, see refkeyword()
 */
function refasallof(schema, name) {
  const ref = schema[name];
  let allof = schema[keyword`allOf`] ?? [];
  if (!Array.isArray(allof)) {
    console.error('ignoring allOf that is not an array next to', ref);
    allof = [];
  }
  /* eslint-disable no-param-reassign */
  delete schema[name];
  schema[keyword`allOf`] = [...allof, { [name]: ref }];
  /* eslint-enable no-param-reassign */
}

/**
 * The part of a dynamic scope with the given names, which can be compared as `key`.
 * @param {Map<string, string>} scope
 * @param {Set<string>} names
 */
function restrict(scope, names) {
  const entries = [...scope]
    .filter(([name]) => names.has(name))
    .sort(([a], [b]) => (a < b ? -1 : 1));
  return { scope: new Map(entries), key: JSON.stringify(entries) };
}

const handler = ({
  root = '', key = '', fullpath = null, filename = '.', url = undefined, schemas, subschemas, resolving, index, sites, parent = null, slugger, customrefs,
  views, context = new Map(), view = undefined,
}) => {
  const meta = {};

  // The reference of a schema as declared, before resolving it copied the referenced schema
  // (and maybe the reference of that) into it. From 2019-09, the keywords next to a reference
  // apply as well, so they are kept to take precedence over the copied ones.
  const refsite = (schema, receiver) => {
    if (!sites.has(schema)) {
      const name = refkeyword(schema);
      const modern = name && ismodern(index.dialect(schema) ?? receiver[dialect]);
      if (modern && Object.entries(schema).some(([prop, value]) => prop !== name
        && !nonSchemaKeywords.has(prop) && hasschema(value))) {
        // Keywords with subschemas, like `properties`, can't take precedence over the referenced
        // ones, as both apply. So the schema is documented as what it means: all of the
        // referenced schema and its own keywords, on its own page.
        refasallof(schema, name);
        sites.set(schema, undefined);
      } else {
        sites.set(schema, name && {
          name,
          ref: schema[name],
          own: modern ? { ...schema } : undefined,
          modern,
        });
      }
    }
    return sites.get(schema);
  };

  // The schema at a location, as a reference in the given dynamic scope sees it. Where dynamic
  // references in its resource, or in resources it refers to, point elsewhere in that scope than
  // in the scope of the schema itself, the reference sees a copy of the resource in that scope.
  const reference = (location, scope, receiver, prop) => {
    const shared = schemas.files[location.file]?.[symbols.resolve](location.tokens);
    const names = isobject(shared) ? index.uses(location) : new Set();
    if (names.size === 0) {
      return shared;
    }
    const resource = index.resourceof(location);
    const entered = index.enter(scope, resource);
    const wanted = restrict(entered, names);
    if (wanted.key === restrict(shared[dynamicscope], names).key) {
      return shared;
    }
    const viewkey = `${resource}\n${wanted.key}`;
    if (!views.has(viewkey)) {
      const copy = index.copy(resource);
      if (copy) {
        // like a top-level schema, the copy has no parent to resolve its reference, see loader()
        const rootref = refkeyword(copy.schema);
        if (rootref) {
          refasallof(copy.schema, rootref);
        }
        const file = schemas.files[copy.file];
        copy.proxy = new Proxy(copy.schema, handler({
          root: `${receiver[symbols.pointer]}/${escapetoken(prop)}`,
          key: prop,
          parent: receiver,
          fullpath: file[symbols.fullpath],
          filename: file[symbols.filename],
          url: file[urlsymbol],
          schemas,
          subschemas,
          resolving,
          index,
          sites,
          slugger,
          customrefs,
          views,
          // the whole scope, as names loaded later may change what the copy depends on
          context: entered,
          view: viewkey,
        }));
      }
      views.set(viewkey, copy);
    }
    const copy = views.get(viewkey);
    if (!copy || copy.file !== location.file
      || copy.tokens.some((token, i) => location.tokens[i] !== token)) {
      return shared;
    }
    return copy.proxy[symbols.resolve](location.tokens.slice(copy.tokens.length));
  };

  // The keyword if this is a schema map (like `properties`) of a schema. The schema of a
  // property that is named like such a keyword is a member of a schema map, not a schema map.
  meta[mapkeyword] = () => (
    parent && schemaMapKeywords.has(key) && !parent[mapkeyword] ? key : undefined);

  const owntitle = (target) => {
    const title = target[keyword`title`];
    if (typeof title === 'string' && title !== '') {
      return title;
    }
    if (typeof target[reftitle] === 'string') {
      return target[reftitle];
    }
    if (namingKeywords.has(parent[mapkeyword])) {
      // an untitled property or definition is best described by its name
      return key;
    }
    return title;
  };

  meta[symbols.parent] = () => parent;
  meta[symbols.pointer] = () => root;
  // a reference to a copy is defined where the copied schema is
  meta[symbols.filename] = (target) => (
    target[viewsite] ? target[viewsite][symbols.filename] : filename);
  meta[symbols.fullpath] = (target) => (
    target[viewsite] ? target[viewsite][symbols.fullpath] : fullpath);
  meta[urlsymbol] = (target) => (target[viewsite] ? target[viewsite][urlsymbol] : url);
  meta[dynamicscope] = () => context;
  // a reference documents the schema it points to, which is a copy or not
  meta[viewsymbol] = (target) => (
    target[viewsite] || sites.get(target) ? target[viewsite]?.[viewsymbol] : view);
  meta[baseuri] = (target) => index.base(target) ?? (parent ? parent[baseuri] : undefined);
  meta[dialect] = (target) => index.dialect(target) ?? (parent ? parent[dialect] : undefined);
  meta[symbols.id] = (target, prop, receiver) => {
    // if the schema has it's own ID, use it. An ID like `#name` only names the schema.
    const own = idof(target, receiver[dialect]);
    if (own && !own.startsWith('#')) {
      // A relative ID is shown resolved, unless only against the location of the schema file.
      // A reference copied its ID from the referenced schema, so resolve it there.
      const absolute = index.id(target) ?? target[refid];
      return absolute && !/^(file|jsonschema2md):/.test(absolute) ? absolute : own;
    }
    if (parent) {
      // if we can determine the parent ID (by walking up the tree, use it)
      return parent[symbols.id];
    }
    return undefined;
  };
  meta[symbols.titles] = (target) => {
    if (parent) {
      // if we can determine the parent titles
      // then we append our own
      return [...parent[symbols.titles], owntitle(target)];
    }
    // otherwise, it's just our own
    if (typeof target.title === 'string') {
      return [target[keyword`title`]];
    }
    return [];
  };

  meta[symbols.resolve] = (target, prop, receiver) => (proppath) => {
    // console.log('trying to resolve', proppath, 'in', receiver[symbols.fullpath]);
    if (proppath === undefined) {
      return receiver;
    }
    const [head, ...tail] = typeof proppath === 'string'
      ? proppath.split('/').map(unescapetoken)
      : proppath;
    if ((head === '' || head === undefined) && tail.length === 0) {
      return receiver;
    } else if (head === '' || head === undefined) {
      return receiver[symbols.resolve](tail);
    }
    const next = receiver[head];
    // boolean schemas like `true` have nothing to resolve
    return next && typeof next === 'object' ? next[symbols.resolve](tail) : undefined;
  };

  meta[symbols.slug] = (target, prop, receiver) => {
    if (!receiver[myslug] && !parent && receiver[symbols.filename]) {
      // eslint-disable-next-line no-param-reassign
      receiver[myslug] = slugger.slug(receiver[symbols.filename].replace(/\..*$/, ''));
    }
    if (!receiver[myslug]) {
      const parentslug = parent[symbols.slug];
      const { title } = receiver;
      const name = unescapetoken(receiver[symbols.pointer].split('/').pop());
      if (typeof title === 'string') {
        // eslint-disable-next-line no-param-reassign
        receiver[myslug] = slugger.slug(`${parentslug}-${title || name}`);
      } else {
        // eslint-disable-next-line no-param-reassign
        receiver[myslug] = slugger.slug(`${parentslug}-${name}`);
      }
    }
    return receiver[myslug];
  };

  meta[symbols.meta] = (target, prop, receiver) => formatmeta(receiver, customrefs);

  return {
    ownKeys: (target) => Reflect.ownKeys(target),

    get: (target, prop, receiver) => {
      if (typeof meta[prop] === 'function') {
        return meta[prop](target, prop, receiver);
      }

      const retval = Reflect.get(target, prop, receiver);
      if (retval === undefined && receiver[symbols.fullpath] && prop === keyword`examples` && !receiver[symbols.parent]) {
        return loadExamples(receiver[symbols.fullpath], 1);
      }
      if (typeof retval === 'object' && retval !== null) {
        if (retval[symbols.filename]) {
          // Already proxied, e.g. copied in from a referenced schema. Its `$ref` (if any) has
          // been resolved against that schema's base URI and must not be resolved against ours.
          // This also stops at cycles of proxies that contain their own parent. A `$ref` that
          // could not be resolved when it was copied is not retried here, but is still resolved
          // when read through its own schema, which updates this copy too.
          return retval;
        }
        // a `$ref` that is not a string is a property named `$ref`, not a reference
        const site = refsite(retval, receiver);
        if (site && !resolving.has(retval)) {
          // cyclic $refs reach a schema again while it is still being resolved: leave it as it is
          resolving.add(retval);
          const {
            name, ref, own, modern,
          } = site;
          const [uri, pointer] = ref.split('#');
          // console.log('resolving ref', uri, pointer, 'from', receiver[symbols.fullpath]);
          const basedoc = uri || receiver[symbols.id];
          // `$dynamicRef` and `$recursiveRef` are resolved in the dynamic scope of the reference
          const scope = index.id(retval)
            ? index.enter(receiver[dynamicscope], index.id(retval))
            : receiver[dynamicscope];
          const location = index.target(
            name,
            ref,
            index.base(retval) ?? receiver[baseuri],
            modern ? scope : undefined,
          );
          let referenced = location ? reference(location, scope, receiver, prop) : undefined;

          // $ref is a URI-reference so basedoc might be an id URI or it might be a path

          if (referenced) {
            // found by its URI
          } else if (basedoc === undefined) {
            // same-document reference and no $id in scope: resolve against the document root
            let docroot = receiver;
            while (docroot[symbols.parent]) {
              docroot = docroot[symbols.parent];
            }
            referenced = docroot[symbols.resolve](pointer);
          } else if (schemas.known[basedoc]) {
            referenced = schemas.known[basedoc][symbols.resolve](pointer);
          } else if (fullpath && path.parse(basedoc)) {
            const basepath = path.dirname(fullpath);
            let reldoc = uri;

            // if uri is a URI then only try to resolve it locally if the scheme is 'file:'
            try {
              const urlinfo = new URL(uri);
              if (urlinfo.protocol === 'file:') {
                reldoc = uri.replace(/^file:\/\//, '');
              } else {
                reldoc = null;
              }
            } catch (err) {
              // console.log('Error parsing URL - ' + uri);
            }

            if (reldoc) {
              const refpath = path.resolve(basepath, reldoc);

              if (schemas.files[refpath]) {
                referenced = schemas.files[refpath][symbols.resolve](pointer);
              }
            }
          }

          // resolve() returns undefined when the pointer does not exist in the referenced schema
          if (referenced) {
            // inject the referenced schema into the current schema
            const slug = retval[myslug];
            const previous = retval[viewsite];
            Object.assign(retval, referenced);
            Object.assign(retval, own);
            // The referenced schema may itself be a reference relative to its own document;
            // keep ours.
            retval[name] = ref;
            // the ID copied from the referenced schema, resolved there
            retval[refid] = idof(referenced, referenced[dialect])
              ? referenced[symbols.id]
              : undefined;
            retval[viewsite] = referenced[viewsymbol] ? referenced : undefined;
            const moved = retval[viewsite] !== previous;
            // a $ref is titled like the schema it references, even if that title is just a name
            const [inherited] = referenced[symbols.titles].slice(-1);
            if (typeof inherited === 'string' && inherited !== '') {
              retval[reftitle] = inherited;
            }
            if (referenced[keyword`$id`] || slug === undefined || moved) {
              // Link to the referenced page. Object.assign only copied its slug if that was already
              // computed, so compute it here to not depend on evaluation order (e.g. the README).
              retval[myslug] = referenced[symbols.slug];
            } else {
              // Earlier links may already use this page's slug; resolving again must not change it,
              // unless it now documents another copy (after loading more schemas).
              retval[myslug] = slug;
            }
          } else if (!customrefs.includes(ref)) {
            // a `$ref` that allows custom properties is a marker that need not resolve
            console.error('cannot resolve', pointer === undefined ? basedoc : `${basedoc}#${pointer}`);
          }
          resolving.delete(retval);
        }

        // console.log('making new proxy from', target, prop, 'receiver', receiver[symbols.id]);
        let subschema;
        if (subschemas.has(retval)) {
          subschema = subschemas.get(retval);
        } else {
          subschema = new Proxy(retval, handler({
            root: `${root}/${escapetoken(prop)}`,
            key: prop,
            parent: receiver,
            fullpath,
            filename,
            url,
            schemas,
            subschemas,
            resolving,
            index,
            sites,
            slugger,
            customrefs,
            views,
            context: index.id(retval) ? index.enter(context, index.id(retval)) : context,
            view,
          }));

          subschemas.set(retval, subschema);
        }

        // A resolved $ref only carries a copy of the referenced schema's $id, so registering
        // it would make later $refs resolve against (and copy from) the $ref site itself,
        // wrapping proxies in ever deeper proxies on each access.
        // Neither would a copy, see reference().
        if (typeof subschema[keyword`$id`] === 'string' && !site && !view) {
          // stow away the schema for lookup
          // eslint-disable-next-line no-param-reassign
          schemas.known[subschema[keyword`$id`]] = subschema;
        }
        return subschema;
      }
      return retval;
    },
  };
};

/**
 * @param {Object} [options]
 * @param {string[]} [options.customPropertiesRefs=[]] `$ref`s that allow custom properties
 * when a schema lists one of them in its `allOf`. They are markers, so they are not reported
 * if they cannot be resolved.
 */
export default function loader({ customPropertiesRefs: customrefs = [] } = {}) {
  const schemas = {
    loaded: [],
    known: {},
    files: {},
  };

  const subschemas = new Map();

  const resolving = new Set();

  // URIs and anchors of all loaded schemas, to resolve references
  const index = createindex();

  // raw schema -> the reference it declares, see refsite()
  const sites = new WeakMap();

  // copies of schema resources in other dynamic scopes, see reference()
  const views = new Map();

  const slugger = new GhSlugger();

  // the key of each document read from a file or fetched in `schemas.files`, by the absolute path
  // of the file or the URL
  const sources = new Map();

  /**
   * Loads a schema document.
   * @param {string} name path of the schema file, or just its name if it was not read from one
   * @param {any} schema the schema
   * @param {string} [uri] for a schema loaded for a reference to a document that is not loaded,
   * see schemaResolver.js: the absolute URI of that document. The schema is known by it, and
   * relative references in it resolve against it, unless it declares an `$id`. URIs that loaded
   * schemas declare keep pointing to them.
   * @param {string} [url] the URL the schema was fetched from, if it was not read from a file
   */
  const load = (name, schema, uri, url) => {
    // console.log('loading', name);
    const filename = path.basename(name);
    const fullpath = url === undefined && name !== filename ? name : undefined;
    const file = url ?? fullpath ?? filename;
    index.add(file, schema, uri ?? retrievaluri(fullpath, filename), uri !== undefined);
    const source = url ?? (fullpath && path.resolve(fullpath));
    if (source && !sources.has(source)) {
      sources.set(source, file);
    }
    // A top-level schema has a page of its own, which it can't share with the referenced schema
    // like other references do. So it documents its own keywords and links to the referenced
    // schema as one it must also match, which is what a reference means from 2019-09, and
    // documents the earlier drafts best, too.
    const rootref = refkeyword(schema);
    if (rootref) {
      refasallof(schema, rootref);
    }
    const proxied = new Proxy(schema, handler({
      filename,
      fullpath,
      url,
      schemas,
      subschemas,
      resolving,
      index,
      sites,
      slugger,
      customrefs,
      views,
      context: index.enter(new Map(), index.base(schema)),
    }));
    schemas.loaded.push(proxied);
    if (proxied[keyword`$id`] && !(uri !== undefined && schemas.known[proxied[keyword`$id`]])) {
      // stow away the schema for lookup
      schemas.known[proxied[keyword`$id`]] = proxied;
    }

    schemas.files[file] = proxied;

    return proxied;
  };

  /**
   * The URIs of the documents that references point to, but that are not loaded.
   * @returns {string[]} absolute URIs without fragment
   */
  load.missing = () => index.missing();

  /**
   * Whether a document is known by a URI.
   * @param {string} uri absolute URI without fragment
   */
  load.knows = (uri) => index.knows(uri);

  /**
   * Makes the document read from a file or fetched from a URL also known by a URI, if it is
   * loaded.
   * @param {string} uri absolute URI without fragment
   * @param {string} source absolute path of the file, or the URL
   * @returns {boolean} whether the document is loaded
   */
  load.alias = (uri, source) => {
    const key = sources.get(source);
    if (key !== undefined) {
      index.alias(uri, key);
    }
    return key !== undefined;
  };

  return load;
}
