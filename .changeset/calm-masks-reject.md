---
'@solana/errors': patch
'@solana/transaction-messages': patch
---

Reject v1 transactions whose `TransactionConfigMask` has unassigned bits set, in the compiled transaction message decoder and `decompileTransactionConfig`.
