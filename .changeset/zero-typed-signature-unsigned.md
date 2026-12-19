---
'@solana/transactions': patch
---

Treat ML-DSA-44 typed signatures with an all-zero 2,420-byte signature payload as unsigned (`null`) when decoding v2 transactions and checking transaction signedness, matching the existing all-zero Ed25519 signature behavior.
