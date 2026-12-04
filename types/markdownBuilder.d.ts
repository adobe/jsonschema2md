export default function build({ header, links, includeProperties, rewritelinks, exampleFormat, skipProperties: rawSkipProperties, singleFile, }?: {
    links?: {};
    includeProperties?: any[];
    rewritelinks?: (x: any) => any;
    exampleFormat?: string;
    skipProperties?: any[];
    singleFile?: boolean;
}): (schemas: any) => any;
