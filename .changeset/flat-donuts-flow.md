---
'@solana/transactions': minor
---

`getSignatureFromTransaction` now returns the transaction ID of a v2 transaction (SIMD-0759): the BLAKE3 hash of `solana-tx-message-v1` followed by the message bytes, followed by 32 `0xff` bytes, encoded as a base58 `Signature`. This is the value the RPC returns from `sendTransaction` and accepts in `getSignatureStatuses` and `getTransaction` for v2 transactions, so `sendAndConfirmTransaction` can confirm them, including when the fee payer is not an Ed25519 signer. Legacy, v0 and v1 transactions are still identified by their fee payer's signature. This follows a prototype in the SIMD-0759 reference implementation and may change. `@solana/transactions` now depends on `@noble/hashes` for BLAKE3.
