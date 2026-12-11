---
'@solana/rpc-types': minor
'@solana/rpc-api': minor
'@solana/rpc-graphql': minor
'@solana/rpc-subscriptions-api': minor
---

Add response fields defined by the Solana RPC spec:

- `apiVersion` on the context of every `SolanaRpcResponse`: the software version of the node that served the response, when reported.
- `transactionIndex` on `getTransaction`: the transaction's position within its block. It is kept as a `number`.
- `numRewardPartitions` on `getBlock` and `blockNotifications`, present on epoch-boundary blocks that carry partitioned rewards.
- `costUnits` on full transaction meta in `getBlock` (already present on `getTransaction`).
- `rewards` on transaction meta in `getBlock` with `transactionDetails: 'accounts'`.
- `addressTableLookups` on versioned `jsonParsed` messages in `getBlock`.
- `commission` on `Fee` and `Rent` rewards, which is `null` when present, so `commission` can be read on any `Reward` without narrowing. Because every reward type can now carry a `commission` property, `'commission' in reward` no longer narrows to `Staking` or `Voting` rewards. Narrow on `rewardType` instead.
- `getBlockProduction`'s response `range.lastSlot` is now typed as always present.
- The GraphQL schema gains `Block.numRewardPartitions`, `TransactionMeta.costUnits` and `Transaction.transactionIndex`.
