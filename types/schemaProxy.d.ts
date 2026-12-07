/**
 * @param {Object} [options]
 * @param {string[]} [options.customPropertiesRefs=[]] `$ref`s that allow custom properties
 * when a schema lists one of them in its `allOf`. They are markers, so they are not reported
 * if they cannot be resolved.
 */
export default function loader({ customPropertiesRefs: customrefs }?: {
    customPropertiesRefs?: string[];
}): {
    (name: string, schema: any, uri?: string, url?: string): any;
    /**
     * The URIs of the documents that references point to, but that are not loaded.
     * @returns {string[]} absolute URIs without fragment
     */
    missing: () => string[];
    /**
     * Whether a document is known by a URI.
     * @param {string} uri absolute URI without fragment
     */
    knows: (uri: string) => boolean;
    /**
     * Makes the document read from a file or fetched from a URL also known by a URI, if it is
     * loaded.
     * @param {string} uri absolute URI without fragment
     * @param {string} source absolute path of the file, or the URL
     * @returns {boolean} whether the document is loaded
     */
    alias: (uri: string, source: string) => boolean;
};
