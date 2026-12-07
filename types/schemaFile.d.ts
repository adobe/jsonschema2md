/**
 * Parses a schema: as YAML if it is, as JSON otherwise.
 * @param {string} text - the schema as JSON or YAML
 * @param {string} name - the name of its file or its URL, for the format and errors
 * @param {boolean} [asyaml] - whether it is YAML; by default, if `name` ends in `.yaml` or `.yml`
 * @returns {any} the parsed content
 */
export declare function parseSchema(text: string, name: string, asyaml?: boolean): any;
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
