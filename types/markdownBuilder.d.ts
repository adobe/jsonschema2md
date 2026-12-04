export default function build({ header, links, includeProperties, rewritelinks, exampleFormat, skipProperties: rawSkipProperties, singleFile, }?: {
    exampleFormat?: string;
    header?: boolean;
    includeProperties?: any[];
    links?: {};
    rewritelinks?: (x: any) => any;
    singleFile?: boolean;
    skipProperties?: any[];
}): (schemas: any) => any;
