/**
 * The dialect of schemas that declare no `$schema`, or one that is not a published draft.
 */
export declare const defaultdialect = "2020-12";
/**
 * The JSON Schema dialect that a `$schema` URI declares.
 * @param {unknown} uri
 * @returns {string | undefined} `draft-03` to `draft-07`, `2019-09` or `2020-12`, which is also
 * assumed for other URIs, like that of the OpenAPI 3.1 dialect. `undefined` if `uri` is not a
 * string, as the schema then has the dialect of the schema around it.
 */
export declare function dialectof(uri: unknown): string | undefined;
/**
 * From 2019-09, `$ref` applies next to its sibling keywords instead of replacing its schema.
 * Only schemas that declare draft-07 or earlier keep the earlier behavior.
 * @param {string | undefined} dialect `undefined` for schemas without a declared dialect
 */
export declare function ismodern(dialect: string | undefined): boolean;
/**
 * The URI-reference that a schema declares as its ID: `$id`, or `id` up to draft-04.
 * Many schemas that declare draft-04 use `$id` anyway, so that is the fallback.
 * @param {any} schema
 * @param {string | undefined} dialect
 * @returns {string | undefined}
 */
export declare function idof(schema: any, dialect: string | undefined): string | undefined;
/**
 * Escapes a reference token for a JSON Pointer, e.g. `a/b` gives `a~1b`.
 * @param {string} token
 */
export declare function escapetoken(token: string): string;
/**
 * Unescapes a reference token of a JSON Pointer, e.g. `a~1b` gives `a/b`.
 * @param {string} token
 */
export declare function unescapetoken(token: string): string;
/**
 * The tokens of the JSON Pointer in a URI fragment, e.g. `/$defs/a~1b` gives `$defs`, `a/b`.
 * @param {string} fragment percent-encoded, without `#`
 * @returns {string[]}
 */
export declare function pointertokens(fragment: string): string[];
/**
 * The URI a schema document was retrieved from, its initial base URI. Schemas that were
 * not read from a file are placed in a common directory, so they can refer to each other.
 * @param {string | undefined} fullpath
 * @param {string} filename
 */
export declare function retrievaluri(fullpath: string | undefined, filename: string): string;
/**
 * Indexes the base URIs, dialects, schema resources and anchors of schema documents, so
 * that references resolve like RFC 3986 and JSON Schema specify, regardless of which
 * parts of the documents have been read before.
 *
 * A dynamic scope, the schema resources entered on the way to a schema, is a Map from the names
 * of the `$dynamicAnchor`s declared in it, and `#` for `$recursiveAnchor: true`, to the URI of
 * the outermost resource that declares it.
 */
export declare function createindex(): {
    add: (file: string, document: any, retrieval: string, keep?: boolean) => void;
    alias: (uri: string, file: string) => void;
    missing: () => string[];
    /**
     * Whether a document is known by a URI
     * @param {string} uri absolute URI without fragment
     */
    knows: (uri: string) => boolean;
    locate: (reference: string, base: string) => {
        file: string;
        tokens: string[];
    } | undefined;
    target: (name: string, reference: string, base: string, scope?: Map<string, string>) => {
        file: string;
        tokens: string[];
    } | undefined;
    resourceof: ({ file, tokens }: {
        file: string;
        tokens: string[];
    }) => any;
    uses: (location: {
        file: string;
        tokens: string[];
    }) => Set<string>;
    enter: (scope: Map<string, string>, uri: string) => Map<string, string>;
    copy: (uri: string) => {
        schema: object;
        file: string;
        tokens: string[];
    } | undefined;
    /** @param {object} schema the raw schema */
    base: (schema: object) => any;
    /** @param {object} schema the raw schema */
    dialect: (schema: object) => any;
    /**
     * The absolute URI of the schema resource that a schema is the root of, if it declared an ID
     * @param {object} schema the raw schema
     */
    id: (schema: object) => any;
};
