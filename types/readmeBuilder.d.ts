/**
 * Generate the README.md
 * @param {object} opts
 * @param {boolean} [opts.readme=true] generate the README
 * @param {boolean} [opts.linkTitles=true] render titles in links
 * @param {string} [opts.linkBase='.'] directory of the pages relative to the README, with
 * posix separators
 * @returns {(schemas: Array) => import('unist').Parent|null}
 */
export default function build({ readme, linkTitles, linkBase }: {
    readme?: boolean;
    linkTitles?: boolean;
    linkBase?: string;
}): (schemas: any[]) => import('unist').Parent | null;
