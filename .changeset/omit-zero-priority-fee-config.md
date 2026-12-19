---
'@solana/transaction-messages': patch
---

Omit `priorityFeeLamports: 0n` from compiled v1 and v2 transaction config masks and values so zero priority fees match the runtime default and save 8 wire bytes per transaction.
