---
'@solana/keys': patch
---

`isSignature` now returns `false` instead of throwing when given a string of signature length that contains characters outside the base58 alphabet, such as a hex v2 transaction ID.
