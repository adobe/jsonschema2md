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
const used = new Set();

// keywords whose value maps names to subschemas, but is not a schema itself
export const schemaMapKeywords = new Set([
  'properties', 'patternProperties', 'definitions', '$defs', 'dependentSchemas', 'dependencies',
]);

// keywords whose value is instance data or a list of names, never a subschema
export const nonSchemaKeywords = new Set([
  'examples', 'default', 'const', 'enum', 'required', 'dependentRequired', '$vocabulary',
]);

export function keyword(str) {
  used.add(str[0]);
  return str.join('');
}

/**
 * The keyword that makes a schema a reference to another schema: `$ref`, or the
 * `$dynamicRef` of 2020-12 and the `$recursiveRef` of 2019-09.
 * @param {any} schema
 * @returns {string | undefined}
 */
export function refkeyword(schema) {
  return [keyword`$ref`, keyword`$dynamicRef`, keyword`$recursiveRef`]
    .find((name) => typeof schema[name] === 'string' && schema[name] !== '');
}

export function report() {
  return used;
}
