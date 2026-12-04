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

import { list } from 'ferrum';
import s from './symbols.js';

const { parent } = s;

// keywords whose value maps names to subschemas, but is not a schema itself
const schemaMapKeywords = new Set([
  'properties', 'patternProperties', 'definitions', '$defs', 'dependentSchemas', 'dependencies',
]);

// keywords whose value is instance data or a list of names, never a subschema
const nonSchemaKeywords = new Set([
  'examples', 'default', 'const', 'enum', 'required', 'dependentRequired', '$vocabulary',
]);

/**
 * Collects a value in schema position: objects are schemas, arrays are lists of schemas.
 * Keywords are only interpreted on schemas, so a property that happens to be named like
 * a keyword (e.g. `properties`) is still treated as a schema.
 */
function reducer({ seen, ids }, schema) {
  if (schema
    && schema[parent]
    && (seen.has(schema) || (schema.$id && ids.indexOf(schema.$id) >= 0))) {
    return { seen, ids };
  } else if (Array.isArray(schema)) {
    return schema.reduce(reducer, { seen, ids });
  } else if (schema && typeof schema === 'object') {
    seen.add(schema);
    if (schema.$id) {
      ids.push(schema.$id);
    }
    return Object.keys(schema)
      .filter((key) => !nonSchemaKeywords.has(key))
      .reduce((acc, key) => {
        const value = schema[key];
        if (schemaMapKeywords.has(key) && value && typeof value === 'object' && !Array.isArray(value)) {
          return Object.values(value).reduce(reducer, acc);
        }
        return reducer(acc, value);
      }, { seen, ids });
  }
  return { seen, ids };
}

/**
 * Traverses a Schema node (containing a JSON Schema) to find sub-schemas,
 * which are then emitted as asequence.
 * @param {Schema} node
 */
export default function traverse(schemas) {
  return Array.from(list(schemas).reduce(reducer, { seen: new Set(), ids: [] }).seen);
}
