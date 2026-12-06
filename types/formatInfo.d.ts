/**
 * @param {any} schema
 * @param {string[]} [customrefs=[]] `$ref`s that allow custom properties when a schema lists
 * one of them in its `allOf`
 */
export default function formatmeta(schema: any, customrefs?: string[]): {
    longdescription: import("mdast").Root;
    shortdescription: any;
    description: any;
    longcomment: import("mdast").Root;
    shortcomment: any;
    comment: string;
    abstract: boolean;
    extensible: boolean;
    status: any;
    identifiable: string;
    custom: boolean;
    additional: boolean;
    definedin: {
        text: any;
        link: any;
    };
    restrictions: string;
};
