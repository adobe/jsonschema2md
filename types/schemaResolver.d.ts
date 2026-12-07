export type Mapping = {
    prefix: string;
    target: string;
    remote: boolean;
};
/**
 * Parses the URI prefixes of the `resolve` option and where schemas under them are loaded from.
 * @param {{ [prefix: string]: string } | string[] | string} [resolve] an object from URI
 * prefixes to targets, or a list of `<prefix>=<target>` strings. A target is the path of a
 * folder or file, relative to the current directory, or an http(s) URL to fetch schemas from.
 * Without target, or with an empty one, schemas are fetched from their URIs.
 * @returns {Mapping[]} the mappings, longest prefix first
 */
export declare function resolvers(resolve?: {
    [prefix: string]: string;
} | string[] | string): Mapping[];
/**
 * Where a document is loaded from: the target of the longest prefix of its URI, followed by the
 * rest of the URI.
 * @param {Mapping[]} mappings see resolvers()
 * @param {string} uri absolute URI of the document, without fragment
 * @returns {{ location: string, remote: boolean } | undefined} the absolute path of the file,
 * or the URL to fetch, if a prefix matches
 */
export declare function sourceof(mappings: Mapping[], uri: string): {
    location: string;
    remote: boolean;
} | undefined;
/**
 * Loads the documents that references in the loaded schemas point to under the prefixes of the
 * `resolve` option, then those that references in them point to, and so on. A document that is
 * known by its URI, e.g. as the `$id` of a loaded schema, is not loaded again. Documents under
 * prefixes with URLs as targets are taken from the fetched schemas, see fetchreferenced().
 * @param {any} load the schema loader, see schemaProxy.js
 * @param {Mapping[]} mappings see resolvers()
 * @param {object} [options]
 * @param {{ [url: string]: any }} [options.fetched] the schemas fetched by URL
 * @param {boolean} [options.quiet=false] whether to leave files that cannot be read unreported
 * @returns {{ loaded: any[], pending: string[] }} the loaded documents, and the URLs of the
 * documents to load that are not fetched
 */
export declare function loadreferenced(load: any, mappings: Mapping[], { fetched, quiet }?: {
    fetched?: {
        [url: string]: any;
    };
    quiet?: boolean;
}): {
    loaded: any[];
    pending: string[];
};
/**
 * Fetches the documents that references point to under the prefixes of the `resolve` option
 * that have URLs as targets, also in documents that are fetched or loaded from files, until
 * no more are needed. Each URL is fetched once, and if that fails, it is reported.
 * @param {[string, any][]} documents name and content of each input schema, as for the loader
 * @param {Mapping[]} mappings see resolvers()
 * @returns {Promise<{ [url: string]: any }>} the fetched schemas by URL
 */
export declare function fetchreferenced(documents: [string, any][], mappings: Mapping[]): Promise<{
    [url: string]: any;
}>;
