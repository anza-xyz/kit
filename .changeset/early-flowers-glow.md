---
'@solana/errors': patch
'@solana/transactions': patch
---

Reject v1 transactions with trailing bytes after the signatures, and v1 transactions over 4096 bytes, in `getTransactionDecoder`.
