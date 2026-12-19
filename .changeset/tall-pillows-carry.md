---
'@solana/errors': patch
'@solana/transaction-messages': minor
---

Reject v1 and v2 transaction config masks with unknown bits set. The decoder and `decompileTransactionConfig` now throw `SOLANA_ERROR__TRANSACTION__INVALID_CONFIG_MASK_UNKNOWN_BITS` instead of silently ignoring bits 5 to 31. The package also exports `assertIsValidTransactionConfigMask` and `TRANSACTION_CONFIG_KNOWN_BITS_MASK`.
