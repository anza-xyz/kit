---
'@solana/kit': patch
---

Check whether a blockhash transaction landed before reporting `BLOCK_HEIGHT_EXCEEDED`

`sendAndConfirmTransactionFactory` now looks up the transaction's signature status when the block height passes the transaction's `lastValidBlockHeight`, as `sendAndConfirmDurableNonceTransactionFactory` already does when the nonce advances. Previously, a transaction that landed in the last block in which its blockhash was valid could be reported as expired if the block height was observed before the signature notification, prompting a retry that would send it a second time. A transaction that landed at the requested commitment now resolves (or throws its on-chain error), one that landed at a lower commitment continues to wait for the signature notification, and one that never landed still throws `BLOCK_HEIGHT_EXCEEDED`.
