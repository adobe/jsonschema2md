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
import s from './symbols.js';

/**
 * Maps the schemas to the paths of their Markdown pages, relative to the output directory and
 * with forward slashes.
 *
 * In the `flat` layout, all pages are in the output directory: `order-properties-items.md`.
 * In the `nested` layout, the page of each top-level schema stays there (`order.md`), while the
 * pages of its sub-schemas go into a folder named like it, without the repeated prefix:
 * `order/properties-items.md`.
 * @param {Iterable<any>} schemas all schemas that get a page
 * @param {string} [layout='flat'] `flat` or `nested`
 * @returns {(schema: any) => string} the path of the page of a schema
 */
export function pagepaths(schemas, layout = 'flat') {
  if (layout !== 'nested') {
    return (schema) => `${schema[s.slug]}.md`;
  }
  // Slugs are computed lazily, and changing the order in which they are computed changes them,
  // so only the slugs of the top-level schemas are computed in advance.
  let rootslugs;
  const nestedpath = (schema, slug) => {
    if (!schema[s.parent] || rootslugs.includes(slug)) {
      return `${slug}.md`;
    }
    let root = schema;
    while (root[s.parent]) {
      root = root[s.parent];
    }
    // A `$ref` can reuse the slug of the referenced page, which belongs to another top-level schema
    const folder = [root[s.slug], ...rootslugs]
      .find((rootslug) => slug.length > rootslug.length + 1 && slug.startsWith(`${rootslug}-`));
    // Slugs are unique, and `<folder>/<rest>.md` stands for the slug `<folder>-<rest>`, so no two
    // slugs get the same path.
    return folder ? `${folder}/${slug.substring(folder.length + 1)}.md` : `${slug}.md`;
  };

  // `$ref`s share the page of the referenced schema, so a slug keeps the path it got first
  const paths = new Map();
  return (schema) => {
    if (!rootslugs) {
      rootslugs = Array.from(schemas)
        .filter((candidate) => !candidate[s.parent])
        .map((candidate) => candidate[s.slug])
        // longest first: of `foo` and `foo-bar`, `foo-bar-baz` more likely belongs to `foo-bar`
        .sort((a, b) => b.length - a.length);
    }
    const slug = schema[s.slug];
    if (!paths.has(slug)) {
      paths.set(slug, nestedpath(schema, slug));
    }
    return paths.get(slug);
  };
}

/**
 * The relative link from one page to another, both given as paths relative to the output
 * directory, e.g. `../order.md` from `order/properties-items.md` to `order.md`.
 * @param {string} from path of the linking page
 * @param {string} to path of the linked page
 * @returns {string} relative link
 */
export function pagelink(from, to) {
  return path.posix.relative(path.posix.dirname(`/${from}`), `/${to}`);
}

/**
 * Makes a relative link that is meant relative to the output directory work from a page.
 * Absolute links (`https://…`, `/…`) and anchors (`#…`) are returned unchanged.
 * @param {string} page path of the linking page, relative to the output directory
 * @param {string} url the link
 * @returns {string} the link relative to the page
 */
export function outlink(page, url) {
  const up = path.posix.relative(path.posix.dirname(`/${page}`), '/');
  if (!up || typeof url !== 'string' || /^([a-z][a-z0-9+.-]*:|[/#\\])/i.test(url)) {
    return url;
  }
  return `${up}/${url}`;
}
