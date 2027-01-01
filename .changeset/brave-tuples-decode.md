---
'@solana/transaction-introspection': patch
---

`decodeTransactionFromRpcResponse`, `getInnerInstructionsFromMeta` and `walkInstructions` now accept responses requested with `instructionDataEncoding: 'base64'`. Previously they threw a `TypeError`, because they expected raw instruction data to always be a base58 string.
