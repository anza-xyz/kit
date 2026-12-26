---
'@solana/errors': patch
'@solana/kit': patch
'@solana/transaction-messages': patch
'@solana/transactions': patch
---

Throw `SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED` instead of falling back to legacy behaviour when a function receives a transaction or transaction message with an unsupported version. Previously, the compute unit limit, heap size and loaded accounts data size helpers treated any version other than 1 as a legacy or v0 message and added Compute Budget instructions to it, `getTransactionSizeLimit` and `getTransactionMessageSizeLimit` returned the legacy size limit, and the transaction encoder used the legacy envelope. This can only happen with JavaScript callers or values cast to a transaction message type, since TypeScript already rejects unsupported versions.
