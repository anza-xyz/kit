---
'@solana/rpc-types': minor
'@solana/rpc-api': minor
'@solana/rpc-subscriptions-api': minor
'@solana/rpc-graphql': minor
---

Add the optional `loadedAccountsDataSize` field to transaction meta returned by `getTransaction`, `getBlock`, `getTransactionsForAddress` and `blockNotifications`, and to the GraphQL `TransactionMeta` type. It reports the number of bytes of account data the runtime actually loaded while executing the transaction, and is kept as a `number`. Agave v5.0 and later send it; older validators, older ledger data and `transactionDetails: 'accounts'` responses omit it.
