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
import fs from 'fs';
import path from 'path';
import { unified } from 'unified';
import parse from 'remark-parse';
import gfm from 'remark-gfm';
import { toString as stringify } from 'mdast-util-to-string';
import s, { url } from './symbols.js';
import { keyword } from './keywords.js';

function isabstract(schema) {
  return (schema.definitions !== undefined || schema[keyword`$defs`] !== undefined)
    && (!schema[keyword`properties`] || Object.keys(schema[keyword`properties`]).length === 0);
}

function isextensible(schema) {
  return schema.definitions !== undefined || schema[keyword`$defs`] !== undefined
    || schema[keyword`meta:extensible`] === true;
}

function isidentifiable(schema) {
  if (!schema[keyword`properties`]) {
    return 'undefined';
  }
  if (schema[keyword`properties`][keyword`@id`] && schema[keyword`properties`][keyword`@id`][keyword`type`] === 'string' && schema[keyword`properties`][keyword`@id`].format === 'uri') {
    return 'true';
  } else {
    return 'false';
  }
}

function iscustom(schema, customrefs) {
  return [...(schema[keyword`allOf`] || [])]
    .filter((e) => typeof e === 'object')
    .filter((e) => typeof e.$ref === 'string')
    .filter(({ $ref }) => customrefs.includes($ref))
    .length > 0;
}

function getdefined(schema) {
  // the schema file, or the URL of a fetched schema
  const link = schema[url] ?? schema[s.fullpath];
  if (schema[s.parent]) {
    return {
      text: `${schema[s.filename]}*`,
      link,
    };
  }
  return {
    text: schema[s.filename],
    link,
  };
}

function plaindescription(schema) {
  try {
    if (schema[s.fullpath] && !schema[s.parent]) {
      const fullPath = path.resolve(
        path.dirname(schema[s.fullpath]),
        schema[s.filename].replace(/\..*$/, '.description.md'),
      );
      // a file name without an extension would name the schema file itself
      if (fullPath === path.resolve(schema[s.fullpath])) {
        return schema[keyword`description`] || '';
      }
      const longdesc = fs.readFileSync(fullPath);
      return longdesc.toString();
    }
  } catch {
    return schema[keyword`description`] || '';
  }
  return schema[keyword`description`] || '';
}

function shorten(str) {
  return str.split('\n')[0].split('.')[0];
}

const parser = unified()
  .use(gfm)
  .use(parse);

function parsedescription(str) {
  const markdown = parser.parse(str);
  return {
    longdescription: markdown,
    shortdescription: shorten(stringify(markdown)),
    description: str,
  };
}

function parsecomment(str = '') {
  const markdown = parser.parse(str);
  return {
    longcomment: markdown,
    shortcomment: shorten(stringify(markdown)),
    comment: str,
  };
}

function getstatus(schema) {
  if (schema[keyword`deprecated`] === true) {
    return 'deprecated';
  }
  return schema[keyword`meta:status`] || undefined;
}

function getrestrictions(schema) {
  if (schema[keyword`readOnly`] === true && schema[keyword`writeOnly`] === true) {
    return 'secret';
  } else if (schema[keyword`readOnly`] === true) {
    return 'readOnly';
  } else if (schema[keyword`writeOnly`] === true) {
    return 'writeOnly';
  }
  return undefined;
}

/**
 * @param {any} schema
 * @param {string[]} [customrefs=[]] `$ref`s that allow custom properties when a schema lists
 * one of them in its `allOf`
 */
export default function formatmeta(schema, customrefs = []) {
  return {
    abstract: isabstract(schema),
    extensible: isextensible(schema),
    status: getstatus(schema),
    identifiable: isidentifiable(schema),
    custom: iscustom(schema, customrefs),
    additional: schema[keyword`additionalProperties`] !== false
      && schema[keyword`unevaluatedProperties`] !== false,
    definedin: getdefined(schema),
    restrictions: getrestrictions(schema),
    ...parsedescription(plaindescription(schema)),
    ...parsecomment(schema[keyword`$comment`]),
  };
}
