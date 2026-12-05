export type JsonSchema = import("../types/api.js").JsonSchema;
export type SchemaList = import("../types/api.js").SchemaList;
export type SchemaContent = import("../types/api.js").SchemaContent;
export type SchemaFiles = import("../types/api.js").SchemaFiles;
export type GeneratedOutput = import("../types/api.js").GeneratedOutput;
/**
 * @typedef {import("../types/api.js").JsonSchema} JsonSchema
 */
/**
 * @typedef {import("../types/api.js").SchemaList} SchemaList
 */
/**
 * @typedef {import("../types/api.js").SchemaContent} SchemaContent
 */
/**
 * @typedef {import("../types/api.js").SchemaFiles} SchemaFiles
 */
/**
 * @typedef {import("../types/api.js").GeneratedOutput} GeneratedOutput
 */
/**
 * Public API for jsonschema2md that can be used to turn JSON Schema files
 * into readable Markdown documentation.
 * @param {JsonSchema | SchemaFiles} schema JSON Schema input to get data from
 * @param {Object} options Additional options for generation
 * @param {string} [options.schemaPath] - (optional) Path to directory containing all JSON Schemas
 * or a single JSON Schema file. This will be considered as the baseURL.
 * @param {string} [options.outDir] - (optional) Path to output directory. Generating files will
 * be skipped if directory is not specified.
 * @param {{ [key:string]: string }} [options.metadata] - (optional) Add metadata elements to
 * .md files.
 * @param {string} [options.schemaOut] - (optional) Output JSON Schema files including
 * description and validated examples in the specified folder.
 * @param {boolean} [options.includeReadme=true] - (optional) Generate a README.md file in the
 * output directory.
 * @param {boolean} [options.linkTitles=true] - (optional) Render titles in Markdown links.
 * @param {{ [key:string]: string }[]} [options.links] - (optional) Add this file as a link
 * explaining the specified attribute.
 * @param {string} [options.i18n="locales/"] - (optional) Path to a locales folder with
 * JSON files used for internationalization.
 * @param {"en_US" | "de"} [options.language="en_US"] - (optional) Selected language.
 * @param {"json" | "yaml"} [options.exampleFormat="json"] - (optional) How to format
 * examples and default values.
 * @param {string[]} [options.includeProperties=[]] - (optional) Name of custom properties
 * which should be also in the description of an element.
 * @param {boolean} [options.header=true] - (optional) Whether or not to include the header
 * in markdown.
 * @param {string[]} [options.skipProperties=[]] - (optional) Name of a default property to
 * skip in markdown.
 * @param {boolean} [options.singleFile=false] - (optional) Generate a single Markdown file
 * per schema, inlining all property documentation instead of creating separate files.
 * @param {"flat" | "nested"} [options.layout="flat"] - (optional) Where to put the Markdown
 * files: all in the output directory (`flat`), or the files of the sub-schemas of each
 * top-level schema in a folder named like the top-level schema, e.g. `order/properties-items.md`
 * instead of `order-properties-items.md` (`nested`). Cannot be combined with `singleFile`.
 * @returns {GeneratedOutput} List of raw markdown that were generated from input schema.
 */
export declare function jsonschema2md(schema: JsonSchema | SchemaFiles, options: {
    schemaPath?: string;
    outDir?: string;
    metadata?: {
        [key: string]: string;
    };
    schemaOut?: string;
    includeReadme?: boolean;
    linkTitles?: boolean;
    links?: {
        [key: string]: string;
    }[];
    i18n?: string;
    language?: "en_US" | "de";
    exampleFormat?: "json" | "yaml";
    includeProperties?: string[];
    header?: boolean;
    skipProperties?: string[];
    singleFile?: boolean;
    layout?: "flat" | "nested";
}): GeneratedOutput;
/**
 * Main function used in the CLI.
 * @param {{ [key:string]: unknown }} args CLI arguments from user input
 * @returns The generated Markdown files to the specified output directory
 */
export declare function main(args: {
    [key: string]: unknown;
}): Promise<number>;
