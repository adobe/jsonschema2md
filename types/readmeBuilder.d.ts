/**
 * Generate the README.md
 * @param {object} opts
 * @returns {(schemas: Array) => import('unist').Parent|null}
 */
export default function build({ readme, linkTitles, skipProperties }: object): (schemas: any[]) => import('unist').Parent | null;
