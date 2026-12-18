---
'@solana/signers': minor
'@solana/errors': minor
---

Add `createTypedSigner` for signing v2 transactions (SIMD-0759) with signature schemes other than Ed25519, such as ML-DSA-44. You provide the scheme, the public key and a function that signs message bytes with a context to bind into the signature (for ML-DSA-44, the FIPS 204 context string, which is the signer's address); the returned `TypedSigner` derives its address from the scheme and public key, and is a `TransactionPartialSigner` that writes full typed signatures. It throws the new `SOLANA_ERROR__SIGNER__TYPED_SIGNER_CANNOT_SIGN_TRANSACTION_VERSION` error when asked to sign a transaction that isn't v2.
