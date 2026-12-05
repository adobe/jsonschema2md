# Priority Tag Schema

```txt
https://example.com/schemas/modern#/properties/tags/contains
```



| Abstract            | Extensible | Status         | Identifiable            | Custom Properties | Additional Properties | Access Restrictions | Defined In                                                                             |
| :------------------ | :--------- | :------------- | :---------------------- | :---------------- | :-------------------- | :------------------ | :------------------------------------------------------------------------------------- |
| Can be instantiated | No         | Unknown status | Unknown identifiability | Forbidden         | Allowed               | none                | [modern.schema.json\*](../generated-schemas/modern.schema.json "open original schema") |

## contains Type

`string` ([Priority Tag](modern-properties-tags-priority-tag.md))

## contains Constraints

**pattern**: the string must match the following regular expression:&#x20;

```regexp
^priority:
```

[try pattern](https://regexr.com/?expression=%5Epriority%3A "try regular expression with regexr.com")
