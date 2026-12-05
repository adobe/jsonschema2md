# Billing Schema

```txt
https://example.com/schemas/modern#/$defs/billing
```

A credit card number requires a billing address, and a bank account its details.

| Abstract            | Extensible | Status         | Identifiable | Custom Properties | Additional Properties | Access Restrictions | Defined In                                                                             |
| :------------------ | :--------- | :------------- | :----------- | :---------------- | :-------------------- | :------------------ | :------------------------------------------------------------------------------------- |
| Can be instantiated | No         | Unknown status | No           | Forbidden         | Forbidden             | none                | [modern.schema.json\*](../generated-schemas/modern.schema.json "open original schema") |

## billing Type

`object` ([Billing](modern-defs-billing.md))

## billing Constraints

**dependent required**: if one of the following properties is present, the properties listed with it are required as well:

* `credit_card`: `billing_address`

**dependent schemas**: if one of the following properties is present, this object must validate against the schema listed with it as well:

* `bank_account`: [Bank Account Details](modern-defs-billing-dependentschemas-bank-account-details.md "check type definition")

**unevaluated properties**: this object may not have properties other than the ones evaluated by other keywords, including in subschemas

# billing Properties

| Property                             | Type     | Required | Nullable       | Defined by                                                                                                                                 |
| :----------------------------------- | :------- | :------- | :------------- | :----------------------------------------------------------------------------------------------------------------------------------------- |
| [name](#name)                        | `string` | Optional | cannot be null | [Modern](modern-defs-billing-properties-name.md "https://example.com/schemas/modern#/$defs/billing/properties/name")                       |
| [credit\_card](#credit_card)         | `string` | Optional | cannot be null | [Modern](modern-defs-billing-properties-credit_card.md "https://example.com/schemas/modern#/$defs/billing/properties/credit_card")         |
| [billing\_address](#billing_address) | `string` | Optional | cannot be null | [Modern](modern-defs-billing-properties-billing_address.md "https://example.com/schemas/modern#/$defs/billing/properties/billing_address") |
| [bank\_account](#bank_account)       | `string` | Optional | cannot be null | [Modern](modern-defs-billing-properties-bank_account.md "https://example.com/schemas/modern#/$defs/billing/properties/bank_account")       |

## name



`name`

* is optional

* Type: `string`

* cannot be null

* defined in: [Modern](modern-defs-billing-properties-name.md "https://example.com/schemas/modern#/$defs/billing/properties/name")

### name Type

`string`

## credit\_card



`credit_card`

* is optional

* Type: `string`

* cannot be null

* defined in: [Modern](modern-defs-billing-properties-credit_card.md "https://example.com/schemas/modern#/$defs/billing/properties/credit_card")

### credit\_card Type

`string`

## billing\_address



`billing_address`

* is optional

* Type: `string`

* cannot be null

* defined in: [Modern](modern-defs-billing-properties-billing_address.md "https://example.com/schemas/modern#/$defs/billing/properties/billing_address")

### billing\_address Type

`string`

## bank\_account



`bank_account`

* is optional

* Type: `string`

* cannot be null

* defined in: [Modern](modern-defs-billing-properties-bank_account.md "https://example.com/schemas/modern#/$defs/billing/properties/bank_account")

### bank\_account Type

`string`
