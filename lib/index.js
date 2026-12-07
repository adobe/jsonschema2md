/*
 * Copyright 2019 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */
/* @ts-check */
import yargs from 'yargs';
import fs from 'fs-extra';
import { readdirpPromise } from 'readdirp';
import {
  iter, pipe, filter, map, obj,
} from 'ferrum';
import nodepath from 'path';
import { i18nConfig } from 'es2015-i18n-tag';
import { fileURLToPath } from 'url';
import traverse from './traverseSchema.js';
import build from './markdownBuilder.js';
import { writereadme, writemarkdown } from './writeMarkdown.js';
import readme from './readmeBuilder.js';
import loader from './schemaProxy.js';
import s from './symbols.js';
import writeSchema, { schemaOutPath } from './writeSchema.js';
import { pagepaths } from './pagePath.js';
import shiftheadings from './headingLevel.js';
import { readSchemaFile } from './schemaFile.js';
import { fetchreferenced, loadreferenced, resolvers } from './schemaResolver.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = nodepath.dirname(__filename);

const { debug, info, error } = console;

// the `$ref` that Adobe XDM schemas list in `allOf` to allow custom properties, see
// https://github.com/adobe/xdm/blob/master/docs/extensions.md
const defaultCustomPropertiesRef = 'https://ns.adobe.com/xdm/common/extensible.schema.json#/definitions/@context';

/**
 * @typedef {import("../types/api.js").JsonSchema} JsonSchema
 */
/**
 * @typedef {import("../types/api.js").SchemaList} SchemaList
 */
/**
 * @typedef {import("../types/api.js").SchemaContent} SchemaContent
 */
/**
 * @typedef {import("../types/api.js").SchemaFiles} SchemaFiles
 */
/**
 * @typedef {import("../types/api.js").GeneratedOutput} GeneratedOutput
 */

/**
 * The name and content of each input schema.
 * @param {JsonSchema | SchemaFiles} schema
 * @returns {[string, JsonSchema][]}
 */
function documents(schema) {
  /** @type {SchemaFiles} */
  const normalized = Array.isArray(schema)
    ? schema
    : [{ fileName: 'definition.schema.json', content: schema }];
  // Checking if data contains the file path or its contents (JSON schema)
  return normalized.map(({ fileName, fullPath, content }) => (!content && fullPath
    ? [fullPath, readSchemaFile(fullPath)]
    : [fileName, content]));
}

/**
 * Fetches the schemas that `$ref`s point to under the prefixes of the `resolve` option that
 * have URLs, also in the schemas that are fetched or loaded from files, for the `fetched` option
 * of {@link jsonschema2md}. Each URL is fetched once. If that fails, it is reported, and the
 * schema is not loaded. Without such prefixes, nothing is fetched.
 * @param {JsonSchema | SchemaFiles} schema - JSON Schema input to get data from, as for
 * {@link jsonschema2md}
 * @param {object} [options] - the options for {@link jsonschema2md}
 * @param {{ [prefix: string]: string } | string[]} [options.resolve] - see {@link jsonschema2md}
 * @returns {Promise<{ [url: string]: JsonSchema }>} the fetched schemas by URL
 */
export async function fetchSchemas(schema, options = {}) {
  const mappings = resolvers(options.resolve);
  if (!mappings.some(({ remote }) => remote)) {
    return {};
  }
  return fetchreferenced(documents(schema), mappings);
}

/**
 * Public API for jsonschema2md that can be used to turn JSON Schema files
 * into readable Markdown documentation.
 * @param {JsonSchema | SchemaFiles} schema JSON Schema input to get data from. Entries with
 * a `fullPath` (and no `content`) are read from that file: as YAML if its name ends in `.yaml`
 * or `.yml`, as JSON otherwise.
 * @param {Object} options Additional options for generation
 * @param {string} [options.schemaPath] - (optional) Path to directory containing all JSON Schemas
 * or a single JSON Schema file. This directory (or the directory of the file) will be considered
 * as the baseURL.
 * @param {string} [options.outDir] - (optional) Path to output directory. Generating files will
 * be skipped if directory is not specified.
 * @param {string} [options.outFile] - (optional) Path to a Markdown file to write the
 * documentation of the only top-level schema to. Takes precedence over `outDir`. Implies
 * `singleFile` and no README. Throws an error if there is more than one top-level schema.
 * @param {{ [key:string]: string }} [options.metadata] - (optional) Add metadata elements to
 * .md files.
 * @param {string} [options.schemaOut] - (optional) Output JSON Schema files including
 * description and validated examples in the specified folder. Schemas whose file name ends in
 * `.yaml` or `.yml` are written as YAML. Schemas in subdirectories of `schemaPath` are written
 * to the same subdirectories of this folder.
 * @param {boolean} [options.includeReadme=true] - (optional) Generate a README.md file in the
 * output directory.
 * @param {string} [options.readmePath] - (optional) Path of the README file generated with
 * `includeReadme`, absolute or relative to the current directory. Its links to the pages in
 * `outDir` are relative to its location. Like all files, it is only written if `outDir` is
 * specified. Defaults to README.md in `outDir`.
 * @param {boolean} [options.linkTitles=true] - (optional) Render titles in Markdown links.
 * @param {{ [key:string]: string }[]} [options.links] - (optional) Add this file as a link
 * explaining the specified attribute.
 * @param {string} [options.i18n="locales/"] - (optional) Path to a locales folder with
 * JSON files used for internationalization.
 * @param {"en_US" | "de"} [options.language="en_US"] - (optional) Selected language.
 * @param {"json" | "yaml"} [options.exampleFormat="json"] - (optional) How to format
 * examples and default values.
 * @param {string[]} [options.includeProperties=[]] - (optional) Name of custom properties
 * which should be also in the description of an element.
 * @param {boolean} [options.header=false] - (optional) Whether or not to include the header
 * in markdown. Unlike the CLI's `--header`, it defaults to false.
 * @param {string[]} [options.skipProperties=[]] - (optional) Name of a default property to
 * skip in markdown. `readmeheading`, `readmeother` and `readmeversion` leave out the title,
 * the "Other Schemas" section and the version note of the README.
 * @param {boolean} [options.singleFile=false] - (optional) Generate a single Markdown file
 * per schema, inlining all property documentation instead of creating separate files.
 * @param {"flat" | "nested"} [options.layout="flat"] - (optional) Where to put the Markdown
 * files: all in the output directory (`flat`), or the files of the sub-schemas of each
 * top-level schema in a folder named like the top-level schema, e.g. `order/properties-items.md`
 * instead of `order-properties-items.md` (`nested`). Cannot be combined with `singleFile`.
 * @param {number} [options.headingLevel=1] - (optional) Level of the top heading of each
 * Markdown file, an integer from 1 to 6. All other headings are moved down by the same
 * number of levels, but not below level 6.
 * @param {string | string[]} [options.customPropertiesRef] - (optional) `$ref`, or list of
 * `$ref`s, that allows custom properties when a schema lists it in its `allOf`, shown as
 * "Custom Properties: Allowed" in the header. It is a marker that need not resolve, so it
 * causes no "cannot resolve" warning. Defaults to the one of Adobe XDM,
 * `https://ns.adobe.com/xdm/common/extensible.schema.json#/definitions/@context`. An empty
 * string or list allows custom properties in no schema.
 * @param {{ [prefix: string]: string } | string[]} [options.resolve] - (optional) Where to load
 * schemas from that `$ref`s point to, but that are not loaded: an object from URI prefixes to
 * the paths of folders or files, relative to the current directory, or a list of
 * `<prefix>=<path>` strings. The longest prefix of the URI of the referenced document is
 * replaced by its path, e.g. with `{ 'https://example.com/schemas/': 'schemas/' }`,
 * `https://example.com/schemas/a/b.json` is loaded from `schemas/a/b.json`, as YAML if its name
 * ends in `.yaml` or `.yml`. The `$ref`s in such schemas are resolved the same way. They are
 * documented like the others, but not written to `schemaOut`. Instead of a path, a prefix can
 * have an http(s) URL, or an empty string for the prefix itself, to fetch the schemas under it
 * from there, which {@link fetchSchemas} does beforehand.
 * @param {{ [url: string]: JsonSchema }} [options.fetched] - (optional) The schemas that
 * {@link fetchSchemas} fetched for the `resolve` option. Schemas under prefixes with URLs that
 * are not among them are not loaded.
 * @returns {GeneratedOutput} List of raw markdown that were generated from input schema.
 */
export function jsonschema2md(schema, options) {
  const {
    schemaPath,
    outDir,
    outFile,
    metadata,
    schemaOut,
    includeReadme,
    readmePath,
    linkTitles,
    links,
    i18n,
    language,
    exampleFormat,
    includeProperties,
    header,
    skipProperties,
    singleFile,
    layout,
    headingLevel,
    customPropertiesRef,
    resolve,
    fetched,
  } = options;
  if (!schema || typeof schema !== 'object') {
    throw Error('Input is not valid. Provide JSON schema either as Object or Array.');
  }
  if ((singleFile || outFile) && layout === 'nested') {
    throw Error('The nested layout cannot be combined with single-file mode or an output file, which have no pages for sub-schemas.');
  }
  const mappings = resolvers(resolve);
  const applyHeadingLevel = shiftheadings(headingLevel);
  const locales = i18n || nodepath.resolve(__dirname, 'locales');
  i18nConfig(fs.readJSONSync(nodepath.resolve(locales, `${language || 'en_US'}.json`)));
  let out = outDir;
  if (options.out) {
    // eslint-disable-next-line no-console
    console.warn("Options 'out' has been deprecated. Please, use 'outDir' instead");
    out = options.out;
  }
  if (outFile) {
    out = nodepath.dirname(outFile);
  }
  // a single schema file stands for the directory it is in
  const schemaDir = schemaPath && fs.statSync(schemaPath, { throwIfNoEntry: false })?.isFile()
    ? nodepath.dirname(schemaPath)
    : schemaPath;
  let meta = metadata;
  if (options.meta) {
    // eslint-disable-next-line no-console
    console.warn("Options 'meta' has been deprecated. Please, use 'metadata' instead");
    meta = options.meta;
  }

  const customPropertiesRefs = [].concat(customPropertiesRef ?? defaultCustomPropertiesRef)
    .filter((ref) => typeof ref === 'string' && ref !== '');
  const schemaLoader = loader({ customPropertiesRefs });

  // collect data about the schemas and turn everything into a big object
  const inputs = documents(schema).map(([name, content]) => schemaLoader(name, content));
  // the schemas that `$ref`s point to under the prefixes of `resolve`
  const external = new Set(loadreferenced(schemaLoader, mappings, { fetched }).loaded);
  // fetched schemas have no file
  const externalfiles = new Set([...external].map((item) => item[s.fullpath]).filter(Boolean));
  const allSchemas = traverse([...inputs, ...external]);

  // An output file holds the single page of the only top-level schema, and it can't hold the
  // pages of external schemas.
  const singleFileMode = singleFile || Boolean(outFile);
  const schemas = singleFileMode
    ? allSchemas.filter((item) => !item[s.parent] && !(outFile && external.has(item)))
    : allSchemas;

  if (outFile && schemas.length > 1) {
    throw Error(`Found ${schemas.length} top-level schemas, but the output file ${outFile} can only hold one. Use an output directory instead.`);
  }

  /**
   * @type {GeneratedOutput}
   */
  const output = {};

  const pagepath = pagepaths(schemas, layout);

  console.log('preparing schemas...');
  // external schemas are not copied, see rewritelinks
  output.schema = writeSchema({
    schemadir: schemaOut,
    origindir: schemaDir,
  })(schemas.filter((item) => !external.has(item)));

  if (includeReadme && !outFile) {
    console.log('preparing README...');
    const readmeFile = readmePath && nodepath.resolve(readmePath);
    // directory of the pages relative to the README, e.g. `schemas` for docs/index.md
    const linkBase = (readmeFile && out && nodepath.relative(
      nodepath.dirname(readmeFile),
      nodepath.resolve(out),
    ).split(nodepath.sep).join(nodepath.posix.sep)) || '.';
    output.readme = pipe(
      schemas,
      // build readme
      readme({
        readme: true,
        linkTitles,
        pagepath,
        linkBase,
        skipProperties,
      }),

      applyHeadingLevel,

      writereadme({
        out,
        readmePath: readmeFile,
        info,
        error,
        debug,
        meta,
      }),
    );
  }

  console.log('preparing documentation...');
  output.markdown = pipe(
    schemas,
    // generate Markdown ASTs
    build({
      header,
      links,
      includeProperties,
      exampleFormat,
      skipProperties,
      singleFile: singleFileMode,
      pagepath,
      rewritelinks: (origin, page = '') => {
        const mddir = out;
        // fetched schemas link to their URL
        if (!mddir || /^https?:\/\//i.test(origin)) {
          return origin;
        }
        const srcdir = schemaDir;
        // the copy written to `schemaOut` (see writeSchema), or else the original schema file
        let schemafile;
        if (externalfiles.has(origin)) {
          schemafile = nodepath.resolve(origin);
        } else if (schemaOut) {
          schemafile = nodepath.resolve(
            schemaOut,
            schemaOutPath(nodepath.basename(origin), origin, srcdir),
          );
        } else {
          schemafile = nodepath.resolve(srcdir, nodepath.relative(srcdir, origin));
        }

        const target = nodepath.relative(
          // the folder of the linking page
          nodepath.resolve(mddir, nodepath.dirname(page)),
          schemafile,
        ).split(nodepath.sep).join(nodepath.posix.sep);
        return target;
      },
      linkTitles,
    }),

    // move headings to the requested level
    (pages) => pipe(pages, map(([slug, page]) => [slug, applyHeadingLevel(page)]), obj),

    // write to files
    writemarkdown({
      out,
      outFile,
      info,
      error,
      debug,
      meta,
    }),
  );

  return output;
}

/**
 * Main function used in the CLI.
 * @param {{ [key:string]: unknown }} args CLI arguments from user input
 * @returns The generated Markdown files to the specified output directory
 */
export async function main(args) {
  // parse/process command line arguments
  const { argv } = yargs(args)
    .usage('Generate Markdown documentation from JSON Schema.\n\nUsage: $0')

    .demand('d')
    .alias('d', 'input')
    .describe('d', 'path to a single JSON Schema file, or to a directory containing all JSON Schemas to process. This directory, or the directory of the file, will be considered as the baseURL. In a directory, by default only files ending in .schema.json will be processed, unless the schema-extension is set with the -e flag.')
    .coerce('d', (d) => {
      const resolved = d && nodepath.resolve(d);
      if (fs.existsSync(resolved)) {
        return resolved;
      }
      throw new Error(`Input path "${d}" does not exist!`);
    })

    .alias('o', 'out')
    .describe('o', 'path to output directory, or to a Markdown file (ending in .md) for the only schema, which implies -S and -n')
    .default('o', nodepath.resolve(nodepath.join('.', 'out')))
    .coerce('o', (o) => nodepath.resolve(o))

    .option('m', {
      type: 'array',
    })
    .alias('m', 'meta')
    .describe('m', 'add metadata elements to .md files Eg -m template=reference. Multiple values can be added by repeating the flag Eg: -m template=reference -m hide-nav=true')
    .coerce('m', (m) => m && pipe(
      // turn this into an object of key value pairs
      iter(m),
      map((i) => i.split('=')),
      obj,
    ))

    .alias('x', 'schema-out')
    .describe('x', 'output JSON Schema files including description and validated examples in the specified folder, or suppress with -')
    .default('x', undefined, '"./out", or "-" if -o is a .md file')
    .coerce('x', (x) => (x === '-' || x === undefined ? x : nodepath.resolve(x)))

    .alias('e', 'schema-extension')
    .array('e')
    .describe('e', 'JSON Schema file extension eg. schema.json or json. Files ending in .yaml or .yml are read as YAML. May be used multiple times, e.g. -e schema.json -e schema.yaml')
    .default('e', ['schema.json'])

    .alias('n', 'no-readme')
    .describe('n', 'Do not generate a README file, even if --readme is given')

    .alias('t', 'link-titles')
    .describe('t', 'Set this to false to disable rendering titles in markdown links')
    .boolean('t')
    .default('t', true)

    .describe('link-*', 'Add this file as a link the explain the * attribute, e.g. --link-abstract=abstract.md')

    .alias('i', 'i18n')
    .describe('i', 'path to a locales folder with JSON files')
    .default('i', nodepath.resolve(__dirname, 'locales'))
    .coerce('i', (i) => nodepath.resolve(i))

    .alias('l', 'language')
    .describe('l', 'the selected language')
    .choices('l', ['en_US', 'de', 'nl_NL'])
    .default('l', 'en_US')

    .alias('f', 'example-format')
    .describe('f', 'how to format examples and default values')
    .choices('f', ['json', 'yaml'])
    .default('f', 'json')

    .alias('p', 'properties')
    .array('p')
    .describe('p', 'name of a custom property which should be also in the description of an element (may be used multiple times)')
    .default('p', [])
    .alias('h', 'header')
    .boolean('h')
    .describe('h', 'if the value is false the header will be skipped')
    .default('h', true)

    .alias('s', 'skip')
    .array('s')
    .describe('s', 'name of a default property to skip in markdown (may be used multiple times), e.g. -s typefact -s proptable; readmeheading, readmeother and readmeversion leave out parts of the README')
    .default('s', [])

    .option('S', {
      alias: 'single-file',
      type: 'boolean',
      describe: 'generate a single Markdown file per schema, inlining all property documentation',
      default: false,
    })

    .option('layout', {
      type: 'string',
      choices: ['flat', 'nested'],
      describe: 'where to put the Markdown files of sub-schemas: in the output directory (flat), or in a folder per top-level schema (nested), e.g. order/properties-items.md instead of order-properties-items.md. Cannot be used with -S',
      default: 'flat',
    })
    .check(({ S, layout }) => {
      if (S && layout === 'nested') {
        throw new Error('--layout nested cannot be combined with -S (--single-file), which has no pages for sub-schemas');
      }
      return true;
    })

    .option('readme', {
      type: 'string',
      requiresArg: true,
      describe: 'path of the README file, e.g. docs/index.md; its links to the pages in the output directory are relative to it (default: README.md in the output directory)',
    })
    .coerce('readme', (r) => {
      // repeated flags give an array; --no-readme gives false and wins over any path
      const values = [].concat(r);
      if (values.includes(false)) {
        return false;
      }
      return nodepath.resolve(values[values.length - 1]);
    })

    .option('heading-level', {
      type: 'number',
      choices: [1, 2, 3, 4, 5, 6],
      requiresArg: true,
      describe: 'level of the top heading of each Markdown file, including the README; all other headings move down with it, but not below level 6',
      default: 1,
    })

    .option('exclude', {
      type: 'array',
      string: true,
      describe: 'glob pattern of schema files in the input directory to skip (may be used multiple times). Patterns match the path relative to the input directory, so use **/ to match in any folder, e.g. --exclude \'drafts/**\' --exclude \'**/*.scratch.schema.json\'',
      default: [],
    })

    .option('custom-properties-ref', {
      type: 'array',
      string: true,
      describe: '$ref that allows custom properties when a schema lists it in its allOf, shown as "Custom Properties: Allowed" in the header (may be used multiple times). It need not resolve. An empty value allows custom properties in no schema',
      default: [defaultCustomPropertiesRef],
    })

    .option('resolve', {
      type: 'array',
      string: true,
      describe: 'load the schemas that $refs point to under a URI prefix from a local folder or file, if no loaded schema has their URI: <prefix>=<path>, e.g. --resolve https://example.com/schemas/=schemas/ loads https://example.com/schemas/a/b.json from schemas/a/b.json. With <prefix>=<url>, or just <prefix>, the schemas are fetched from the URL or their URI (may be used multiple times; the longest prefix wins)',
      default: [],
    })
    .coerce('resolve', (values) => {
      // report invalid values like the other options
      resolvers(values);
      return values;
    });

  const links = pipe(
    iter(argv),
    filter(([key, _value]) => key.startsWith('link-') && key !== 'link-titles'),
    map(([key, value]) => [key.substr(5), value]),
    obj,
  );

  const schemaPath = argv.d;
  const outFile = /\.md$/i.test(argv.o) ? argv.o : undefined;
  const outDir = outFile ? undefined : argv.o;
  const metadata = argv.m;
  // an output file gets no JSON Schema files, unless -x is given
  const schemaOutArg = argv.x ?? (outFile ? '-' : nodepath.resolve(nodepath.join('.', 'out')));
  const schemaOut = schemaOutArg !== '-' ? schemaOutArg : null;
  // `--no-readme` is parsed as the negation of `--readme`, not as `-n`
  const includeReadme = !argv.n && argv.readme !== false;
  const readmePath = argv.readme || undefined;
  const linkTitles = argv.t;
  const i18n = argv.i;
  const language = argv.l;
  const exampleFormat = argv.f;
  const includeProperties = argv.p;
  const header = argv.h;
  const skipProperties = argv.s;
  const singleFile = argv.S;
  const { layout } = argv;
  const headingLevel = argv['heading-level'];
  const customPropertiesRef = argv['custom-properties-ref'];
  const { resolve } = argv;

  const schemaExtensions = argv.e;
  const exclude = argv.exclude.map((pattern) => pattern.replace(/^\.\//, ''));

  // a single input file is loaded regardless of its extension
  const inputFile = fs.statSync(schemaPath).isFile()
    && [{ basename: nodepath.basename(schemaPath), fullPath: schemaPath }];

  // list all schema files in the specified directory
  const schemaFiles = inputFile || await readdirpPromise(
    schemaPath,
    {
      root: schemaPath,
      fileFilter: (f) => schemaExtensions.some((extension) => f.path.endsWith(extension)),
    },
  );

  // skip files whose path relative to the input directory matches an --exclude glob
  const isExcluded = (f) => {
    const relativePath = f.path.split(nodepath.sep).join(nodepath.posix.sep);
    return exclude.some((pattern) => nodepath.posix.matchesGlob(relativePath, pattern));
  };
  // a single input file is never excluded
  const includedFiles = inputFile || schemaFiles.filter((f) => !isExcluded(f));

  console.log(`loading ${includedFiles.length} schemas${exclude.length ? ` (${schemaFiles.length - includedFiles.length} excluded)` : ''}`);

  /**
   * @type {SchemaList[]}
   * */
  const schemas = includedFiles.map((schema) => ({
    fileName: schema.basename,
    fullPath: schema.fullPath,
  }));

  const fetched = await fetchSchemas(schemas, { resolve });

  jsonschema2md(schemas, {
    schemaPath,
    outDir,
    outFile,
    metadata,
    schemaOut,
    includeReadme,
    readmePath,
    linkTitles,
    links,
    i18n,
    language,
    exampleFormat,
    includeProperties,
    header,
    skipProperties,
    singleFile,
    layout,
    headingLevel,
    customPropertiesRef,
    resolve,
    fetched,
  });

  return 1;
}
