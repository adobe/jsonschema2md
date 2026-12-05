/**
 * Generate the README.md
 * @param {object} opts
 * @param {boolean} [opts.readme=true] generate the README
 * @param {boolean} [opts.linkTitles=true] render titles in links
 * @param {string} [opts.linkBase='.'] directory of the pages relative to the README, with
 * posix separators
 * @param {(schema: object) => string} [opts.pagepath] path of the page of a schema, relative to
 * the output directory
 * @param {string[]} [opts.skipProperties=[]] parts to leave out: `readmeheading`,
 * `readmeother` and `readmeversion`
 * @returns {(schemas: Array) => import('unist').Parent|null}
 */
export default function build({ readme, linkTitles, linkBase, pagepath, skipProperties, }: {
    readme?: boolean;
    linkTitles?: boolean;
    linkBase?: string;
    pagepath?: (schema: object) => string;
    skipProperties?: string[];
}): (schemas: any[]) => import('unist').Parent | null;
