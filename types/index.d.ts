export type JsonSchema = import("../types/api.js").JsonSchema;
export type SchemaList = import("../types/api.js").SchemaList;
export type SchemaContent = import("../types/api.js").SchemaContent;
export type SchemaFiles = import("../types/api.js").SchemaFiles;
export type GeneratedOutput = import("../types/api.js").GeneratedOutput;
/**
 * Fetches the schemas that `$ref`s point to under the prefixes of the `resolve` option that
 * have URLs, also in the schemas that are fetched or loaded from files, for the `fetched` option
 * of {@link jsonschema2md}. Each URL is fetched once. If that fails, it is reported, and the
 * schema is not loaded. Without such prefixes, nothing is fetched.
 * @param {JsonSchema | SchemaFiles} schema - JSON Schema input to get data from, as for
 * {@link jsonschema2md}
 * @param {object} [options] - the options for {@link jsonschema2md}
 * @param {{ [prefix: string]: string } | string[]} [options.resolve] - see {@link jsonschema2md}
 * @returns {Promise<{ [url: string]: JsonSchema }>} the fetched schemas by URL
 */
export declare function fetchSchemas(schema: JsonSchema | SchemaFiles, options?: {
    resolve?: {
        [prefix: string]: string;
    } | string[];
}): Promise<{
    [url: string]: JsonSchema;
}>;
/**
 * Public API for jsonschema2md that can be used to turn JSON Schema files
 * into readable Markdown documentation.
 * @param {JsonSchema | SchemaFiles} schema JSON Schema input to get data from. Entries with
 * a `fullPath` (and no `content`) are read from that file: as YAML if its name ends in `.yaml`
 * or `.yml`, as JSON otherwise.
 * @param {Object} options Additional options for generation
 * @param {string} [options.schemaPath] - (optional) Path to directory containing all JSON Schemas
 * or a single JSON Schema file. This directory (or the directory of the file) will be considered
 * as the baseURL.
 * @param {string} [options.outDir] - (optional) Path to output directory. Generating files will
 * be skipped if directory is not specified.
 * @param {string} [options.outFile] - (optional) Path to a Markdown file to write the
 * documentation of the only top-level schema to. Takes precedence over `outDir`. Implies
 * `singleFile` and no README. Throws an error if there is more than one top-level schema.
 * @param {{ [key:string]: string }} [options.metadata] - (optional) Add metadata elements to
 * .md files.
 * @param {string} [options.schemaOut] - (optional) Output JSON Schema files including
 * description and validated examples in the specified folder. Schemas whose file name ends in
 * `.yaml` or `.yml` are written as YAML. Schemas in subdirectories of `schemaPath` are written
 * to the same subdirectories of this folder.
 * @param {boolean} [options.includeReadme=true] - (optional) Generate a README.md file in the
 * output directory.
 * @param {string} [options.readmePath] - (optional) Path of the README file generated with
 * `includeReadme`, absolute or relative to the current directory. Its links to the pages in
 * `outDir` are relative to its location. Like all files, it is only written if `outDir` is
 * specified. Defaults to README.md in `outDir`.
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
 * @param {boolean} [options.header=false] - (optional) Whether or not to include the header
 * in markdown. Unlike the CLI's `--header`, it defaults to false.
 * @param {string[]} [options.skipProperties=[]] - (optional) Name of a default property to
 * skip in markdown. `readmeheading`, `readmeother` and `readmeversion` leave out the title,
 * the "Other Schemas" section and the version note of the README.
 * @param {boolean} [options.singleFile=false] - (optional) Generate a single Markdown file
 * per schema, inlining all property documentation instead of creating separate files.
 * @param {"flat" | "nested"} [options.layout="flat"] - (optional) Where to put the Markdown
 * files: all in the output directory (`flat`), or the files of the sub-schemas of each
 * top-level schema in a folder named like the top-level schema, e.g. `order/properties-items.md`
 * instead of `order-properties-items.md` (`nested`). Cannot be combined with `singleFile`.
 * @param {number} [options.headingLevel=1] - (optional) Level of the top heading of each
 * Markdown file, an integer from 1 to 6. All other headings are moved down by the same
 * number of levels, but not below level 6.
 * @param {string | string[]} [options.customPropertiesRef] - (optional) `$ref`, or list of
 * `$ref`s, that allows custom properties when a schema lists it in its `allOf`, shown as
 * "Custom Properties: Allowed" in the header. It is a marker that need not resolve, so it
 * causes no "cannot resolve" warning. Defaults to the one of Adobe XDM,
 * `https://ns.adobe.com/xdm/common/extensible.schema.json#/definitions/@context`. An empty
 * string or list allows custom properties in no schema.
 * @param {{ [prefix: string]: string } | string[]} [options.resolve] - (optional) Where to load
 * schemas from that `$ref`s point to, but that are not loaded: an object from URI prefixes to
 * the paths of folders or files, relative to the current directory, or a list of
 * `<prefix>=<path>` strings. The longest prefix of the URI of the referenced document is
 * replaced by its path, e.g. with `{ 'https://example.com/schemas/': 'schemas/' }`,
 * `https://example.com/schemas/a/b.json` is loaded from `schemas/a/b.json`, as YAML if its name
 * ends in `.yaml` or `.yml`. The `$ref`s in such schemas are resolved the same way. They are
 * documented like the others, but not written to `schemaOut`. Instead of a path, a prefix can
 * have an http(s) URL, or an empty string for the prefix itself, to fetch the schemas under it
 * from there, which {@link fetchSchemas} does beforehand.
 * @param {{ [url: string]: JsonSchema }} [options.fetched] - (optional) The schemas that
 * {@link fetchSchemas} fetched for the `resolve` option. Schemas under prefixes with URLs that
 * are not among them are not loaded.
 * @returns {GeneratedOutput} List of raw markdown that were generated from input schema.
 */
export declare function jsonschema2md(schema: JsonSchema | SchemaFiles, options: {
    schemaPath?: string;
    outDir?: string;
    outFile?: string;
    metadata?: {
        [key: string]: string;
    };
    schemaOut?: string;
    includeReadme?: boolean;
    readmePath?: string;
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
    headingLevel?: number;
    customPropertiesRef?: string | string[];
    resolve?: {
        [prefix: string]: string;
    } | string[];
    fetched?: {
        [url: string]: JsonSchema;
    };
}): GeneratedOutput;
/**
 * Main function used in the CLI.
 * @param {{ [key:string]: unknown }} args CLI arguments from user input
 * @returns The generated Markdown files to the specified output directory
 */
export declare function main(args: {
    [key: string]: unknown;
}): Promise<number>;
