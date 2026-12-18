---
'@solana/transactions': minor
'@solana/rpc-api': minor
'@solana/rpc-subscriptions-api': minor
---

`getSignatureFromTransaction` now returns the ID of a v2 transaction (SIMD-0759) as 64 lowercase hex characters encoding the BLAKE3 hash of `solana-tx-message-v1` followed by the message bytes, matching the ID that the SIMD-0759 reference RPC now returns. It is still typed as a `Signature` until Kit settles on an API for transaction IDs, but it is not a valid signature, so `isSignature` and `assertIsSignature` reject it. The new `TransactionId` type from `@solana/transactions` describes these IDs: the `sendTransaction` response, `getSignaturesForAddress` results and `logsNotifications` signatures are now typed as `Signature | TransactionId`, and `getSignatureStatuses`, `getTransaction`, `getSignaturesForAddress` (`before` and `until`) and `signatureNotifications` accept a `TransactionId` wherever they accept a signature. This follows a prototype in the SIMD-0759 reference implementation and may change.
