---
'@solana/transaction-messages': minor
'@solana/transactions': patch
---

`getTransactionDecoder` now finds the end of a transaction by reading the length of its message, and `decode` throws `SOLANA_ERROR__CODECS__EXPECTED_DECODER_TO_CONSUME_ENTIRE_BYTE_ARRAY` if any bytes are left over after it. Previously, every byte after the signatures of a legacy or v0 transaction, or before the signatures of a v1 transaction, was treated as part of the message, so bytes that validators reject were decoded and re-encoded unchanged. When the decoder is composed within another decoder, such as an array of transactions, `read` now stops at the end of each transaction, and each transaction's envelope is detected from its own first byte rather than the first byte of the whole array. The `messageBytes` of a decoded v1 transaction is now a copy of the given bytes rather than a view of them, as it already was for legacy and v0 transactions.

The new `getCompiledTransactionMessageEndOffset` function in `@solana/transaction-messages` returns the offset at which a compiled transaction message ends, without decoding its addresses, instructions or config values. Like the message decoder, it throws for v1 config masks that validators reject.
