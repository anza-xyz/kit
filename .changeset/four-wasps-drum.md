---
'@solana/rpc-api': minor
'@solana/rpc-types': minor
'@solana/rpc-subscriptions-api': minor
'@solana/transactions': patch
---

Add TxV2 `transactionId` support, `transactionDetails: 'ids'` for `getBlock`, and structured signature types across `@solana/rpc-types`, `@solana/rpc-api`, and `@solana/transactions`. Add ID-only block notifications to `@solana/rpc-subscriptions-api` with rewards included when requested. Keep ML-DSA-44 signature bumps as numbers in transaction and block responses.
