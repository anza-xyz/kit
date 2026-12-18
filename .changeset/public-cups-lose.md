---
'@solana/transaction-messages': minor
'@solana/transactions': minor
'@solana/transaction-introspection': minor
'@solana/rpc-types': minor
'@solana/kit': minor
---

Add experimental support for version 2 transaction messages (SIMD-0759). A v2 message uses the same format as a v1 message, so `createTransactionMessage({ version: 2 })`, the v1 config helpers (`setTransactionMessageConfig`, `setTransactionMessageComputeUnitLimit` and friends), compiling, decompiling and the message codecs all work with v2 messages, and the new `V2CompiledTransactionMessage` type describes a compiled v2 message. Encoding or decoding a full v2 transaction is not supported yet and throws `SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED`.
