export default function build({ header, links, includeProperties, rewritelinks, linkTitles, exampleFormat, skipProperties: rawSkipProperties, singleFile, }?: {
    exampleFormat?: string;
    header?: boolean;
    includeProperties?: any[];
    linkTitles?: boolean;
    links?: {};
    rewritelinks?: (x: any) => any;
    singleFile?: boolean;
    skipProperties?: any[];
}): (schemas: any) => any;
