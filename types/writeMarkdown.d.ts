export type MarkdownAst = import("../types/api.js").MarkdownAst;
export type MarkdownContent = import("../types/api.js").MarkdownContent;
export type ReadmeContent = import("../types/api.js").ReadmeContent;
export type MarkdownAstFiles = {
    [name: string]: MarkdownAst;
};
/**
 * @typedef {import("../types/api.js").MarkdownAst} MarkdownAst
 */
/**
 * @typedef {import("../types/api.js").MarkdownContent} MarkdownContent
 */
/**
 * @typedef {import("../types/api.js").ReadmeContent} ReadmeContent
 */
/**
 * @typedef {{ [name: string]: MarkdownAst }} MarkdownAstFiles
 */
/**
 * Write the Markdown to filesystem or an object
 * @param {Object} options
 * @param {string} [options.out] - (optional) Directory where the files will be saved
 * @param {string} [options.outFile] - (optional) File where the only file will be saved instead
 * @param {Function} [options.error] - (optional) Error logger
 * @param {Function} [options.info] - (optional) Info logger
 * @param {Function} [options.debug] - (optional) Debug logger
 * @param {{ [key: string]: string }} [options.meta] - (optional) Metadata to be added to Markdown
 * @returns {(astFiles: MarkdownAstFiles) => MarkdownContent[]}
 */
export declare function writemarkdown({ out, outFile, error, meta, }: {
    out?: string;
    outFile?: string;
    error?: Function;
    info?: Function;
    debug?: Function;
    meta?: {
        [key: string]: string;
    };
}): (astFiles: MarkdownAstFiles) => MarkdownContent[];
/**
 * Write the Readme Markdown to filesystem or an object
 * @param {Object} options
 * @param {string} [options.out] - (optional) Directory where the files will be saved
 * @param {string} [options.readmePath] - (optional) Path of the README file, absolute or
 * relative to `out` (default: README.md)
 * @param {Function} [options.error] - (optional) Error logger
 * @param {Function} [options.info] - (optional) Info logger
 * @param {Function} [options.debug] - (optional) Debug logger
 * @param {{ [key: string]: string }} [options.meta] - (optional) Metadata to be added to Markdown
 * @returns {(markdownAst: MarkdownAst) => ReadmeContent}
 */
export declare function writereadme({ out, readmePath, error, info, meta, }: {
    out?: string;
    readmePath?: string;
    error?: Function;
    info?: Function;
    debug?: Function;
    meta?: {
        [key: string]: string;
    };
}): (markdownAst: MarkdownAst) => ReadmeContent;
