/**
 * Maps the schemas to the paths of their Markdown pages, relative to the output directory and
 * with forward slashes.
 *
 * In the `flat` layout, all pages are in the output directory: `order-properties-items.md`.
 * In the `nested` layout, the page of each top-level schema stays there (`order.md`), while the
 * pages of its sub-schemas go into a folder named like it, without the repeated prefix:
 * `order/properties-items.md`.
 * @param {Iterable<any>} schemas all schemas that get a page
 * @param {string} [layout='flat'] `flat` or `nested`
 * @returns {(schema: any) => string} the path of the page of a schema
 */
export declare function pagepaths(schemas: Iterable<any>, layout?: string): (schema: any) => string;
/**
 * The relative link from one page to another, both given as paths relative to the output
 * directory, e.g. `../order.md` from `order/properties-items.md` to `order.md`.
 * @param {string} from path of the linking page
 * @param {string} to path of the linked page
 * @returns {string} relative link
 */
export declare function pagelink(from: string, to: string): string;
/**
 * Makes a relative link that is meant relative to the output directory work from a page.
 * Absolute links (`https://…`, `/…`) and anchors (`#…`) are returned unchanged.
 * @param {string} page path of the linking page, relative to the output directory
 * @param {string} url the link
 * @returns {string} the link relative to the page
 */
export declare function outlink(page: string, url: string): string;
