---
'@solana/transactions': minor
'@solana/signers': minor
---

`getTransactionMessageSize` now accounts for typed signatures in experimental v2 transaction messages (SIMD-0759): a signer in the message that declares a signature scheme, such as a `TypedSigner`, is counted with the length of its typed signature instead of an Ed25519 one. Previously, each ML-DSA-44 signer was undercounted by 3,669 bytes. The new `SignerWithSignatureScheme` type and `isSignatureScheme` guard are exported from `@solana/transactions`. The signing functions of `@solana/signers` also check the size of a v2 transaction after signing and throw `SOLANA_ERROR__TRANSACTION__EXCEEDS_SIZE_LIMIT` if it is too large.
