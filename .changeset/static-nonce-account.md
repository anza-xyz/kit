---
'@solana/transaction-messages': patch
---

`compressTransactionMessageUsingAddressLookupTables` no longer moves the nonce account of a durable nonce transaction into a lookup table. Since SIMD-0242, the nonce account must be a static account, and leaders drop nonce transactions whose nonce account comes from a lookup table.
