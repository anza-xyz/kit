---
'@solana/transactions': minor
'@solana/errors': minor
---

Add experimental support for encoding and decoding v2 transactions (SIMD-0759), whose signatures are typed signatures that can use the Ed25519 or ML-DSA-44 signature schemes. Ed25519 signatures are stored in a v2 transaction's signatures map as 64-byte signatures, as in every other version, while signatures of other schemes are stored as their full typed signature bytes. Use `getTypedSignerAddress` to derive the address and bump of an ML-DSA-44 signer from its public key, and `encodeTypedSignature` to build the typed signature to place in the signatures map. v2 transactions share the 4096-byte size limit of v1 transactions.
