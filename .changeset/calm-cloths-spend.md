---
'@solana/transactions': patch
---

Treat ML-DSA-44 placeholders with an all-zero signature payload as unsigned. Preserve the public key and bump when decoding and re-encoding a v2 transaction.
