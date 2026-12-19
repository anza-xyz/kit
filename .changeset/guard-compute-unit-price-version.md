---
'@solana/errors': patch
'@solana/transaction-messages': patch
---

Throw `SOLANA_ERROR__TRANSACTION__COMPUTE_UNIT_PRICE_NOT_SUPPORTED_FOR_VERSION` at runtime when `setTransactionMessageComputeUnitPrice` or `getTransactionMessageComputeUnitPrice` is called with a v1 or v2 transaction message instead of silently appending a legacy `SetComputeUnitPrice` instruction.
