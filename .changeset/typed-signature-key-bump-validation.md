---
'@solana/errors': patch
'@solana/transactions': patch
'@solana/signers': patch
---

Validate the public key length and scheme in `getTypedSignerAddress` (and `createTypedSigner`) and validate that `bump` is an integer in `[0, 255]` in `encodeTypedSignature`. Previously, passing a wrong-length public key silently derived an unspendable typed signer address, and passing an out-of-range or non-integer bump silently wrapped into a single byte.

Report an unsupported scheme when callers pass Ed25519 to `encodeTypedSignature`, matching `getTypedSignerAddress`.
