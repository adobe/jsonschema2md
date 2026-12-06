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
import fs from 'fs-extra';
import path from 'path';
import s from './symbols.js';
import { readSchemaFile, writeSchemaFile } from './schemaFile.js';

/**
 * @typedef {import("../types/api.js").ExtendedJsonSchema} ExtendedJsonSchema
 */
/**
 * @typedef {import("../types/api.js").SchemaContent} SchemaContent
 */

/**
 * Path of a schema file in the directory the schemas are written to: its path relative to the
 * directory the schemas were loaded from, so that schemas in subdirectories stay in them, or
 * just its file name if it was not loaded from a file in that directory.
 * @param {string} fileName - name of the schema file
 * @param {string} [fullPath] - (optional) path the schema file was loaded from
 * @param {string} [origindir] - (optional) directory the schemas were loaded from
 * @returns {string} relative path of the schema file
 */
export function schemaOutPath(fileName, fullPath, origindir) {
  if (fullPath && origindir) {
    const relativePath = path.relative(origindir, fullPath);
    const outside = relativePath.split(path.sep)[0] === '..' || path.isAbsolute(relativePath);
    if (relativePath && !outside) {
      return relativePath;
    }
  }
  return fileName;
}

/**
 * Write the JSON Schemas to filesystem or an object
 * @param {Object} options
 * @param {string} [options.schemadir] - (optional) Directory where the files will be saved
 * @param {string} [options.origindir] - (optional) Directory where the files were loaded from
 * @returns {(schemas: ExtendedJsonSchema[]) => SchemaContent[]}
 */
export default function writeSchema({ schemadir, origindir }) {
  return (schemas) => {
    // eslint-disable-next-line no-console
    console.log('preparing schemas');

    const realschemas = Object.values(schemas).filter((schema) => !schema[s.parent]);
    return realschemas.map((schema) => {
      const fileName = schema[s.filename];
      const inputPath = schema[s.fullpath] || (origindir && path.join(origindir, fileName));
      let content = schema;

      if (inputPath && fs.existsSync(inputPath)) {
        content = readSchemaFile(inputPath);
        if (schema[s.meta] && schema[s.meta].description) {
          // copy description from external file
          content.description = schema[s.meta].description;
        }
        if (schema.examples && Array.isArray(schema.examples) && schema.examples.length > 0) {
          // copy examples from external files
          content.examples = [...schema.examples];
        }
      }

      let fullPath;
      if (schemadir) {
        // eslint-disable-next-line no-console
        console.log('writing schemas to', schemadir);
        fullPath = path.resolve(schemadir, schemaOutPath(fileName, schema[s.fullpath], origindir));
        writeSchemaFile(fullPath, content);
      }

      return {
        fileName,
        fullPath,
        content,
      };
    });
  };
}
