---
'@solana/errors': patch
'@solana/transaction-messages': patch
---

Reject `ComputeBudget111111111111111111111111111111` instructions when compiling v1 and v2 transaction messages and direct callers to the native transaction config helpers (`setTransactionMessagePriorityFeeLamports`, `setTransactionMessageComputeUnitLimit`, `setTransactionMessageLoadedAccountsDataSizeLimit`, `setTransactionMessageHeapSize`).
