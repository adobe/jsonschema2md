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
import fs from 'fs-extra';
import * as yaml from 'js-yaml';

/**
 * @param {string} file
 */
function isYaml(file) {
  return /\.ya?ml$/i.test(file);
}

/**
 * Reads a schema file (or an example file): as YAML if its name ends in `.yaml` or `.yml`,
 * as JSON otherwise.
 * @param {string} file - path of the file
 * @returns {any} the parsed content
 */
export function readSchemaFile(file) {
  if (!isYaml(file)) {
    return fs.readJSONSync(file);
  }
  const text = fs.readFileSync(file, 'utf8');
  try {
    // The core schema has no timestamps or binary data, and the JSON round trip turns aliases
    // into copies, so the result is the same as reading the equivalent JSON file.
    return JSON.parse(JSON.stringify(yaml.load(text, { schema: yaml.CORE_SCHEMA })));
  } catch (e) {
    throw new Error(`${file}: ${e.message}`);
  }
}

/**
 * Writes a schema file in the format given by its name, see {@link readSchemaFile}.
 * @param {string} file - path of the file
 * @param {any} content - the schema
 */
export function writeSchemaFile(file, content) {
  if (isYaml(file)) {
    fs.outputFileSync(file, yaml.dump(content, { noRefs: true }));
  } else {
    fs.outputJsonSync(file, content);
  }
}
