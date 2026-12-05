export default function build({ header, links, includeProperties, rewritelinks, linkTitles, exampleFormat, skipProperties: rawSkipProperties, singleFile, pagepath, }?: {
    exampleFormat?: string;
    header?: boolean;
    includeProperties?: any[];
    linkTitles?: boolean;
    links?: {};
    pagepath?: (schema: any) => string;
    rewritelinks?: (x: any) => any;
    singleFile?: boolean;
    skipProperties?: any[];
}): (schemas: any) => any;
