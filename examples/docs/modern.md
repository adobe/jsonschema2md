# Modern Schema

```txt
https://example.com/schemas/modern
```

This is an example schema that uses keywords introduced in JSON Schema 2019-09 and 2020-12.

| Abstract            | Extensible | Status         | Identifiable | Custom Properties | Additional Properties | Access Restrictions | Defined In                                                                           |
| :------------------ | :--------- | :------------- | :----------- | :---------------- | :-------------------- | :------------------ | :----------------------------------------------------------------------------------- |
| Can be instantiated | Yes        | Unknown status | No           | Forbidden         | Allowed               | none                | [modern.schema.json](../generated-schemas/modern.schema.json "open original schema") |

## Modern Type

`object` ([Modern](modern.md))

# Modern Properties

| Property              | Type     | Required | Nullable       | Defined by                                                                                        |
| :-------------------- | :------- | :------- | :------------- | :------------------------------------------------------------------------------------------------ |
| [point](#point)       | `array`  | Optional | cannot be null | [Modern](modern-properties-point.md "https://example.com/schemas/modern#/properties/point")       |
| [tags](#tags)         | `array`  | Optional | cannot be null | [Modern](modern-properties-tags.md "https://example.com/schemas/modern#/properties/tags")         |
| [billing](#billing)   | `object` | Optional | cannot be null | [Modern](modern-defs-billing.md "https://example.com/schemas/modern#/properties/billing")         |
| [customer](#customer) | Merged   | Optional | cannot be null | [Modern](modern-properties-customer.md "https://example.com/schemas/modern#/properties/customer") |
| [labels](#labels)     | `object` | Optional | cannot be null | [Modern](modern-properties-labels.md "https://example.com/schemas/modern#/properties/labels")     |

## point

A tuple of two coordinates, without further items.

`point`

* is optional

* Type: an array where each item follows the corresponding schema in the following list:

  1. [x](modern-properties-point-prefixitems-x.md "check type definition")

  2. [y](modern-properties-point-prefixitems-y.md "check type definition")

  3. and no further items are allowed

* cannot be null

* defined in: [Modern](modern-properties-point.md "https://example.com/schemas/modern#/properties/point")

### point Type

an array where each item follows the corresponding schema in the following list:

1. [x](modern-properties-point-prefixitems-x.md "check type definition")

2. [y](modern-properties-point-prefixitems-y.md "check type definition")

3. and no further items are allowed

## tags

A list of tags that contains at least one priority tag.

`tags`

* is optional

* Type: `string[]`

* cannot be null

* defined in: [Modern](modern-properties-tags.md "https://example.com/schemas/modern#/properties/tags")

### tags Type

`string[]`

### tags Constraints

**contains**: this array must contain at least one item that validates against the schema: [Priority Tag](modern-properties-tags-priority-tag.md "check type definition")

## billing

A credit card number requires a billing address, and a bank account its details.

`billing`

* is optional

* Type: `object` ([Billing](modern-defs-billing.md))

* cannot be null

* defined in: [Modern](modern-defs-billing.md "https://example.com/schemas/modern#/properties/billing")

### billing Type

`object` ([Billing](modern-defs-billing.md))

### billing Constraints

**dependent required**: if one of the following properties is present, the properties listed with it are required as well:

* `credit_card`: `billing_address`

**dependent schemas**: if one of the following properties is present, this object must validate against the schema listed with it as well:

* `bank_account`: [Bank Account Details](modern-defs-billing-dependentschemas-bank-account-details.md "check type definition")

**unevaluated properties**: this object may not have properties other than the ones evaluated by other keywords, including in subschemas

## customer

A person who also has a customer number.

`customer`

* is optional

* Type: merged type ([Details](modern-properties-customer.md))

* cannot be null

* defined in: [Modern](modern-properties-customer.md "https://example.com/schemas/modern#/properties/customer")

### customer Type

merged type ([Details](modern-properties-customer.md))

all of

* [Person](modern-defs-person.md "check type definition")

## labels

Labels with lowercase names.

`labels`

* is optional

* Type: `object` ([Details](modern-properties-labels.md))

* cannot be null

* defined in: [Modern](modern-properties-labels.md "https://example.com/schemas/modern#/properties/labels")

### labels Type

`object` ([Details](modern-properties-labels.md))

### labels Constraints

**property names**: the names of all properties of this object must validate against the schema: [Untitled string in Modern](modern-properties-labels-propertynames.md "check type definition")

# Modern Definitions

## Definitions group person

Reference this group by using

```json
{"$ref":"https://example.com/schemas/modern#/$defs/person"}
```

| Property      | Type     | Required | Nullable       | Defined by                                                                                                         |
| :------------ | :------- | :------- | :------------- | :----------------------------------------------------------------------------------------------------------------- |
| [name](#name) | `string` | Optional | cannot be null | [Modern](modern-defs-person-properties-name.md "https://example.com/schemas/modern#/$defs/person/properties/name") |

### name



`name`

* is optional

* Type: `string`

* cannot be null

* defined in: [Modern](modern-defs-person-properties-name.md "https://example.com/schemas/modern#/$defs/person/properties/name")

#### name Type

`string`

## Definitions group billing

Reference this group by using

```json
{"$ref":"https://example.com/schemas/modern#/$defs/billing"}
```

| Property                             | Type     | Required | Nullable       | Defined by                                                                                                                                 |
| :----------------------------------- | :------- | :------- | :------------- | :----------------------------------------------------------------------------------------------------------------------------------------- |
| [name](#name-1)                      | `string` | Optional | cannot be null | [Modern](modern-defs-billing-properties-name.md "https://example.com/schemas/modern#/$defs/billing/properties/name")                       |
| [credit\_card](#credit_card)         | `string` | Optional | cannot be null | [Modern](modern-defs-billing-properties-credit_card.md "https://example.com/schemas/modern#/$defs/billing/properties/credit_card")         |
| [billing\_address](#billing_address) | `string` | Optional | cannot be null | [Modern](modern-defs-billing-properties-billing_address.md "https://example.com/schemas/modern#/$defs/billing/properties/billing_address") |
| [bank\_account](#bank_account)       | `string` | Optional | cannot be null | [Modern](modern-defs-billing-properties-bank_account.md "https://example.com/schemas/modern#/$defs/billing/properties/bank_account")       |

### name



`name`

* is optional

* Type: `string`

* cannot be null

* defined in: [Modern](modern-defs-billing-properties-name.md "https://example.com/schemas/modern#/$defs/billing/properties/name")

#### name Type

`string`

### credit\_card



`credit_card`

* is optional

* Type: `string`

* cannot be null

* defined in: [Modern](modern-defs-billing-properties-credit_card.md "https://example.com/schemas/modern#/$defs/billing/properties/credit_card")

#### credit\_card Type

`string`

### billing\_address



`billing_address`

* is optional

* Type: `string`

* cannot be null

* defined in: [Modern](modern-defs-billing-properties-billing_address.md "https://example.com/schemas/modern#/$defs/billing/properties/billing_address")

#### billing\_address Type

`string`

### bank\_account



`bank_account`

* is optional

* Type: `string`

* cannot be null

* defined in: [Modern](modern-defs-billing-properties-bank_account.md "https://example.com/schemas/modern#/$defs/billing/properties/bank_account")

#### bank\_account Type

`string`
