# tags Schema

```txt
https://example.com/schemas/modern#/properties/tags
```

A list of tags that contains at least one priority tag.

| Abstract            | Extensible | Status         | Identifiable            | Custom Properties | Additional Properties | Access Restrictions | Defined In                                                                             |
| :------------------ | :--------- | :------------- | :---------------------- | :---------------- | :-------------------- | :------------------ | :------------------------------------------------------------------------------------- |
| Can be instantiated | No         | Unknown status | Unknown identifiability | Forbidden         | Allowed               | none                | [modern.schema.json\*](../generated-schemas/modern.schema.json "open original schema") |

## tags Type

`string[]`

## tags Constraints

**contains**: this array must contain at least one item that validates against the schema: [Priority Tag](modern-properties-tags-priority-tag.md "check type definition")
