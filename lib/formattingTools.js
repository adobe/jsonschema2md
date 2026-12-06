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
import i from 'es2015-i18n-tag';
import s from './symbols.js';

const { default: i18n } = i;

export function gentitle(titles, type) {
  if (!Array.isArray(titles)) {
    return i18n`Untitled schema`;
  }
  const [firsttitle] = titles;
  const lasttitle = [...titles].pop();

  if (titles.length === 1 && firsttitle !== undefined) {
    return firsttitle;
  }
  if (lasttitle) {
    return lasttitle;
  }
  // the outermost schema with a title, usually the root schema
  const context = titles.slice(0, -1).find((title) => typeof title === 'string' && title !== '');
  if (typeof type === 'string') {
    return context === undefined ? i18n`Untitled ${type}` : i18n`Untitled ${type} in ${context}`;
  }
  if (context === undefined) {
    return i18n`Untitled schema`;
  }
  return i18n`Untitled undefined type in ${context}`;
}

/**
 * The URI-reference of a schema as shown in the documentation: the ID of the schema resource
 * that contains it, or else the name of its file, and the JSON Pointer from there to it.
 * @param {any} schema
 * @returns {string}
 */
export function schemaref(schema) {
  // a schema with an ID of its own is the root of a schema resource
  let resource = schema;
  while (resource[s.parent] && resource[s.parent][s.id] === resource[s.id]) {
    resource = resource[s.parent];
  }
  const base = schema[s.id] ?? schema[s.filename] ?? '';
  const pointer = schema[s.pointer].substring(resource[s.pointer].length);
  return pointer ? `${base}#${pointer}` : base;
}

export function gendescription(schema) {
  return (schema && schema[s.meta]) ? schema[s.meta].shortdescription : '';
}
