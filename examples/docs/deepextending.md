# Deeply Extending Schema

```txt
https://example.com/schemas/deepextending
```

This is an extending schema. It is extending another extending schema. It pulls `definitions` from other schemas.

| Abstract               | Extensible | Status         | Identifiable            | Custom Properties | Additional Properties | Access Restrictions | Defined In                                                                                         |
| :--------------------- | :--------- | :------------- | :---------------------- | :---------------- | :-------------------- | :------------------ | :------------------------------------------------------------------------------------------------- |
| Cannot be instantiated | Yes        | Unknown status | Unknown identifiability | Forbidden         | Allowed               | none                | [deepextending.schema.json](../generated-schemas/deepextending.schema.json "open original schema") |

## Deeply Extending Type

`object` ([Deeply Extending](deepextending.md))

all of

* [second](extensible-definitions-second.md "check type definition")

* [myid](definitions-definitions-myid.md "check type definition")

* [third](extending-definitions-third.md "check type definition")

* [fourth](deepextending-definitions-fourth.md "check type definition")

# Deeply Extending Definitions

## Definitions group fourth

Reference this group by using

```json
{"$ref":"https://example.com/schemas/deepextending#/definitions/fourth"}
```

| Property    | Type     | Required | Nullable       | Defined by                                                                                                                                            |
| :---------- | :------- | :------- | :------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- |
| [hey](#hey) | `string` | Optional | cannot be null | [Deeply Extending](deepextending-definitions-fourth-properties-hey.md "https://example.com/schemas/deepextending#/definitions/fourth/properties/hey") |

### hey

A unique identifier given to every addressable thing.

`hey`

* is optional

* Type: `string`

* cannot be null

* defined in: [Deeply Extending](deepextending-definitions-fourth-properties-hey.md "https://example.com/schemas/deepextending#/definitions/fourth/properties/hey")

#### hey Type

`string`
