## [9.3.5](https://github.com/adobe/jsonschema2md/compare/v9.3.4...v9.3.5) (2027-01-01)


### Bug Fixes

* **markdown:** give tables one alignment per column ([892231c](https://github.com/adobe/jsonschema2md/commit/892231c9e8c557b67e90fd2d4fb4082c4db60cdd))

## [9.3.4](https://github.com/adobe/jsonschema2md/compare/v9.3.3...v9.3.4) (2027-01-01)


### Bug Fixes

* render enum values that are objects instead of throwing ([30fa9b9](https://github.com/adobe/jsonschema2md/commit/30fa9b9cc9b39187f0237758546a142efd0ae22c))

## [9.3.3](https://github.com/adobe/jsonschema2md/compare/v9.3.2...v9.3.3) (2026-12-30)


### Bug Fixes

* **deps:** update external fixes ([#855](https://github.com/adobe/jsonschema2md/issues/855)) ([2942fb3](https://github.com/adobe/jsonschema2md/commit/2942fb3d69037299808ab9d121ac7fb6af51e616))

## [9.3.2](https://github.com/adobe/jsonschema2md/compare/v9.3.1...v9.3.2) (2026-12-29)


### Bug Fixes

* **markdown:** ignore inherited members when looking up enum explanations ([d2f4e0f](https://github.com/adobe/jsonschema2md/commit/d2f4e0f33f9e115666c29d98f96cbedbc1a34c3c)), closes [#851](https://github.com/adobe/jsonschema2md/issues/851)

## [9.3.1](https://github.com/adobe/jsonschema2md/compare/v9.3.0...v9.3.1) (2026-12-18)


### Bug Fixes

* decode percent-encoded local schema filenames ([de034b9](https://github.com/adobe/jsonschema2md/commit/de034b98486cdc3b45d52c08088e9ff17dddc71a))

# [9.3.0](https://github.com/adobe/jsonschema2md/compare/v9.2.0...v9.3.0) (2026-12-07)


### Bug Fixes

* **cli:** report mapped files that are not schema objects ([d210523](https://github.com/adobe/jsonschema2md/commit/d21052392e0cb85334bc539af9e5ec8838eae65d))
* **markdown:** do not read a schema file without extension as its description ([4678daf](https://github.com/adobe/jsonschema2md/commit/4678daf770352a029e384aa5aa6ad344f54ac3c7))
* **markdown:** document boolean schemas of properties ([355cd8a](https://github.com/adobe/jsonschema2md/commit/355cd8a1275b73aec9e9e42cd2c76b5949d2aee3))


### Features

* **cli:** resolve $refs under URI prefixes from local folders and files ([6a9b804](https://github.com/adobe/jsonschema2md/commit/6a9b804ff7ccabebcdd10762f2cfbab259526fdc)), closes [#581](https://github.com/adobe/jsonschema2md/issues/581)
* **schema:** fetch schemas that $refs point to under URI prefixes ([35752de](https://github.com/adobe/jsonschema2md/commit/35752deae126b48e78218589f35d51dcda0db239)), closes [#178](https://github.com/adobe/jsonschema2md/issues/178)

# [9.2.0](https://github.com/adobe/jsonschema2md/compare/v9.1.0...v9.2.0) (2026-12-07)


### Features

* **schema:** resolve $dynamicRef and $recursiveRef in their dynamic scope ([5250140](https://github.com/adobe/jsonschema2md/commit/5250140cf05640a5d2cab69eae2e7f1fa75525c0))

# [9.1.0](https://github.com/adobe/jsonschema2md/compare/v9.0.0...v9.1.0) (2026-12-07)


### Bug Fixes

* **markdown:** keep vocabulary URIs with a pipe in their table cell ([cbd5e15](https://github.com/adobe/jsonschema2md/commit/cbd5e15f43c499dc06ffd4bb92cf70945f1f0df6))
* **schema:** document a $ref at the top level of a schema ([ba819e5](https://github.com/adobe/jsonschema2md/commit/ba819e5f31bbd5701b43a8da701bd85c5537e8fb))


### Features

* **markdown:** document the vocabularies of meta-schemas ([6c7e122](https://github.com/adobe/jsonschema2md/commit/6c7e12284db60b1a5833a7aef0ade775a0d9322a))

# [9.0.0](https://github.com/adobe/jsonschema2md/compare/v8.14.0...v9.0.0) (2026-12-06)


* feat(schema)!: read schemas without a published draft as 2020-12 ([b4e5a8c](https://github.com/adobe/jsonschema2md/commit/b4e5a8c343b0479532cbb0943d13d6e180aeb45b))


### BREAKING CHANGES

* schemas without `$schema` (or with an unknown one) are read as JSON Schema 2020-12 instead of draft-07. Keywords next to `$ref` are no longer replaced by the referenced schema, and an `$id` next to `$ref` defines a schema resource. Declare `"$schema": "http://json-schema.org/draft-07/schema#"` to keep the previous behavior.

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>

# [8.14.0](https://github.com/adobe/jsonschema2md/compare/v8.13.0...v8.14.0) (2026-12-06)


### Features

* **cli:** make the custom properties reference configurable ([66a886c](https://github.com/adobe/jsonschema2md/commit/66a886c5fbb5809bb6aac724043d83a083c6211a)), closes [#114](https://github.com/adobe/jsonschema2md/issues/114)

# [8.13.0](https://github.com/adobe/jsonschema2md/compare/v8.12.0...v8.13.0) (2026-12-06)


### Bug Fixes

* **markdown:** show schema IDs, JSON Pointers and untitled schemas correctly ([3eb749c](https://github.com/adobe/jsonschema2md/commit/3eb749caa7b19fe594d806646795ad63dba7f1f6))
* **schema:** append $ref to allOf so anchors in allOf still resolve ([f384e60](https://github.com/adobe/jsonschema2md/commit/f384e60384c8b636aaaf0ff93a4d5abea9c18e9a))
* **writer:** keep subdirectories when writing schemas with -x ([d046298](https://github.com/adobe/jsonschema2md/commit/d0462985a21371d3b6a0f05f3214bd014c74de8b)), closes [#822](https://github.com/adobe/jsonschema2md/issues/822)


### Features

* **schema:** document keywords with subschemas next to $ref like allOf ([0573fe6](https://github.com/adobe/jsonschema2md/commit/0573fe606ccb6be36525e41dff286ef0f335afcd)), closes [#824](https://github.com/adobe/jsonschema2md/issues/824) [#825](https://github.com/adobe/jsonschema2md/issues/825)

# [8.12.0](https://github.com/adobe/jsonschema2md/compare/v8.11.0...v8.12.0) (2026-12-06)


### Bug Fixes

* **markdown:** render boolean schemas in tuples inline ([6abc00a](https://github.com/adobe/jsonschema2md/commit/6abc00ad64ca260da91f93f9936f8ae05d9e6768)), closes [#827](https://github.com/adobe/jsonschema2md/issues/827) [#828](https://github.com/adobe/jsonschema2md/issues/828)


### Features

* **markdown:** document JSON Schema 2020-12 keywords ([b611215](https://github.com/adobe/jsonschema2md/commit/b6112154993e687be64763cb274915266355aca2))

# [8.11.0](https://github.com/adobe/jsonschema2md/compare/v8.10.0...v8.11.0) (2026-12-06)


### Bug Fixes

* **schema:** let referenced subschemas win over $ref siblings for now ([b07b026](https://github.com/adobe/jsonschema2md/commit/b07b0260c4a1e7e8524107d80c6778c7d48e7a9a)), closes [#824](https://github.com/adobe/jsonschema2md/issues/824) [#825](https://github.com/adobe/jsonschema2md/issues/825)


### Features

* **schema:** resolve references like JSON Schema 2020-12 ([3a2009b](https://github.com/adobe/jsonschema2md/commit/3a2009b1d758e884f88ae4c00355021369f67ac0))

# [8.10.0](https://github.com/adobe/jsonschema2md/compare/v8.9.0...v8.10.0) (2026-12-05)


### Features

* **cli:** add --layout nested to organise pages into folders ([b338cdd](https://github.com/adobe/jsonschema2md/commit/b338cddb064527159d91d19de54ac35aed10cd88)), closes [#668](https://github.com/adobe/jsonschema2md/issues/668)

# [8.9.0](https://github.com/adobe/jsonschema2md/compare/v8.8.0...v8.9.0) (2026-12-05)


### Features

* **readme:** add --readme option to choose the README location ([d728e58](https://github.com/adobe/jsonschema2md/commit/d728e586eff27d08dbaff57e932f925a4a29979a)), closes [#592](https://github.com/adobe/jsonschema2md/issues/592)

# [8.8.0](https://github.com/adobe/jsonschema2md/compare/v8.7.0...v8.8.0) (2026-12-05)


### Features

* **markdown:** add --heading-level to start headings at a lower level ([5a61b3b](https://github.com/adobe/jsonschema2md/commit/5a61b3b2399aa0edff0cfc527a6dcf715d6c9244)), closes [#118](https://github.com/adobe/jsonschema2md/issues/118)

# [8.7.0](https://github.com/adobe/jsonschema2md/compare/v8.6.0...v8.7.0) (2026-12-05)


### Features

* **cli:** document a single schema file in a single Markdown file ([fd3f740](https://github.com/adobe/jsonschema2md/commit/fd3f74065cd66bda3684be584537990871ea8166)), closes [#276](https://github.com/adobe/jsonschema2md/issues/276)

# [8.6.0](https://github.com/adobe/jsonschema2md/compare/v8.5.0...v8.6.0) (2026-12-05)


### Features

* **cli:** add --exclude option to skip schema files ([f5bdd93](https://github.com/adobe/jsonschema2md/commit/f5bdd931373937f2732a52f52b78b7d630950fcf)), closes [#310](https://github.com/adobe/jsonschema2md/issues/310)
* **cli:** ignore a leading ./ in --exclude patterns ([284c5ab](https://github.com/adobe/jsonschema2md/commit/284c5aba68ea31068fabc593c6eae238885f885c)), closes [#310](https://github.com/adobe/jsonschema2md/issues/310)

# [8.5.0](https://github.com/adobe/jsonschema2md/compare/v8.4.0...v8.5.0) (2026-12-05)


### Bug Fixes

* **schemaProxy:** link local $refs to the referenced page in any order ([aaedfc5](https://github.com/adobe/jsonschema2md/commit/aaedfc508a23669664b971535ce58d2d3c6a2975))


### Features

* **cli:** read YAML schemas and allow several schema extensions ([298d3ba](https://github.com/adobe/jsonschema2md/commit/298d3baad59f9792c63eb345cd2df682c95ac872)), closes [#443](https://github.com/adobe/jsonschema2md/issues/443)
* **readme:** skip the README title, other schemas and version note ([6a31114](https://github.com/adobe/jsonschema2md/commit/6a311147137a350adf95185eb1e429e733173242)), closes [#296](https://github.com/adobe/jsonschema2md/issues/296)

# [8.4.0](https://github.com/adobe/jsonschema2md/compare/v8.3.2...v8.4.0) (2026-12-05)


### Features

* **markdown:** use property name as title when title is missing ([f8f6c0f](https://github.com/adobe/jsonschema2md/commit/f8f6c0f201fa5666f1d3ef7eff5d6645f9e51bfd)), closes [#371](https://github.com/adobe/jsonschema2md/issues/371)

## [8.3.2](https://github.com/adobe/jsonschema2md/compare/v8.3.1...v8.3.2) (2026-12-04)


### Bug Fixes

* **markdown:** do not crash when skipping arrayfact ([c65617c](https://github.com/adobe/jsonschema2md/commit/c65617c89180bb1f973b3b11ae93404943c6f0db)), closes [#375](https://github.com/adobe/jsonschema2md/issues/375)

## [8.3.1](https://github.com/adobe/jsonschema2md/compare/v8.3.0...v8.3.1) (2026-12-04)


### Bug Fixes

* **traverse:** treat keyword-named properties as property names ([00aa0d7](https://github.com/adobe/jsonschema2md/commit/00aa0d74667716d8f4361d3428f05dc2278518e3)), closes [#253](https://github.com/adobe/jsonschema2md/issues/253)

# [8.3.0](https://github.com/adobe/jsonschema2md/compare/v8.2.1...v8.3.0) (2026-12-04)


### Bug Fixes

* **schemaProxy:** resolve $refs in referenced subschemas against their own schema ([73daad0](https://github.com/adobe/jsonschema2md/commit/73daad08a7dc6d6ab21c66c1289ed8e358fe0b61)), closes [#179](https://github.com/adobe/jsonschema2md/issues/179)
* **traverse:** do not emit pages for keyword containers and instance data ([819b452](https://github.com/adobe/jsonschema2md/commit/819b4523f487d69eaf8d474676c0057cb004d2b2)), closes [#223](https://github.com/adobe/jsonschema2md/issues/223)


### Features

* **markdown:** link if/then/else subschemas from the parent page ([65df61e](https://github.com/adobe/jsonschema2md/commit/65df61e49dba8b7fde3b53384de59c2e677bf605)), closes [#222](https://github.com/adobe/jsonschema2md/issues/222)

## [8.2.1](https://github.com/adobe/jsonschema2md/compare/v8.2.0...v8.2.1) (2026-12-04)


### Bug Fixes

* **markdown:** link referenced schemas in allOf/anyOf/oneOf lists ([e2428e9](https://github.com/adobe/jsonschema2md/commit/e2428e98182c014f59c46e3626df40c9a4b38b52)), closes [#376](https://github.com/adobe/jsonschema2md/issues/376)
* **schemaProxy:** do not fail on $refs to boolean schemas ([8046668](https://github.com/adobe/jsonschema2md/commit/80466680ad5c5206f7140e8d4baeac1f52e7ace4)), closes [#221](https://github.com/adobe/jsonschema2md/issues/221)
* **schemaProxy:** don't register $ref sites as the schema for the copied $id ([db4d9ef](https://github.com/adobe/jsonschema2md/commit/db4d9ef82b792cc429c82aee8fd251f5d0611e6a)), closes [#251](https://github.com/adobe/jsonschema2md/issues/251)
* **schemaProxy:** resolve local references in schemas without $id ([808b3f5](https://github.com/adobe/jsonschema2md/commit/808b3f5ca6cd24e15f34ed612d61ac76c9c9036c)), closes [#392](https://github.com/adobe/jsonschema2md/issues/392)
* **schemaProxy:** stop at cyclic $refs instead of overflowing the stack ([77fa2c5](https://github.com/adobe/jsonschema2md/commit/77fa2c5c3395ab22840708092b40b5aebc24626d)), closes [#221](https://github.com/adobe/jsonschema2md/issues/221)
* **schemaProxy:** warn about $refs to non-existent paths in known schemas ([664aed2](https://github.com/adobe/jsonschema2md/commit/664aed218e7b75986cdb9e942b8fd1d4fe7b0818)), closes [#652](https://github.com/adobe/jsonschema2md/issues/652)

# [8.2.0](https://github.com/adobe/jsonschema2md/compare/v8.1.4...v8.2.0) (2026-12-04)


### Bug Fixes

* **cli:** clean up --link-titles option ([76919eb](https://github.com/adobe/jsonschema2md/commit/76919eb08c0e91c1bc98f9676afcf698606c0945))
* **cli:** don't treat --link-titles as a --link-* attribute link ([dd01da4](https://github.com/adobe/jsonschema2md/commit/dd01da48b4f6a1cb8a82c5b9052469d4b8381cd8))
* **types:** don't make emitted types/symbols.d.ts a tsc input ([b39bd0e](https://github.com/adobe/jsonschema2md/commit/b39bd0eaa9e5412acafef8250bda9c34bea04e6f))
* **types:** keep require() and deep paths working with the exports map ([5ecfdda](https://github.com/adobe/jsonschema2md/commit/5ecfdda8f07d0ff2a4847ddf3ec04efdc7c07a25))
* **types:** keep type-only deep imports from types/* working ([7e97df8](https://github.com/adobe/jsonschema2md/commit/7e97df81afde07be2d19ba9fba091ed98222d6a0))


### Features

* added flag (--no-titles-in-links) to skip generating titles in links ([e899a7c](https://github.com/adobe/jsonschema2md/commit/e899a7c9453f5fdb45ae7d3bfb7a1450e93cae82))
* **types:** support Node16 TypeScript resolution ([3037e76](https://github.com/adobe/jsonschema2md/commit/3037e767468e02a07bad08d05142ba01aa49315e))

## [8.1.4](https://github.com/adobe/jsonschema2md/compare/v8.1.3...v8.1.4) (2026-12-04)


### Bug Fixes

* 🐛 correct handle yaml example-format for default values ([93a389c](https://github.com/adobe/jsonschema2md/commit/93a389cc16f98e5e7149c72c3788968159a74bfe)), closes [#246](https://github.com/adobe/jsonschema2md/issues/246)
* **markdownBuilder:** render falsy YAML defaults, keep block-scalar newlines ([9dd17bf](https://github.com/adobe/jsonschema2md/commit/9dd17bf4f79c34ea937b67e1ad82a1da29f71053))
* support schema content with pathy `fileName` ([7018c70](https://github.com/adobe/jsonschema2md/commit/7018c701479009889cdf0d954b9702b3f1ae0f14))

## [8.1.3](https://github.com/adobe/jsonschema2md/compare/v8.1.2...v8.1.3) (2026-12-04)


### Bug Fixes

* **deps:** update external majors and Node.js 26 ([23b645c](https://github.com/adobe/jsonschema2md/commit/23b645c10145399404deaf05f37904c7803edbcb))

## [8.1.2](https://github.com/adobe/jsonschema2md/compare/v8.1.1...v8.1.2) (2026-12-04)


### Bug Fixes

* preserve generated page slugs when resolving references again ([846c388](https://github.com/adobe/jsonschema2md/commit/846c388d4afc5e1d470c2dd81a28ed5370eac331)), closes [#680](https://github.com/adobe/jsonschema2md/issues/680)

## [8.1.1](https://github.com/adobe/jsonschema2md/compare/v8.1.0...v8.1.1) (2026-12-04)


### Bug Fixes

* **markdownBuilder:** keep trailing newlines of YAML block scalars ([202e5de](https://github.com/adobe/jsonschema2md/commit/202e5dec5acdf717fff9a7eb68d5a54080f4232d)), closes [#789](https://github.com/adobe/jsonschema2md/issues/789)
* **markdownBuilder:** remove trailing blank line from YAML examples ([e18db78](https://github.com/adobe/jsonschema2md/commit/e18db7841563abcd4063646b480173d28bb666ae)), closes [#247](https://github.com/adobe/jsonschema2md/issues/247)

# [8.1.0](https://github.com/adobe/jsonschema2md/compare/v8.0.11...v8.1.0) (2026-12-04)


### Bug Fixes

* address review comments on single-file mode PR ([35619fd](https://github.com/adobe/jsonschema2md/commit/35619fdf3e391dfcf1d4517c6e7b9f4e8e2edb08))
* **build:** make type emission work with TypeScript 6 ([12814e0](https://github.com/adobe/jsonschema2md/commit/12814e046fbab49fc459023ccd4956f09e3db4dd)), closes [#724](https://github.com/adobe/jsonschema2md/issues/724)
* **deps:** update dependency fs-extra to v11.4.1 ([#767](https://github.com/adobe/jsonschema2md/issues/767)) ([1285548](https://github.com/adobe/jsonschema2md/commit/12855483536a44ead9316e5ba679eea153b1489c))
* **deps:** update dependency js-yaml to v4.3.1 [security] ([#750](https://github.com/adobe/jsonschema2md/issues/750)) ([2d40673](https://github.com/adobe/jsonschema2md/commit/2d4067381236b0800450b611d6eda558eca0101a))
* **deps:** update dependency js-yaml to v4.3.2 [security] ([#757](https://github.com/adobe/jsonschema2md/issues/757)) ([01d2949](https://github.com/adobe/jsonschema2md/commit/01d29491da3be8f088a4925a4beb4d8c039d0bff))
* **deps:** update dependency readdirp to v5.1.1 ([#753](https://github.com/adobe/jsonschema2md/issues/753)) ([491756c](https://github.com/adobe/jsonschema2md/commit/491756cae28e11500ab6f8e65f8b937be7d5be93))
* **deps:** update dependency yargs to v18.2.0 ([#766](https://github.com/adobe/jsonschema2md/issues/766)) ([e135ae7](https://github.com/adobe/jsonschema2md/commit/e135ae700ae99fdfea864bcda4f2e4db1127deac))
* **deps:** update external fixes ([#733](https://github.com/adobe/jsonschema2md/issues/733)) ([552a2ab](https://github.com/adobe/jsonschema2md/commit/552a2abdda437fc237b1a4cd24bd03ef03dc992c))
* **deps:** update external fixes ([#738](https://github.com/adobe/jsonschema2md/issues/738)) ([ed3b516](https://github.com/adobe/jsonschema2md/commit/ed3b516a9eac82eb0392d46ef2b91a31c2985802))
* **deps:** update external fixes ([#744](https://github.com/adobe/jsonschema2md/issues/744)) ([ffc23dd](https://github.com/adobe/jsonschema2md/commit/ffc23ddb2b5d0c36f335127ba5ff3c70557e3774))
* **deps:** update external fixes ([#748](https://github.com/adobe/jsonschema2md/issues/748)) ([2264686](https://github.com/adobe/jsonschema2md/commit/2264686fed4d6a2533c0d714f3f60709bbb56dba))
* improve single-file mode code quality and test coverage ([0536b69](https://github.com/adobe/jsonschema2md/commit/0536b691a8942b8620243559aeb0b4946c28b921))
* **markdownBuilder:** include falsy custom attributes ([d9b2057](https://github.com/adobe/jsonschema2md/commit/d9b2057124b4d3d1307971d0a4d42a58950e77d3)), closes [#777](https://github.com/adobe/jsonschema2md/issues/777)
* **schemaProxy:** handle properties named $id ([7312a27](https://github.com/adobe/jsonschema2md/commit/7312a2737f9f056d99994bb7d122191c8e3137f0)), closes [#212](https://github.com/adobe/jsonschema2md/issues/212)
* **schemaproxy:** reuse canonical slugs for referenced schema IDs ([9a34ade](https://github.com/adobe/jsonschema2md/commit/9a34adeaca51c66a5500d8aee8d1d407a3386de8)), closes [#254](https://github.com/adobe/jsonschema2md/issues/254)


### Features

* **adding a new generate option:** add single file mode ([501b49c](https://github.com/adobe/jsonschema2md/commit/501b49c7df971c15501827c6c7e8f2f7afded1c5)), closes [#531](https://github.com/adobe/jsonschema2md/issues/531) [#296](https://github.com/adobe/jsonschema2md/issues/296)

## [8.0.11](https://github.com/adobe/jsonschema2md/compare/v8.0.10...v8.0.11) (2026-03-23)


### Bug Fixes

* **deps:** update external fixes ([#716](https://github.com/adobe/jsonschema2md/issues/716)) ([bb4188b](https://github.com/adobe/jsonschema2md/commit/bb4188b0630f2618d94a5c6a2a97246224b0de0a))

## [8.0.10](https://github.com/adobe/jsonschema2md/compare/v8.0.9...v8.0.10) (2026-01-05)


### Bug Fixes

* **deps:** update dependency fs-extra to v11.3.3 ([#698](https://github.com/adobe/jsonschema2md/issues/698)) ([f569857](https://github.com/adobe/jsonschema2md/commit/f569857b9a01013e8df996f72591d37460691a80))

## [8.0.9](https://github.com/adobe/jsonschema2md/compare/v8.0.8...v8.0.9) (2025-12-15)


### Bug Fixes

* **deps:** update dependency readdirp to v5 ([9f135d9](https://github.com/adobe/jsonschema2md/commit/9f135d9681896f6718fee41224501a2aa0feeb95))

## [8.0.8](https://github.com/adobe/jsonschema2md/compare/v8.0.7...v8.0.8) (2025-11-15)


### Bug Fixes

* **deps:** update dependency js-yaml to v4.1.1 [security] ([#686](https://github.com/adobe/jsonschema2md/issues/686)) ([595cb73](https://github.com/adobe/jsonschema2md/commit/595cb730223777ae895356d45a7c24a38ecebad6))

## [8.0.7](https://github.com/adobe/jsonschema2md/compare/v8.0.6...v8.0.7) (2025-10-17)


### Bug Fixes

* add missing GitHub Actions permissions for semantic-release ([#675](https://github.com/adobe/jsonschema2md/issues/675)) ([73f181f](https://github.com/adobe/jsonschema2md/commit/73f181fa9b48c758201ee19e9d0bc6102d10006d))
* update semantic-release to v25 and node to 24.x for OIDC ([8cf947b](https://github.com/adobe/jsonschema2md/commit/8cf947b4db571192eb5d7ce23d7d118edc7d8708))

## [8.0.6](https://github.com/adobe/jsonschema2md/compare/v8.0.5...v8.0.6) (2025-09-30)


### Bug Fixes

* **deps:** update external fixes ([#669](https://github.com/adobe/jsonschema2md/issues/669)) ([0d5265c](https://github.com/adobe/jsonschema2md/commit/0d5265c91ad8f76295f46e6164ede5d34a222128))

## [8.0.5](https://github.com/adobe/jsonschema2md/compare/v8.0.4...v8.0.5) (2025-08-11)


### Bug Fixes

* **deps:** update external fixes ([#658](https://github.com/adobe/jsonschema2md/issues/658)) ([7298762](https://github.com/adobe/jsonschema2md/commit/729876286dc368d5b0a4ee7e315946362c03e45c))

## [8.0.4](https://github.com/adobe/jsonschema2md/compare/v8.0.3...v8.0.4) (2025-07-23)


### Bug Fixes

* **markdownBuilder:** boolean defaults didn't render when the default was false ([#656](https://github.com/adobe/jsonschema2md/issues/656)) ([fb87124](https://github.com/adobe/jsonschema2md/commit/fb87124fb384e36678bb09e0c13b857f3b9a4aa9))

## [8.0.3](https://github.com/adobe/jsonschema2md/compare/v8.0.2...v8.0.3) (2025-06-18)


### Bug Fixes

* **deps:** update external fixes ([#625](https://github.com/adobe/jsonschema2md/issues/625)) ([2f05d79](https://github.com/adobe/jsonschema2md/commit/2f05d7908e2a014e7e1d5fcf0e598b181fb5361c))
* **deps:** update external fixes ([#628](https://github.com/adobe/jsonschema2md/issues/628)) ([40d6a3e](https://github.com/adobe/jsonschema2md/commit/40d6a3e364891dbc01aaef646d163cf272b4adc5))
* **deps:** update external major (major) ([#604](https://github.com/adobe/jsonschema2md/issues/604)) ([8d7af7c](https://github.com/adobe/jsonschema2md/commit/8d7af7cce0f97767e914c2d0849e1f2eb79d8547))
* release ([d18c15c](https://github.com/adobe/jsonschema2md/commit/d18c15c5a3868a8a6d3b74fd2acc8c80e624536c))
* release ([9e0a69e](https://github.com/adobe/jsonschema2md/commit/9e0a69e4031857a522d1fc95741b9b015ca13fd6))
* release ([5f6b431](https://github.com/adobe/jsonschema2md/commit/5f6b431482b44e44661837c2ce33d4e92875906a))
* release ([1b002a8](https://github.com/adobe/jsonschema2md/commit/1b002a820e2efb0edd0c47377cc54dec06cbea68))

## [8.0.2](https://github.com/adobe/jsonschema2md/compare/v8.0.1...v8.0.2) (2024-04-09)


### Bug Fixes

* remove helix-log dependency ([#579](https://github.com/adobe/jsonschema2md/issues/579)) ([9fbfdf9](https://github.com/adobe/jsonschema2md/commit/9fbfdf9726c512c4338c47bafef02347f1761372))

## [8.0.1](https://github.com/adobe/jsonschema2md/compare/v8.0.0...v8.0.1) (2024-03-25)


### Bug Fixes

* **deps:** update external dependencies ([51be972](https://github.com/adobe/jsonschema2md/commit/51be972b9be85852e9a1ee2f9b7e5b7a86351375))

# [8.0.0](https://github.com/adobe/jsonschema2md/compare/v7.1.6...v8.0.0) (2024-03-25)


### Build System

* require node 18  ([3b74f4f](https://github.com/adobe/jsonschema2md/commit/3b74f4f31fc16d28c9a4a8f317cdd1beb2242d7e))


### BREAKING CHANGES

* requires node 18

## [7.1.6](https://github.com/adobe/jsonschema2md/compare/v7.1.5...v7.1.6) (2024-03-25)


### Bug Fixes

* **deps:** update dependency @adobe/helix-log to v6.0.1 ([b54415a](https://github.com/adobe/jsonschema2md/commit/b54415a0ae4a66a8ec5da9d433403cf46b0cf351))
* **deps:** update external fixes ([f515169](https://github.com/adobe/jsonschema2md/commit/f5151691a394c139f07ecaf8ec465e71dba49631))
* **deps:** update external fixes ([e23d8f0](https://github.com/adobe/jsonschema2md/commit/e23d8f01666fedc12442fa2f9bab660c5aa58d8a))
* **deps:** update external major ([#516](https://github.com/adobe/jsonschema2md/issues/516)) ([d7d72e6](https://github.com/adobe/jsonschema2md/commit/d7d72e61e2b65f0a790b8945d756082bf2fd3bcf))

## [7.1.5](https://github.com/adobe/jsonschema2md/compare/v7.1.4...v7.1.5) (2022-12-12)


### Bug Fixes

* fix typo in 'any of the following' text ([d7039b9](https://github.com/adobe/jsonschema2md/commit/d7039b9a7a636262c3c6ef86b34d0924329f49f5))

## [7.1.4](https://github.com/adobe/jsonschema2md/compare/v7.1.3...v7.1.4) (2022-11-29)


### Bug Fixes

* **deps:** update dependency fs-extra to v11 ([291515e](https://github.com/adobe/jsonschema2md/commit/291515edde6791c1502359a30a336671cbcbe608))

## [7.1.3](https://github.com/adobe/jsonschema2md/compare/v7.1.2...v7.1.3) (2022-11-14)


### Bug Fixes

* **markdown-builder:** guard against `enum` being not an array ([aa46ac4](https://github.com/adobe/jsonschema2md/commit/aa46ac4b4ed5d2c1641bec41b78ec04e1f83944b)), closes [#458](https://github.com/adobe/jsonschema2md/issues/458)

## [7.1.2](https://github.com/adobe/jsonschema2md/compare/v7.1.1...v7.1.2) (2022-10-06)


### Bug Fixes

* **schemaproxy.js:** reuse previously proxied subschemas to fix max call stack size exceeded error ([1388449](https://github.com/adobe/jsonschema2md/commit/13884491df4c9ecc694f3881e40c1861f7acfdf8)), closes [/github.com/adobe/jsonschema2md/issues/252#issuecomment-806067867](https://github.com//github.com/adobe/jsonschema2md/issues/252/issues/issuecomment-806067867) [#252](https://github.com/adobe/jsonschema2md/issues/252)

## [7.1.1](https://github.com/adobe/jsonschema2md/compare/v7.1.0...v7.1.1) (2022-05-19)


### Bug Fixes

* **i18n:** align Dutch locale name with standard pattern ([d940cd4](https://github.com/adobe/jsonschema2md/commit/d940cd4114a04f16e3a41db99b095b40e58e4813)), closes [#426](https://github.com/adobe/jsonschema2md/issues/426)
* **i18n:** dutch locale available as command line option ([e8c9304](https://github.com/adobe/jsonschema2md/commit/e8c93048191394e53d2ab823f2b4489e843fbc40)), closes [#426](https://github.com/adobe/jsonschema2md/issues/426)
* **i18n:** support Dutch locale as command line option ([0c0fbbd](https://github.com/adobe/jsonschema2md/commit/0c0fbbdf1e668441e330d9f065a43580e3325be1))

# [7.1.0](https://github.com/adobe/jsonschema2md/compare/v7.0.1...v7.1.0) (2022-05-19)


### Features

* **i18n:** add Dutch translation ([0556392](https://github.com/adobe/jsonschema2md/commit/05563924bb5d63d8ff45315f39642d3e4170d172)), closes [#425](https://github.com/adobe/jsonschema2md/issues/425)

## [7.0.1](https://github.com/adobe/jsonschema2md/compare/v7.0.0...v7.0.1) (2022-05-19)


### Bug Fixes

* **deps:** update dependency fs-extra to v10.1.0 ([#417](https://github.com/adobe/jsonschema2md/issues/417)) ([ba2e2e5](https://github.com/adobe/jsonschema2md/commit/ba2e2e58529c269bad63c11ec8f9500a3a997779))
* **package:** bump minimum node version to 14 ([f26283e](https://github.com/adobe/jsonschema2md/commit/f26283e682c0e6f3af4f9dff2ecfea5ca158cc3e))

# [7.0.0](https://github.com/adobe/jsonschema2md/compare/v6.1.4...v7.0.0) (2022-02-14)


### Bug Fixes

* **deps:** update dependency @adobe/helix-log to v6 ([#363](https://github.com/adobe/jsonschema2md/issues/363)) ([6298ed2](https://github.com/adobe/jsonschema2md/commit/6298ed2808d4797429d907159c762ac79d19627b))
* **index:** remove reference to single input file ([7324427](https://github.com/adobe/jsonschema2md/commit/732442777d067e6a9091a6af50e21fcfca9fbd47)), closes [#386](https://github.com/adobe/jsonschema2md/issues/386)
* **symbols:** tweak exports ([d31ab23](https://github.com/adobe/jsonschema2md/commit/d31ab239385cbe51eede6ff794fdfa58d7109717))
* **tests:** use fileToURLPath for dirname ([352d032](https://github.com/adobe/jsonschema2md/commit/352d032dccbc16e094359ae7e0d6d44e8ffd7863))


### Code Refactoring

* use esm ([a628755](https://github.com/adobe/jsonschema2md/commit/a6287553800fbe98396af193ebf0a56ca3cabde0))


### Features

* **api:** change shape of input and output data ([797090f](https://github.com/adobe/jsonschema2md/commit/797090fce370296ddb7c3c3fe3605330fcde02ff))
* **api:** create typescript declaration for api ([92426f9](https://github.com/adobe/jsonschema2md/commit/92426f9038c5b9e04fc6ea33fd34fbea7de6a29b))


### BREAKING CHANGES

* `jsonschema2md` now uses ECMAScript Modules (`import`/`export`) instead of CommonJS Modules (`require`/`exports`). This was driven by the desire to stay up to date with dependencies that switched to ESM.

## [6.1.4](https://github.com/adobe/jsonschema2md/compare/v6.1.3...v6.1.4) (2021-09-20)


### Bug Fixes

* **deps:** update dependency @adobe/helix-log to v5.0.5 ([#349](https://github.com/adobe/jsonschema2md/issues/349)) ([fbe1d49](https://github.com/adobe/jsonschema2md/commit/fbe1d4947f4df3030bbedf8da1577d41d24673e7))

## [6.1.3](https://github.com/adobe/jsonschema2md/compare/v6.1.2...v6.1.3) (2021-09-02)


### Bug Fixes

* **deps:** update dependency @adobe/helix-log to v5.0.4 ([ba86b48](https://github.com/adobe/jsonschema2md/commit/ba86b48e51fec6d10ca08100417bedbd7a1758f9))

## [6.1.2](https://github.com/adobe/jsonschema2md/compare/v6.1.1...v6.1.2) (2021-09-02)


### Bug Fixes

* **readmebuilder:** reference twice for objects ([0bc9e68](https://github.com/adobe/jsonschema2md/commit/0bc9e686d3de4a60d06eacb36413568745758c63))

## [6.1.1](https://github.com/adobe/jsonschema2md/compare/v6.1.0...v6.1.1) (2021-08-12)


### Bug Fixes

* **markdownbuilder:** guard against empty definitions object ([f1b90c2](https://github.com/adobe/jsonschema2md/commit/f1b90c268bc97d22a65252c30c9b8a652cbe7246)), closes [#334](https://github.com/adobe/jsonschema2md/issues/334)

# [6.1.0](https://github.com/adobe/jsonschema2md/compare/v6.0.3...v6.1.0) (2021-07-08)


### Bug Fixes

* **i18n:** avoid passing non-string parameters to i18n engine ([abec736](https://github.com/adobe/jsonschema2md/commit/abec73689c490d147d7874d9cf593af901f49b5c))


### Features

* expose nodejs api ([cd7dd63](https://github.com/adobe/jsonschema2md/commit/cd7dd63de2eef0a13859aec9c4b1ca6d5045d229))

## [6.0.3](https://github.com/adobe/jsonschema2md/compare/v6.0.2...v6.0.3) (2021-05-04)


### Bug Fixes

* **deps:** update external major ([#305](https://github.com/adobe/jsonschema2md/issues/305)) ([5408a41](https://github.com/adobe/jsonschema2md/commit/5408a4182383b2d817e7d282e1c5d4c446a01d6c))
* **yargs:** revert to 16.2.0 ([0638340](https://github.com/adobe/jsonschema2md/commit/0638340ceb23eb6f741cb4312b2ebb35d09ecff4))

## [6.0.2](https://github.com/adobe/jsonschema2md/compare/v6.0.1...v6.0.2) (2021-04-17)


### Bug Fixes

* **deps:** update external fixes ([32bcef6](https://github.com/adobe/jsonschema2md/commit/32bcef6ce11448373e0e7d7c06b0ad541b42828b))

## [6.0.1](https://github.com/adobe/jsonschema2md/compare/v6.0.0...v6.0.1) (2021-04-12)


### Bug Fixes

* **deps:** update dependency @adobe/helix-log to v5.0.3 ([#299](https://github.com/adobe/jsonschema2md/issues/299)) ([b3bc372](https://github.com/adobe/jsonschema2md/commit/b3bc372f6a4d7e1a8266e3409124194724fc5b78))

# [6.0.0](https://github.com/adobe/jsonschema2md/compare/v5.0.7...v6.0.0) (2021-04-04)


### Bug Fixes

* **lib/traverseschema.js:** filter out skippable keywords based on parent's type ([0f75837](https://github.com/adobe/jsonschema2md/commit/0f7583706f61faf4e933359d73664890779fcd80)), closes [#282](https://github.com/adobe/jsonschema2md/issues/282)


### BREAKING CHANGES

* **lib/traverseschema.js:** If schema contained 'properties', 'required' or 'examples' as a part of JSON schema
(i.e. it was described as 'properties' within an object of 'object' type), these will be included
into output.

## [5.0.7](https://github.com/adobe/jsonschema2md/compare/v5.0.6...v5.0.7) (2021-04-02)


### Bug Fixes

* **deps:** update dependency @adobe/helix-log to v5.0.2 ([040a495](https://github.com/adobe/jsonschema2md/commit/040a495ed085f8150682b8129d71a3dacbe3f31a))

## [5.0.6](https://github.com/adobe/jsonschema2md/compare/v5.0.5...v5.0.6) (2021-04-02)


### Bug Fixes

* **deps:** update dependency @adobe/helix-log to v5.0.1 ([0017876](https://github.com/adobe/jsonschema2md/commit/0017876e77a6dedfb226ef01bbf03fd3d043c72a))

## [5.0.5](https://github.com/adobe/jsonschema2md/compare/v5.0.4...v5.0.5) (2021-03-20)


### Bug Fixes

* **deps:** update dependency readdirp to v3.6.0 ([47a37dc](https://github.com/adobe/jsonschema2md/commit/47a37dc96c93517262cb4e518bdfc87ce585edd6))

## [5.0.4](https://github.com/adobe/jsonschema2md/compare/v5.0.3...v5.0.4) (2021-03-06)


### Bug Fixes

* **deps:** update external fixes ([d409140](https://github.com/adobe/jsonschema2md/commit/d4091408c019f40c5f40e2d46dd85aba7b6fc112))

## [5.0.3](https://github.com/adobe/jsonschema2md/compare/v5.0.2...v5.0.3) (2021-02-25)


### Bug Fixes

* **deps:** update dependency @adobe/helix-log to v5 ([#285](https://github.com/adobe/jsonschema2md/issues/285)) ([ca21fe4](https://github.com/adobe/jsonschema2md/commit/ca21fe4d77665231aa493ab4f924e8c802e9efcf))

## [5.0.2](https://github.com/adobe/jsonschema2md/compare/v5.0.1...v5.0.2) (2021-01-30)


### Bug Fixes

* **lib/markdownBuilder.js:** use simpletitle for makeproperties ([d2100c6](https://github.com/adobe/jsonschema2md/commit/d2100c61ccc76307f839179a11931ca99d2e79bd))

## [5.0.1](https://github.com/adobe/jsonschema2md/compare/v5.0.0...v5.0.1) (2021-01-25)


### Bug Fixes

* **deps:** update external fixes ([48ed197](https://github.com/adobe/jsonschema2md/commit/48ed1979814b78d0a0e9c8e888e7ca7df711079f))

# [5.0.0](https://github.com/adobe/jsonschema2md/compare/v4.2.1...v5.0.0) (2021-01-21)


### Bug Fixes

* **deps:** bump semantic-release versions ([44cc702](https://github.com/adobe/jsonschema2md/commit/44cc70297ee393ead5c170b1daab7ea724cc5a2c))
* **deps:** npm audit fix ([24a577e](https://github.com/adobe/jsonschema2md/commit/24a577ef7caa35523182710f17c7dfa9e2ccced3))
* **deps:** update dependency @adobe/helix-log to v4.5.3 ([19f7ab4](https://github.com/adobe/jsonschema2md/commit/19f7ab42a3ca827f3627859ee675f77d80f7a092))
* **deps:** update dependency js-yaml to v4 ([2dbca6f](https://github.com/adobe/jsonschema2md/commit/2dbca6ff7d29935449d237ce9e7bdbe1cb676778))
* **schemaproxy.js:** fix resolving $refs that are file references ([c6adf01](https://github.com/adobe/jsonschema2md/commit/c6adf012c5d17bfb5507a6345dc3153a7d588894)), closes [#92](https://github.com/adobe/jsonschema2md/issues/92)
* **traverseschema.js:** skip generating files for certain keywords in the schema ([fc50969](https://github.com/adobe/jsonschema2md/commit/fc50969426fd2ed0b55752f6c58d9246a22e309c))


### BREAKING CHANGES

* **traverseschema.js:** The extranious files, if they have some other value, will not be generated and
there is no mechanism to continue to g

## [4.2.2](https://github.com/adobe/jsonschema2md/compare/v4.2.1...v4.2.2) (2021-01-21)


### Bug Fixes

* **deps:** bump semantic-release versions ([44cc702](https://github.com/adobe/jsonschema2md/commit/44cc70297ee393ead5c170b1daab7ea724cc5a2c))
* **deps:** npm audit fix ([24a577e](https://github.com/adobe/jsonschema2md/commit/24a577ef7caa35523182710f17c7dfa9e2ccced3))
* **deps:** update dependency @adobe/helix-log to v4.5.3 ([19f7ab4](https://github.com/adobe/jsonschema2md/commit/19f7ab42a3ca827f3627859ee675f77d80f7a092))
* **deps:** update dependency js-yaml to v4 ([2dbca6f](https://github.com/adobe/jsonschema2md/commit/2dbca6ff7d29935449d237ce9e7bdbe1cb676778))
* **schemaproxy.js:** fix resolving $refs that are file references ([c6adf01](https://github.com/adobe/jsonschema2md/commit/c6adf012c5d17bfb5507a6345dc3153a7d588894)), closes [#92](https://github.com/adobe/jsonschema2md/issues/92)

## [4.2.2](https://github.com/adobe/jsonschema2md/compare/v4.2.1...v4.2.2) (2021-01-02)


### Bug Fixes

* **deps:** bump semantic-release versions ([44cc702](https://github.com/adobe/jsonschema2md/commit/44cc70297ee393ead5c170b1daab7ea724cc5a2c))
* **deps:** npm audit fix ([24a577e](https://github.com/adobe/jsonschema2md/commit/24a577ef7caa35523182710f17c7dfa9e2ccced3))
* **deps:** update dependency @adobe/helix-log to v4.5.3 ([19f7ab4](https://github.com/adobe/jsonschema2md/commit/19f7ab42a3ca827f3627859ee675f77d80f7a092))
* **schemaproxy.js:** fix resolving $refs that are file references ([c6adf01](https://github.com/adobe/jsonschema2md/commit/c6adf012c5d17bfb5507a6345dc3153a7d588894)), closes [#92](https://github.com/adobe/jsonschema2md/issues/92)

## [4.2.2](https://github.com/adobe/jsonschema2md/compare/v4.2.1...v4.2.2) (2020-12-19)


### Bug Fixes

* **deps:** bump semantic-release versions ([44cc702](https://github.com/adobe/jsonschema2md/commit/44cc70297ee393ead5c170b1daab7ea724cc5a2c))
* **deps:** npm audit fix ([24a577e](https://github.com/adobe/jsonschema2md/commit/24a577ef7caa35523182710f17c7dfa9e2ccced3))
* **deps:** update dependency @adobe/helix-log to v4.5.3 ([19f7ab4](https://github.com/adobe/jsonschema2md/commit/19f7ab42a3ca827f3627859ee675f77d80f7a092))
* **schemaproxy.js:** fix resolving $refs that are file references ([c6adf01](https://github.com/adobe/jsonschema2md/commit/c6adf012c5d17bfb5507a6345dc3153a7d588894)), closes [#92](https://github.com/adobe/jsonschema2md/issues/92)

## [4.2.2](https://github.com/adobe/jsonschema2md/compare/v4.2.1...v4.2.2) (2020-12-15)


### Bug Fixes

* **deps:** bump semantic-release versions ([44cc702](https://github.com/adobe/jsonschema2md/commit/44cc70297ee393ead5c170b1daab7ea724cc5a2c))
* **deps:** npm audit fix ([24a577e](https://github.com/adobe/jsonschema2md/commit/24a577ef7caa35523182710f17c7dfa9e2ccced3))
* **deps:** update dependency @adobe/helix-log to v4.5.3 ([19f7ab4](https://github.com/adobe/jsonschema2md/commit/19f7ab42a3ca827f3627859ee675f77d80f7a092))
* **schemaproxy.js:** fix resolving $refs that are file references ([c6adf01](https://github.com/adobe/jsonschema2md/commit/c6adf012c5d17bfb5507a6345dc3153a7d588894)), closes [#92](https://github.com/adobe/jsonschema2md/issues/92)

## [4.2.2](https://github.com/adobe/jsonschema2md/compare/v4.2.1...v4.2.2) (2020-12-15)


### Bug Fixes

* **deps:** bump semantic-release versions ([44cc702](https://github.com/adobe/jsonschema2md/commit/44cc70297ee393ead5c170b1daab7ea724cc5a2c))
* **deps:** npm audit fix ([24a577e](https://github.com/adobe/jsonschema2md/commit/24a577ef7caa35523182710f17c7dfa9e2ccced3))
* **schemaproxy.js:** fix resolving $refs that are file references ([c6adf01](https://github.com/adobe/jsonschema2md/commit/c6adf012c5d17bfb5507a6345dc3153a7d588894)), closes [#92](https://github.com/adobe/jsonschema2md/issues/92)

## [4.2.2](https://github.com/adobe/jsonschema2md/compare/v4.2.1...v4.2.2) (2020-12-15)


### Bug Fixes

* **deps:** bump semantic-release versions ([44cc702](https://github.com/adobe/jsonschema2md/commit/44cc70297ee393ead5c170b1daab7ea724cc5a2c))
* **deps:** npm audit fix ([24a577e](https://github.com/adobe/jsonschema2md/commit/24a577ef7caa35523182710f17c7dfa9e2ccced3))
* **schemaproxy.js:** fix resolving $refs that are file references ([c6adf01](https://github.com/adobe/jsonschema2md/commit/c6adf012c5d17bfb5507a6345dc3153a7d588894)), closes [#92](https://github.com/adobe/jsonschema2md/issues/92)

## [4.2.2](https://github.com/adobe/jsonschema2md/compare/v4.2.1...v4.2.2) (2020-12-14)


### Bug Fixes

* **deps:** bump semantic-release versions ([44cc702](https://github.com/adobe/jsonschema2md/commit/44cc70297ee393ead5c170b1daab7ea724cc5a2c))
* **deps:** npm audit fix ([24a577e](https://github.com/adobe/jsonschema2md/commit/24a577ef7caa35523182710f17c7dfa9e2ccced3))
* **schemaproxy.js:** fix resolving $refs that are file references ([c6adf01](https://github.com/adobe/jsonschema2md/commit/c6adf012c5d17bfb5507a6345dc3153a7d588894)), closes [#92](https://github.com/adobe/jsonschema2md/issues/92)

## [4.2.1](https://github.com/adobe/jsonschema2md/compare/v4.2.0...v4.2.1) (2020-10-21)


### Bug Fixes

* **lib/markdownbuilder.js:** propTable property anchor link generated with github-slugger ([9883b8f](https://github.com/adobe/jsonschema2md/commit/9883b8f))

# [4.2.0](https://github.com/adobe/jsonschema2md/compare/v4.1.6...v4.2.0) (2020-09-01)


### Features

* **markdownbuilder:** create an option to skip any property in markdown [#243](https://github.com/adobe/jsonschema2md/issues/243) ([56b7a2f](https://github.com/adobe/jsonschema2md/commit/56b7a2f))

## [4.1.6](https://github.com/adobe/jsonschema2md/compare/v4.1.5...v4.1.6) (2020-07-31)


### Bug Fixes

* **markdown:** correcly show type of nullable types in header ([53c1a0b](https://github.com/adobe/jsonschema2md/commit/53c1a0b)), closes [#237](https://github.com/adobe/jsonschema2md/issues/237)

## [4.1.5](https://github.com/adobe/jsonschema2md/compare/v4.1.4...v4.1.5) (2020-06-22)


### Bug Fixes

* **deps:** npm audit fix ([2be8a58](https://github.com/adobe/jsonschema2md/commit/2be8a58))
* **markdown:** avoid ambiguities around property names ([a4543c4](https://github.com/adobe/jsonschema2md/commit/a4543c4)), closes [#232](https://github.com/adobe/jsonschema2md/issues/232)

## [4.1.4](https://github.com/adobe/jsonschema2md/compare/v4.1.3...v4.1.4) (2020-06-22)


### Bug Fixes

* definition object defintions based on proplist structure ([2fb9fc5](https://github.com/adobe/jsonschema2md/commit/2fb9fc5)), closes [#228](https://github.com/adobe/jsonschema2md/issues/228)

## [4.1.3](https://github.com/adobe/jsonschema2md/compare/v4.1.2...v4.1.3) (2020-06-04)


### Bug Fixes

* moved definitions to bottom of output file ([1b27fff](https://github.com/adobe/jsonschema2md/commit/1b27fff)), closes [#226](https://github.com/adobe/jsonschema2md/issues/226)

## [4.1.2](https://github.com/adobe/jsonschema2md/compare/v4.1.1...v4.1.2) (2020-04-23)


### Bug Fixes

* **lib/index.js:** made -h/--header a boolean arg ([5ba2719](https://github.com/adobe/jsonschema2md/commit/5ba2719)), closes [#209](https://github.com/adobe/jsonschema2md/issues/209)

## [4.1.1](https://github.com/adobe/jsonschema2md/compare/v4.1.0...v4.1.1) (2020-04-14)


### Bug Fixes

* **deps:** npm audit fix ([b13ab35](https://github.com/adobe/jsonschema2md/commit/b13ab35))
* **enum:** fix doc generation for enums that contain arrays ([667a106](https://github.com/adobe/jsonschema2md/commit/667a106)), closes [#219](https://github.com/adobe/jsonschema2md/issues/219)

# [4.1.0](https://github.com/adobe/jsonschema2md/compare/v4.0.13...v4.1.0) (2020-03-05)


### Features

* **examples:** enable examples to be formatted in YAML using command line option `-f yaml` ([01119ba](https://github.com/adobe/jsonschema2md/commit/01119ba))

## [4.0.13](https://github.com/adobe/jsonschema2md/compare/v4.0.12...v4.0.13) (2020-01-31)


### Bug Fixes

* **i18n:** update German translations ([8cf38e4](https://github.com/adobe/jsonschema2md/commit/8cf38e4))

## [4.0.12](https://github.com/adobe/jsonschema2md/compare/v4.0.11...v4.0.12) (2020-01-30)


### Bug Fixes

* dont use backslash for URLs on windows ([5149522](https://github.com/adobe/jsonschema2md/commit/5149522)), closes [#211](https://github.com/adobe/jsonschema2md/issues/211)

## [4.0.11](https://github.com/adobe/jsonschema2md/compare/v4.0.10...v4.0.11) (2020-01-26)


### Bug Fixes

* **package:** fix & clean up dependencies ([890e86d](https://github.com/adobe/jsonschema2md/commit/890e86d)), closes [#210](https://github.com/adobe/jsonschema2md/issues/210)

## [4.0.10](https://github.com/adobe/jsonschema2md/compare/v4.0.9...v4.0.10) (2020-01-21)


### Bug Fixes

* **deps:** pin es2015-i18n-tag version ([c531b50](https://github.com/adobe/jsonschema2md/commit/c531b50)), closes [#207](https://github.com/adobe/jsonschema2md/issues/207)

## [4.0.9](https://github.com/adobe/jsonschema2md/compare/v4.0.8...v4.0.9) (2020-01-20)


### Bug Fixes

* **markdown:** prevent unescaped objects in markdown AST ([87d709a](https://github.com/adobe/jsonschema2md/commit/87d709a)), closes [#201](https://github.com/adobe/jsonschema2md/issues/201)

## [4.0.8](https://github.com/adobe/jsonschema2md/compare/v4.0.7...v4.0.8) (2020-01-15)


### Bug Fixes

* **index.js:** -x flag is not working properly for the suppression case ([d929d9b](https://github.com/adobe/jsonschema2md/commit/d929d9b))

## [4.0.7](https://github.com/adobe/jsonschema2md/compare/v4.0.6...v4.0.7) (2020-01-14)


### Bug Fixes

* **markdown:** increase robustness when using format as a property name ([cda0bec](https://github.com/adobe/jsonschema2md/commit/cda0bec)), closes [#198](https://github.com/adobe/jsonschema2md/issues/198)

## [4.0.6](https://github.com/adobe/jsonschema2md/compare/v4.0.5...v4.0.6) (2020-01-14)


### Bug Fixes

* **markdown:** catch error when using `title` as a property name ([b4b8855](https://github.com/adobe/jsonschema2md/commit/b4b8855))

## [4.0.5](https://github.com/adobe/jsonschema2md/compare/v4.0.4...v4.0.5) (2020-01-14)


### Bug Fixes

* **slugger:** fix slugger crash due to title property ([4f0ab31](https://github.com/adobe/jsonschema2md/commit/4f0ab31)), closes [#196](https://github.com/adobe/jsonschema2md/issues/196)

## [4.0.4](https://github.com/adobe/jsonschema2md/compare/v4.0.3...v4.0.4) (2020-01-14)


### Bug Fixes

* **cli:** do not exit after creating readme.md ([cb7d012](https://github.com/adobe/jsonschema2md/commit/cb7d012))
* **cli:** make the -n or --no-readme option work again ([3c63c03](https://github.com/adobe/jsonschema2md/commit/3c63c03))
* **loader:** guard against endless wrapping ([dd1f7f6](https://github.com/adobe/jsonschema2md/commit/dd1f7f6)), closes [#194](https://github.com/adobe/jsonschema2md/issues/194)

## [4.0.3](https://github.com/adobe/jsonschema2md/compare/v4.0.2...v4.0.3) (2020-01-09)


### Bug Fixes

* **schema:** do not recurse endlessly when writing cyclic schemas ([297f0d5](https://github.com/adobe/jsonschema2md/commit/297f0d5)), closes [#185](https://github.com/adobe/jsonschema2md/issues/185)

## [4.0.2](https://github.com/adobe/jsonschema2md/compare/v4.0.1...v4.0.2) (2019-12-20)


### Bug Fixes

* **cli:** fix `traverse` function when called from CLI ([f211375](https://github.com/adobe/jsonschema2md/commit/f211375))

## [4.0.1](https://github.com/adobe/jsonschema2md/compare/v4.0.0...v4.0.1) (2019-12-20)


### Bug Fixes

* **titles:** more robust handling of title generation for untitled schemas ([c546a28](https://github.com/adobe/jsonschema2md/commit/c546a28)), closes [#185](https://github.com/adobe/jsonschema2md/issues/185)
* **traversal:** fix endless loop in schema traversal ([af85c59](https://github.com/adobe/jsonschema2md/commit/af85c59)), closes [#185](https://github.com/adobe/jsonschema2md/issues/185)

# [4.0.0](https://github.com/adobe/jsonschema2md/compare/v3.3.1...v4.0.0) (2019-12-16)


### Bug Fixes

* **i18n:** use correct file name format ([43a74f4](https://github.com/adobe/jsonschema2md/commit/43a74f4))
* **markdown:** constraint values can be zero now ([2e057fd](https://github.com/adobe/jsonschema2md/commit/2e057fd))
* **markdown:** handle null as a constant value ([e652e11](https://github.com/adobe/jsonschema2md/commit/e652e11))
* **proxy:** remove logging statements ([616a1d9](https://github.com/adobe/jsonschema2md/commit/616a1d9))
* **schemas:** remove references going nowhere ([2186142](https://github.com/adobe/jsonschema2md/commit/2186142))


### Build System

* **dependencies:** remove unused dependencies ([dbc9192](https://github.com/adobe/jsonschema2md/commit/dbc9192))


### Code Refactoring

* **cli:** remove bluebird, lodash, simplify arg parsing ([b6b1822](https://github.com/adobe/jsonschema2md/commit/b6b1822))


### Continuous Integration

* **test:** require node 10 ([ba4a947](https://github.com/adobe/jsonschema2md/commit/ba4a947))


### Documentation

* **changelog:** mention changes for v4 ([4dfe90c](https://github.com/adobe/jsonschema2md/commit/4dfe90c)), closes [#126](https://github.com/adobe/jsonschema2md/issues/126) [#174](https://github.com/adobe/jsonschema2md/issues/174) [#72](https://github.com/adobe/jsonschema2md/issues/72) [#73](https://github.com/adobe/jsonschema2md/issues/73) [#94](https://github.com/adobe/jsonschema2md/issues/94) [#52](https://github.com/adobe/jsonschema2md/issues/52) [#20](https://github.com/adobe/jsonschema2md/issues/20) [#125](https://github.com/adobe/jsonschema2md/issues/125) [#177](https://github.com/adobe/jsonschema2md/issues/177) [#34](https://github.com/adobe/jsonschema2md/issues/34) [#123](https://github.com/adobe/jsonschema2md/issues/123)


### Features

* **cli:** generate JSON schema output ([dd18f3b](https://github.com/adobe/jsonschema2md/commit/dd18f3b)), closes [#176](https://github.com/adobe/jsonschema2md/issues/176)
* **formats:** add support for formats: json-pointer, relative-json-pointer, regex, and uri-template ([689c158](https://github.com/adobe/jsonschema2md/commit/689c158))
* **i18n:** new internationalization system ([1a664de](https://github.com/adobe/jsonschema2md/commit/1a664de))
* **i18n:** provide complete en_US translation ([5eb0c89](https://github.com/adobe/jsonschema2md/commit/5eb0c89))
* **markdown:** add header surpression ([6225b9f](https://github.com/adobe/jsonschema2md/commit/6225b9f))
* **markdown:** add support for `default` keyword ([72a0fde](https://github.com/adobe/jsonschema2md/commit/72a0fde))
* **markdown:** add support for comments ([07bb52f](https://github.com/adobe/jsonschema2md/commit/07bb52f))
* **markdown:** add YAML frontmatter support ([4df92e6](https://github.com/adobe/jsonschema2md/commit/4df92e6))
* **markdown:** create and write markdown ([e521541](https://github.com/adobe/jsonschema2md/commit/e521541))
* **markdown:** generate additional detail ([cc07df2](https://github.com/adobe/jsonschema2md/commit/cc07df2))
* **markdown:** generate header again ([011427c](https://github.com/adobe/jsonschema2md/commit/011427c))
* **markdown:** generate some property details ([fa34cf1](https://github.com/adobe/jsonschema2md/commit/fa34cf1))
* **markdown:** generate type details ([c9f19e1](https://github.com/adobe/jsonschema2md/commit/c9f19e1))
* **markdown:** highlight keyword usage for documentation ([d35e4ed](https://github.com/adobe/jsonschema2md/commit/d35e4ed)), closes [#100](https://github.com/adobe/jsonschema2md/issues/100)
* **markdown:** list nested schemas in README ([608674b](https://github.com/adobe/jsonschema2md/commit/608674b))
* **markdown:** list nested schemas in README ([87e8489](https://github.com/adobe/jsonschema2md/commit/87e8489))
* **markdown:** show examples ([c8e8dfa](https://github.com/adobe/jsonschema2md/commit/c8e8dfa))
* **markdown:** show extensibility and abstraction in header ([90a9a8e](https://github.com/adobe/jsonschema2md/commit/90a9a8e))
* **markdown:** show id and status in header ([08e1923](https://github.com/adobe/jsonschema2md/commit/08e1923))
* **markdown:** show id and status in header ([b6fcf53](https://github.com/adobe/jsonschema2md/commit/b6fcf53))
* **markdown:** show join types ([12af018](https://github.com/adobe/jsonschema2md/commit/12af018))
* **markdown:** show some info about properties, switch i18n library ([f8a32df](https://github.com/adobe/jsonschema2md/commit/f8a32df))
* **markdown:** show type, link, additional and custom properties in header ([eff129a](https://github.com/adobe/jsonschema2md/commit/eff129a))
* **markdown:** show value constraints ([515969c](https://github.com/adobe/jsonschema2md/commit/515969c))
* **markdown:** support item arrays and additionalItems ([c9fbcdf](https://github.com/adobe/jsonschema2md/commit/c9fbcdf)), closes [#31](https://github.com/adobe/jsonschema2md/issues/31)
* **markdown:** support patternProperties and additionalProperties ([1386ee3](https://github.com/adobe/jsonschema2md/commit/1386ee3)), closes [#95](https://github.com/adobe/jsonschema2md/issues/95) [#180](https://github.com/adobe/jsonschema2md/issues/180)
* **proxy:** generate meta information ([ac65ac6](https://github.com/adobe/jsonschema2md/commit/ac65ac6))
* **proxy:** generate slugs ([eacbf38](https://github.com/adobe/jsonschema2md/commit/eacbf38))
* **proxy:** resolve references ([4cea068](https://github.com/adobe/jsonschema2md/commit/4cea068))
* **readme:** generate readme again ([d6b9e5e](https://github.com/adobe/jsonschema2md/commit/d6b9e5e))
* **readme:** mention the most common schema version ([fc583d7](https://github.com/adobe/jsonschema2md/commit/fc583d7))
* **schema:** add full support for "A Vocabulary for the Contents of String-Encoded Data" ([96ca3a6](https://github.com/adobe/jsonschema2md/commit/96ca3a6))
* **schema:** add support for keyword `$defs` ([70b63c8](https://github.com/adobe/jsonschema2md/commit/70b63c8))
* **schema:** add support for keyword `deprecated` ([934b856](https://github.com/adobe/jsonschema2md/commit/934b856))
* **schema:** add support for readOnly and writeOnly schemas and properties ([7452882](https://github.com/adobe/jsonschema2md/commit/7452882))


### BREAKING CHANGES

* **changelog:** 
* **i18n:** The file format for the i18n files has changed

You can now specify the language to use using `-l` and `jsonschema2md` will pick up the correct language configuration.
* **test:** Node 8 is no longer supported
* **dependencies:** Removes the JSON schema validation feature entirely
* **cli:** Repaces lodash with ferrum, removed bluebird, changes the meaning of `--schema-out` or `-x` to be no longer relative to output dir

The `--schema-out` or `-x` command line option is no longer relative to the output path (specified with `-o` or `--out`)

---

# Note about Version 4.0

`jsonschema2md` v4.0.0 has been a major rewrite that changes output format, command line parameters, i18n templates in order to increase the [coverage of the JSON Schema specification](schemasupport.md) and to make the project more maintainable.

The JSON Schema validation functionality has been dropped entirely, as it is easier to just use `ajv` for that directly.

---

## [3.3.1](https://github.com/adobe/jsonschema2md/compare/v3.3.0...v3.3.1) (2019-09-18)


### Bug Fixes

* **package:** update @adobe/helix-log to version 2.0.0 ([33792f6](https://github.com/adobe/jsonschema2md/commit/33792f6))

# [3.3.0](https://github.com/adobe/jsonschema2md/compare/v3.2.0...v3.3.0) (2019-08-26)


### Features

* allow display of custom attributes in the property description ([0634309](https://github.com/adobe/jsonschema2md/commit/0634309)), closes [#151](https://github.com/adobe/jsonschema2md/issues/151)

# [3.2.0](https://github.com/adobe/jsonschema2md/compare/v3.1.2...v3.2.0) (2019-08-20)


### Features

* disable header.ejs using console args ([104452f](https://github.com/adobe/jsonschema2md/commit/104452f)), closes [#153](https://github.com/adobe/jsonschema2md/issues/153) [#153](https://github.com/adobe/jsonschema2md/issues/153) [#153](https://github.com/adobe/jsonschema2md/issues/153) [#153](https://github.com/adobe/jsonschema2md/issues/153) [#153](https://github.com/adobe/jsonschema2md/issues/153) [#153](https://github.com/adobe/jsonschema2md/issues/153) [#153](https://github.com/adobe/jsonschema2md/issues/153)

## [3.1.2](https://github.com/adobe/jsonschema2md/compare/v3.1.1...v3.1.2) (2019-08-07)


### Bug Fixes

* always output POSIX paths ([3c1c42c](https://github.com/adobe/jsonschema2md/commit/3c1c42c))
* fix error logging from submodules ([dc634b2](https://github.com/adobe/jsonschema2md/commit/dc634b2))

## [3.1.1](https://github.com/adobe/jsonschema2md/compare/v3.1.0...v3.1.1) (2019-07-31)


### Bug Fixes

* **i18n init:** moved the i18n init part to the cli.js ([5e37d2d](https://github.com/adobe/jsonschema2md/commit/5e37d2d)), closes [#157](https://github.com/adobe/jsonschema2md/issues/157)
* **markdownwriter.js:** use path function to resolve the path ([5fe7db2](https://github.com/adobe/jsonschema2md/commit/5fe7db2)), closes [#157](https://github.com/adobe/jsonschema2md/issues/157)

# [3.1.0](https://github.com/adobe/jsonschema2md/compare/v3.0.1...v3.1.0) (2019-07-30)


### Features

* **i18n:** enable localization of all strings, provide en as default language ([daa58a2](https://github.com/adobe/jsonschema2md/commit/daa58a2)), closes [#143](https://github.com/adobe/jsonschema2md/issues/143)

## [3.0.1](https://github.com/adobe/jsonschema2md/compare/v3.0.0...v3.0.1) (2019-07-29)


### Bug Fixes

* **schema.js:** fix $ref not being resolved when nested deeper than once within an object ([6eb73c3](https://github.com/adobe/jsonschema2md/commit/6eb73c3)), closes [#155](https://github.com/adobe/jsonschema2md/issues/155)

# [3.0.0](https://github.com/adobe/jsonschema2md/compare/v2.1.2...v3.0.0) (2019-07-24)


### Bug Fixes

* **cli:** fix breaking changes to readdirp API ([5150f3f](https://github.com/adobe/jsonschema2md/commit/5150f3f))
* **package:** update readdirp to version 3.1.1 ([05cd51e](https://github.com/adobe/jsonschema2md/commit/05cd51e)), closes [#127](https://github.com/adobe/jsonschema2md/issues/127)


### Build System

* **package:** require minimum node version: 8 ([a9ec935](https://github.com/adobe/jsonschema2md/commit/a9ec935))


### BREAKING CHANGES

* **package:** Node 7 and lower are no longer supported, Node 8 is now the minimum version

## [2.1.2](https://github.com/adobe/jsonschema2md/compare/v2.1.1...v2.1.2) (2019-07-19)


### Bug Fixes

* Fix `$ref` within nested objects not generating correct markdown ([b8c9a49](https://github.com/adobe/jsonschema2md/commit/b8c9a49)), closes [#136](https://github.com/adobe/jsonschema2md/issues/136)

## [2.1.1](https://github.com/adobe/jsonschema2md/compare/v2.1.0...v2.1.1) (2019-05-29)


### Bug Fixes

* **package:** update async to version 3.0.1 ([4ffa21e](https://github.com/adobe/jsonschema2md/commit/4ffa21e))

# [2.1.0](https://github.com/adobe/jsonschema2md/compare/v2.0.0...v2.1.0) (2019-04-30)


### Features

* Apply prettier to generated markdown files for improved formatting ([0e8bde4](https://github.com/adobe/jsonschema2md/commit/0e8bde4))

# [2.0.0](https://github.com/adobe/jsonschema2md/compare/v1.0.0...v2.0.0) (2019-03-26)


### Bug Fixes

* **release:** Fix release process ([6bf5a10](https://github.com/adobe/jsonschema2md/commit/6bf5a10)), closes [#109](https://github.com/adobe/jsonschema2md/issues/109) [#90](https://github.com/adobe/jsonschema2md/issues/90)


### BREAKING CHANGES

* **release:** Major version bump

# 1.0.0 (2019-03-18)


### Bug Fixes

* **ci:** use node8 for releases ([9c2a186](https://github.com/adobe/jsonschema2md/commit/9c2a186))
