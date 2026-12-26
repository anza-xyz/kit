---
'@solana/errors': patch
'@solana/kit': patch
'@solana/transaction-messages': patch
---

Reject loaded accounts data size limits outside the integer range of 1 to 67,108,864 bytes in `setTransactionMessageLoadedAccountsDataSizeLimit` and `setTransactionMessageConfig`. Resource estimation still reserves space for the limit on v1 messages.
