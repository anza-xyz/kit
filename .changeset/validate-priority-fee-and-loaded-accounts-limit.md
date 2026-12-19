---
'@solana/transaction-messages': patch
---

Validate `priorityFeeLamports` (u64 range and v1/v2 runtime version check) and `loadedAccountsDataSizeLimit` (integer in [1, 64 MiB]) in `@solana/transaction-messages`.
