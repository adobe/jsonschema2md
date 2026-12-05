export type MarkdownAst = import("../types/api.js").MarkdownAst;
/**
 * @typedef {import("../types/api.js").MarkdownAst} MarkdownAst
 */
/**
 * Creates a function that moves the headings of a Markdown AST down so that
 * a level 1 heading ends up at the given level. All other headings are moved
 * by the same number of levels, but not below level 6.
 * @param {number} [level=1] - Level of the top heading, an integer from 1 to 6;
 * `undefined` or `null` mean 1
 * @returns {(tree: MarkdownAst) => MarkdownAst} returns the tree with its headings moved,
 * as a copy unless the level is 1
 * @throws {Error} if level is not an integer from 1 to 6
 */
export default function shiftheadings(level?: number): (tree: MarkdownAst) => MarkdownAst;
