/**
 * @param {Object} [options]
 * @param {string[]} [options.customPropertiesRefs=[]] `$ref`s that allow custom properties
 * when a schema lists one of them in its `allOf`. They are markers, so they are not reported
 * if they cannot be resolved.
 */
export default function loader({ customPropertiesRefs: customrefs }?: {
    customPropertiesRefs?: string[];
}): (/** @type {string} */ name: string, /** @type {any} */ schema: any) => any;
