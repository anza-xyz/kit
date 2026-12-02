---
'@solana/rpc-subscriptions-api': patch
---

Fix `programNotifications` with `jsonParsed` encoding returning `bigint` for parsed account fields that are typed as `number`, such as a mint's `decimals`. The allow-list of numeric fields assumed each notification's `value` was an array of accounts, but it is a single keyed account, so none of those fields were kept as numbers.
