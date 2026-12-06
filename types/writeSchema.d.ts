export type ExtendedJsonSchema = import("../types/api.js").ExtendedJsonSchema;
export type SchemaContent = import("../types/api.js").SchemaContent;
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
export declare function schemaOutPath(fileName: string, fullPath?: string, origindir?: string): string;
/**
 * Write the JSON Schemas to filesystem or an object
 * @param {Object} options
 * @param {string} [options.schemadir] - (optional) Directory where the files will be saved
 * @param {string} [options.origindir] - (optional) Directory where the files were loaded from
 * @returns {(schemas: ExtendedJsonSchema[]) => SchemaContent[]}
 */
export default function writeSchema({ schemadir, origindir }: {
    schemadir?: string;
    origindir?: string;
}): (schemas: ExtendedJsonSchema[]) => SchemaContent[];
