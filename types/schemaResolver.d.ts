export type Mapping = {
    prefix: string;
    target: string;
};
/**
 * @typedef {{ prefix: string, target: string }} Mapping
 */
/**
 * Parses the URI prefixes of the `resolve` option and where schemas under them are loaded from.
 * @param {{ [prefix: string]: string } | string[] | string} [resolve] an object from URI
 * prefixes to targets, or a list of `<prefix>=<target>` strings. A target is the path of a
 * folder or file, relative to the current directory.
 * @returns {Mapping[]} the mappings, longest prefix first
 */
export declare function resolvers(resolve?: {
    [prefix: string]: string;
} | string[] | string): Mapping[];
/**
 * The file a document is loaded from: the target of the longest prefix of its URI, followed by
 * the rest of the URI.
 * @param {Mapping[]} mappings see resolvers()
 * @param {string} uri absolute URI of the document, without fragment
 * @returns {string | undefined} the absolute path of the file, if a prefix matches
 */
export declare function sourceof(mappings: Mapping[], uri: string): string | undefined;
/**
 * Loads the documents that references in the loaded schemas point to under the prefixes of the
 * `resolve` option, then those that references in them point to, and so on. A document that is
 * known by its URI, e.g. as the `$id` of a loaded schema, is not loaded again.
 * @param {any} load the schema loader, see schemaProxy.js
 * @param {Mapping[]} mappings see resolvers()
 * @returns {any[]} the loaded documents
 */
export declare function loadreferenced(load: any, mappings: Mapping[]): any[];
