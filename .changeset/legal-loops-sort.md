---
'@solana/rpc-api': patch
'@solana/rpc-graphql': patch
'@solana/rpc-subscriptions-api': patch
'@solana/rpc-types': patch
---

Fix RPC request and response types that disagreed with what the server accepts and returns:

- The `commitment` option of `getBlock` and `blockNotifications` was typed as `Omit<Commitment, 'processed'>`, which accepted any string. It now only accepts `'confirmed'` or `'finalized'`.
- `getTransaction` no longer accepts `commitment: 'processed'` or `maxSupportedTransactionVersion: 'legacy'`. The server rejects both with an invalid params error.
- In versioned `jsonParsed` transactions returned by `getBlock` and `blockNotifications`, the `source` of each account key can now be `'lookupTable'` as well as `'transaction'`.
