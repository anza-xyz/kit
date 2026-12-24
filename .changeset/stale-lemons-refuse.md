---
'@solana/errors': minor
'@solana/transaction-messages': minor
---

Reject v1 transaction config masks that validators reject. The compiled transaction message decoder, `getCompiledTransactionConfigValuesDecoder` and `decompileTransactionConfig` now throw the new `SOLANA_ERROR__TRANSACTION__INVALID_CONFIG_MASK_UNKNOWN_BITS` error when a config mask sets a bit that is not assigned to a config value. Previously, such bits were ignored, so the config values that follow were read from the wrong offset. The new `assertIsValidTransactionConfigMask` function checks both this and the existing rule that the two priority fee bits must be set together, and `TRANSACTION_CONFIG_ALLOWED_BIT_MASK` holds the bits that are assigned.
