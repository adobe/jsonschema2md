/**
 * Reads a schema file (or an example file): as YAML if its name ends in `.yaml` or `.yml`,
 * as JSON otherwise.
 * @param {string} file - path of the file
 * @returns {any} the parsed content
 */
export declare function readSchemaFile(file: string): any;
/**
 * Writes a schema file in the format given by its name, see {@link readSchemaFile}.
 * @param {string} file - path of the file
 * @param {any} content - the schema
 */
export declare function writeSchemaFile(file: string, content: any): void;
