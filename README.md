# JSON Schema Markdown Tools

[![GitHub Actions](https://img.shields.io/github/actions/workflow/status/adobe/jsonschema2md/main.yaml)](https://github.com/adobe/jsonschema2md/actions/workflows/main.yaml)

Documenting and validating complex JSON Schemas can be hard. This tool makes it easier by providing a number of scripts that can turn JSON Schema files into readable Markdown documentation that is ready for consumption on GitHub or processed using Jekyll or other static site generators.

These tools have been introduced by Adobe to document Adobe's Experience Data Models (XDM), but can be used for other JSON Schema documents, too.

## JSON Schema Support

`jsonschema2md` is developed against JSON Schema `2020-12`, but not the full vocabulary is supported. Schemas using earlier drafts, back to draft-04, are documented as well. Schemas that don't declare one of the published drafts in `$schema`, or declare none at all, are read as `2020-12`. This includes dialects based on it, like that of OpenAPI 3.1. So keywords next to a `$ref` apply as well. For schemas written for draft-07 or earlier, where `$ref` replaces the keywords next to it, declare that draft in `$schema`. Please check the [detailed list of JSON Schema keywords supported by `jsonschema2md`](schemasupport.md). This list is updated by our tests.

## Requirements

- `npm` version 3.10.8 or up
- `node` v22.17 or up (the oldest Node.js release line that is still supported)

## Example Output

Using the schemas in [`examples/schemas`](examples/schemas) (note the `*.schema.json` extension), the output in [`examples/docs`](examples/docs) has been generated.

## Installing and running

```bash
$ npm install -g @adobe/jsonschema2md

# show usage information
$ jsonschema2md

# run task
$ jsonschema2md -d examples/schemas -o examples/docs
# generated output for whole folder is written to ./examples/docs
```

By default, `jsonschema2md` looks for schema files ending in `*.schema.json`. You can specify another extension by using the `--schema-extension` or `-e` command line argument.

## Schema titles

Each schema is documented under its `title`. A property (in `properties`) or definition (in `definitions` or `$defs`) without a `title` is documented under its name instead, and so is a `$ref` to it. Other schemas without a `title`, such as `items` or the members of `allOf`, are documented as "Untitled …". Using a name as the title does not change the names of the generated files.

## Internationalization

The generated documentation can be internationalized. Select the language you want to use for the output using the `-l` parameter.

Supported languages are:
- English (`en_US`, default)
- German (`de`)
- Dutch (`nl_NL`)

If you want to provide or improve a translation, please open a pull request. Translations are JSON files in [`lib/locales`](lib/locales), one per language, mapping each English source string to its translation:

- [`lib/locales/en_US.json`](lib/locales/en_US.json) is the reference file that contains all translatable strings. It is updated by `npm run update-locales`, which also runs as part of `npm test`, adds any new strings found in `lib/` and lists the ones that are no longer used. The tests check that every other language file translates all of these strings, so when you add a string to the code, add its translations as well.
- To improve an existing translation, edit the values in its file, e.g. [`lib/locales/de.json`](lib/locales/de.json).
- To add a new language, copy `en_US.json` to `lib/locales/<language>.json`, set `"locales"` to the language tag and translate the values. Keep the keys and placeholders such as `${0}` unchanged. Then add `<language>` to the choices of the `-l` option in [`lib/index.js`](lib/index.js) and to the list above.
- Check the result with `node cli.js -d examples/schemas -o <outdir> -x - -l <language>`.

## Display custom attributes in the property description
`jsonschema2md` displays only the attributes of an property which are defined by the JSON Schema standard. If you want to display additional attributes in the property description you could provide these with the `--properties` (or `-p`) parameter.

```bash
# include both the `version` and the `test` attribute
$ jsonschema2md -d examples/schemas -o examples/docs -p version -p test
```

## Disable header template
In some cases you do not need a header because it does not provide any useful information. With the `--header` (or `-h`) parameter you can disable the inclusion of headers.

```bash
$ jsonschema2md -d examples/schemas -o examples/docs -h false
```

In the API, the `header` option defaults to `false`, so pass `header: true` to include the headers.

## Custom properties
The header of each page tells whether the schema allows custom properties. As in [Adobe XDM](https://github.com/adobe/xdm/blob/master/docs/extensions.md), a schema allows them if it lists `{ "$ref": "https://ns.adobe.com/xdm/common/extensible.schema.json#/definitions/@context" }` in its `allOf`. With `--custom-properties-ref` you can use another `$ref` instead. Repeat it to accept several, or pass an empty value (`--custom-properties-ref ''`) so that no schema allows custom properties. The `$ref` is only a marker, so it causes no "cannot resolve" warning if it cannot be resolved. In the API, use the `customPropertiesRef` option, a string or an array of strings.

```bash
$ jsonschema2md -d schemas -o docs --custom-properties-ref 'https://example.com/schemas/extensible#/definitions/custom'
```

## Disable titles in links
By default, links in the generated Markdown carry a title (for example `[foo](foo.md "https://example.com/schema#/properties/foo")`), which most renderers show as a tooltip. With `--link-titles false` (or `-t false`) the titles are left out.

```bash
$ jsonschema2md -d examples/schemas -o examples/docs -t false
```

## Leave out parts of the output
With the `--skip` (or `-s`) parameter you can leave out parts of the generated Markdown. Repeat it for each part:

- `typesection`: the "… Type" section of each property, which repeats the type given in the property's facts
- `typefact`: the "Type:" line in the facts of each property
- `nullablefact`: the "can be null" / "cannot be null" line in the facts of each property
- `definedinfact`: the "defined in" line in the facts of each property
- `proptable`: the table of properties of each object
- `arrayfact`: the list of item schemas of tuple arrays, which are then described as `array`

In the README:

- `readmeheading`: the `# README` title
- `readmeother`: the "Other Schemas" section with its "Objects" and "Arrays" lists
- `readmeversion`: the "Version Note" section

```bash
# mention the type of each property only once
$ jsonschema2md -d examples/schemas -o examples/docs -s typesection

# list only the top-level schemas in the README, under "## Top-level Schemas"
$ jsonschema2md -d examples/schemas -o examples/docs -s readmeheading -s readmeother -s readmeversion
```

## Single file per schema
By default, every property and sub-schema gets its own Markdown page. With `--single-file` (or `-S`) each schema is documented on one page, with the documentation of all its properties inlined. The "defined in" lines are left out, as they would only link to the same page.

```bash
$ jsonschema2md -d examples/schemas -o examples/docs -S
```

## Nested output folders
By default, all Markdown pages are written into the output directory, so a large schema can fill it with hundreds of files. With `--layout nested` the page of each schema stays in the output directory, and the pages of its properties and sub-schemas go into a folder named like the schema, without the schema name at the start of their file names. All links between the pages, from the README and to the schema files are relative and work from the new locations. This option cannot be combined with `-S`, which creates no pages for sub-schemas.

```bash
$ jsonschema2md -d schemas -o docs --layout nested
```

```text
docs
├── README.md
├── customer.md
├── customer
│   ├── definitions-address.md
│   └── properties-name.md
├── order.md
└── order
    ├── properties-items.md
    └── properties-items-items.md
```

Pages that are shared through a `$ref` stay in the folder of the schema that defines them.

## README location
By default, the README that lists all generated pages is written to `README.md` in the output directory. With `--readme` you can give it another name or location, relative to the current directory like `-o`. The links in the README are relative to its location. With `--no-readme` (or `-n`) no README is written, even if `--readme` is given. In the API, use the `readmePath` option.

```bash
# write the pages to docs/schemas and the README to docs/index.md, which links to schemas/*.md
$ jsonschema2md -d schemas -o docs/schemas --readme docs/index.md
```

## Heading level
By default, the top heading of each generated page and of the README is a level 1 heading (`#`). To embed the pages in a site that already provides the top heading, use `--heading-level` to start them at a lower level, from 1 to 6. All other headings move down by the same number of levels:

```bash
$ jsonschema2md -d schemas -o docs --heading-level 2
```

```markdown
<!-- without --heading-level -->
# Complex References Schema
## Complex References Type
# Complex References Properties
## refabstract
### refabstract Type

<!-- with --heading-level 2 -->
## Complex References Schema
### Complex References Type
## Complex References Properties
### refabstract
#### refabstract Type
```

Markdown has no headings below level 6, so headings that would move further stay at level 6: with `--heading-level 6`, for example, every heading is a level 6 heading. Links to headings within a page keep working, as anchors are derived from the heading text, not its level.

## Single schema file
`-d` also takes the path to a single schema file. Then only this file is loaded, whatever its extension, and its directory is used as the base for links to the schema.

If `-o` ends in `.md`, the documentation is written to exactly this file, with all properties inlined like with `-S`. No README is written, and neither are JSON Schema files unless `-x` is given. As one file can only hold one schema, this fails if there is more than one schema to document.

```bash
$ jsonschema2md -d schemas/order.schema.json -o docs/order.md
```

In the API, use the `outFile` option, which takes precedence over `outDir`.

## Exclude files
By default, every file in the `-d` directory and its subfolders that ends in the schema extension is documented. With `--exclude` you can skip files, for example drafts or scratch files. Its value is a glob pattern that is matched against the path of each file relative to the `-d` directory, with forward slashes on all platforms. Repeat it for each pattern:

- `drafts/**`: all files in the `drafts` folder and its subfolders
- `*.draft.schema.json`: matching files directly in the `-d` directory only, as `*` does not match `/`
- `**/scratch.schema.json`: `scratch.schema.json` in any folder

```bash
# leave out drafts and scratch files
$ jsonschema2md -d schemas -o docs --exclude 'drafts/**' --exclude '**/*.scratch.schema.json'
```

Quote the patterns so that your shell does not expand them. A leading `./` is ignored. Patterns are matched with Node.js' [`path.matchesGlob()`](https://nodejs.org/api/path.html#pathmatchesglobpath-pattern), where `*` and `**` do not match names starting with a dot. Excluded files are not loaded at all, so a `$ref` to an excluded schema cannot be resolved and causes a "cannot resolve" warning, unless [`--resolve`](#resolve-references-to-other-schemas) loads it.

## Resolve references to other schemas
A `$ref` to a schema that is not in `-d` cannot be resolved and causes a "cannot resolve" warning, even if the schema is on your disk. This happens, for example, if your schemas refer to each other by `$id`s like `https://example.com/schemas/header/v1/header.schema.json` that are not published yet, or if they are in another folder. With `--resolve <prefix>=<path>` such schemas are loaded from a folder or file: the URI of the referenced schema, resolved against the URI of the schema that refers to it, starts with the prefix, which is replaced by the path. Repeat it for several prefixes; if more than one prefix matches, the longest wins. The path is relative to the current directory like `-d`.

```bash
# load https://example.com/schemas/header/v1/header.schema.json from schemas/header/v1/header.schema.json
$ jsonschema2md -d schemas/agent -o docs --resolve https://example.com/schemas/=schemas/

# load one schema from a file
$ jsonschema2md -d schemas -o docs --resolve https://example.com/common.json=../common/common.schema.yaml
```

To fetch such schemas over the network instead, give an `http://` or `https://` URL instead of the path, or give only the prefix (`--resolve <prefix>`, or `--resolve <prefix>=`) to fetch them from their URIs. Nothing is fetched from prefixes you have not listed this way. For example, a custom meta-schema that extends the JSON Schema 2019-09 meta-schema with `"allOf": [{ … }, { "$ref": "http://json-schema.org/draft/2019-09/schema#" }]` can be documented together with the meta-schema and its vocabularies:

```bash
# fetch the meta-schema and the vocabularies it refers to from json-schema.org
$ jsonschema2md -d schemas -o docs --resolve https://json-schema.org/ --resolve http://json-schema.org/=https://json-schema.org/

# fetch https://example.com/schemas/a/b.json from https://mirror.example.org/schemas/a/b.json
$ jsonschema2md -d schemas -o docs --resolve https://example.com/schemas/=https://mirror.example.org/schemas/
```

The meta-schema declares `https://json-schema.org/draft/2019-09/schema` as its `$id`, and it refers to its vocabularies relative to that, which is why the example lists the `https:` prefix as well as the `http:` one.

- Schemas loaded with `--resolve` are documented like the ones in `-d`, with pages of their own and entries in the README, and the `$ref`s in them are resolved the same way, so that they can load or fetch further schemas. They are not copied to `-x`; the links to them point to their files, or to the URLs they were fetched from.
- A schema whose URI is known, because a loaded schema declares it as `$id`, is not loaded or fetched again, so the schemas in `-d` take precedence.
- Files are read as YAML if their name ends in `.yaml` or `.yml`, and as JSON otherwise. Fetched schemas are read as YAML if their URL ends in `.yaml` or `.yml` or the server sends a YAML content type, and as JSON otherwise. Each URL is fetched once, following redirects, and it may take up to 30 seconds.
- A schema that cannot be read or fetched causes a "cannot load" warning, and the `$ref` a "cannot resolve" warning, but the documentation is still generated.
- `$schema` is not a reference, so the meta-schema is never loaded.

In the API, use the `resolve` option, an object from prefixes to paths or URLs like `{ 'https://example.com/schemas/': 'schemas/' }`, or an array of `<prefix>=<path>` strings. `jsonschema2md()` does not fetch anything; [fetch the schemas beforehand](#with-api-for-nodejs) with `fetchSchemas()`.

## YAML schemas
Schema files whose name ends in `.yaml` or `.yml` are read as YAML, all others as JSON. Repeat `--schema-extension` (or `-e`) to process files with several extensions. Examples in `<name>.example.1.yaml` (or `.yml`) files next to a schema are read as YAML, too. With `--schema-out` (or `-x`), schemas read from YAML are written back as YAML.

```bash
# document the YAML and JSON schemas in the schemas folder
$ jsonschema2md -d schemas -e schema.yaml -e schema.json -o docs
```

## Examples as YAML

If you are using JSON Schema to validate YAML documents, for instance configuration files, you might wish for examples and default values to be formatted as YAML, not JSON. Using the command line option `-f yaml` or `--example-format yaml` achieves this goal.

## Using JSON Schema Markdown Tools from `npm`

You can conveniently use the JSON Schema Markdown Tools from `npm`. This makes it possible to set up a conversion toolchain for your JSON Schema project that is driven entirely by `npm`. To do so, first define the dependency by adding this to your `"devDependencies"` section of `package.json`

```json
  "devDependencies": {
    "@adobe/jsonschema2md": "^6.0.0"
  }
```

### With script

Then add the following to the `"scripts"` section of your `package.json` and adapt accordingly:

```json
"scripts": {
  "prepare": "mkdir -p docs/reference && jsonschema2md -o docs/reference -d schemas/draft-04"
}
```

If you run `npm install` before running `npm run prepare`, `npm` will install the `@adobe/jsonschema2md` in a `node_modules/.bin` path, even if you did not install the JSON Schema Markdown beforehand.


### With API for Node.js

```javascript
const {jsonschema2md} = require('@adobe/jsonschema2md');
const schema = require('examples/schemas/example.schema.json');

const markdown = jsonschema2md(schema, {
  includeReadme: true,
});
````

To resolve `$ref`s to schemas that are not in the input, pass the `resolve` option, see [Resolve references to other schemas](#resolve-references-to-other-schemas):

```javascript
const markdown = jsonschema2md(schema, {
  includeReadme: true,
  resolve: { 'https://example.com/schemas/': 'schemas/' },
});
```

`jsonschema2md()` is synchronous and does not fetch schemas. For prefixes with URLs, or without target, fetch them first with the asynchronous `fetchSchemas()`, and pass what it returns as the `fetched` option:

```javascript
import { fetchSchemas, jsonschema2md } from '@adobe/jsonschema2md';

const resolve = { 'https://example.com/schemas/': 'schemas/', 'https://json-schema.org/': '' };
const fetched = await fetchSchemas(schema, { resolve });
const markdown = jsonschema2md(schema, { includeReadme: true, resolve, fetched });
```

## Tests

Ensure you have all the dependencies installed via `npm install`, then run:

```bash
npm test
```

This will run our Jasmine test suite as well as lint the JavaScript according to our style guide (see below).

### CI

Continuous integration runs on Github Actions.
All pull requests automatically trigger a job that runs the [tests](#tests) by executing the [`main.yml`](.github/workflows/main.yaml). 

### Code Coverage

`npm run test` will generate a code coverage report at the end of the test run. Anything below 100% coverage counts as a test failure.

## Style Guide / Linting

This project uses [eslint](https://eslint.org) to enforce JavaScript coding style. To run the linter:

```bash
npm run lint
```

## TODOs

Add support for [missing keywords](schemasupport.md)

## Contributing

Please see [Contributing.md](Contributing.md) for details. Pull requests are welcome.

## License/Copyright

Copyright 2017 Adobe Systems Incorporated. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0
