export default function formatmeta(schema: any): {
    longdescription: import("mdast").Root;
    shortdescription: any;
    description: any;
    longcomment: import("mdast").Root;
    shortcomment: any;
    comment: string;
    abstract: boolean;
    extensible: boolean;
    status: any;
    identifiable: string;
    custom: boolean;
    additional: boolean;
    definedin: {
        text: any;
        link: any;
    };
    restrictions: string;
};
