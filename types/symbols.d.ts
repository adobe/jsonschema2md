export type UniqueSymbols = import("../types/api.js").UniqueSymbols;
/**
 * @typedef {import("../types/api.js").UniqueSymbols} UniqueSymbols
 */
export declare const filename: unique symbol;
export declare const fullpath: unique symbol;
/**
 * Set on schemas that are documented as a copy, because dynamic references in them point
 * elsewhere than in the original. Copies in the same dynamic scope have the same value.
 */
export declare const view: unique symbol;
/**
 * The URL a schema was fetched from, if it was not read from a file, see schemaResolver.js
 */
export declare const url: unique symbol;
/**
 * @type {UniqueSymbols}
 * */
declare const symbols: UniqueSymbols;
export default symbols;
