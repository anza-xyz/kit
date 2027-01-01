---
'@solana/addresses': minor
'@solana/errors': minor
'@solana/transactions': minor
---

Fix the `encodeTypedSignature` JSDoc example to pass the signer address as the FIPS 204 ML-DSA-44 `context`, and add `assertTypedSignatureMatchesSignerAddress` to verify that a typed signature's embedded scheme, bump and public key derive the expected signer address. Accept raw Ed25519 signatures and expose `createProgramDerivedAddress` for derivation with a supplied bump.
