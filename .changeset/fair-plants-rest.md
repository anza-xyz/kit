---
'@solana/transactions': minor
---

Raise the size limit of v1 and v2 transactions to 8192 bytes, following SIMD-0742. `V1_TRANSACTION_SIZE_LIMIT` is now 8192, and it applies to the experimental v2 transactions (SIMD-0759) as well, so a v2 transaction can now carry two ML-DSA-44 signatures. Validators that support v2 transactions activate SIMD-0742 alongside them; before sending a v1 transaction larger than 4096 bytes, check that SIMD-0742 is active on your cluster.
