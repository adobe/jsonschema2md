# Untitled string in Simple Types Schema

```txt
https://example.com/schemas/simpletypes#/properties/string_pattern_singleexample
```

A string following a regular expression

| Abstract            | Extensible | Status         | Identifiable            | Custom Properties | Additional Properties | Access Restrictions | Defined In                                                                                       |
| :------------------ | :--------- | :------------- | :---------------------- | :---------------- | :-------------------- | :------------------ | :----------------------------------------------------------------------------------------------- |
| Can be instantiated | No         | Unknown status | Unknown identifiability | Forbidden         | Allowed               | none                | [simpletypes.schema.json\*](../generated-schemas/simpletypes.schema.json "open original schema") |

## string\_pattern\_singleexample Type

`string`

## string\_pattern\_singleexample Constraints

**pattern**: the string must match the following regular expression:&#x20;

```regexp
^ba.$
```

[try pattern](https://regexr.com/?expression=%5Eba.%24 "try regular expression with regexr.com")

## string\_pattern\_singleexample Examples

```json
"bar"
```
