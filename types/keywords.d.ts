export declare const schemaMapKeywords: Set<string>;
export declare const nonSchemaKeywords: Set<string>;
export declare function keyword(str: any): any;
/**
 * The keyword that makes a schema a reference to another schema: `$ref`, or the
 * `$dynamicRef` of 2020-12 and the `$recursiveRef` of 2019-09.
 * @param {any} schema
 * @returns {string | undefined}
 */
export declare function refkeyword(schema: any): string | undefined;
export declare function report(): Set<any>;
