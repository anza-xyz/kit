---
'@solana/errors': patch
'@solana/instruction-plans': patch
'@solana/kit': patch
---

Report `SOLANA_ERROR__TRANSACTION_SUBMITTED_BUT_NOT_CONFIRMED` with the RPC signature when confirmation is inconclusive after submission. Single-transaction plan errors preserve this code and the underlying cause so callers can check the transaction status before retrying.
