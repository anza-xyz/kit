---
'@solana/errors': patch
'@solana/transaction-messages': patch
---

`compressTransactionMessageUsingAddressLookupTables` now throws a `SOLANA_ERROR__TRANSACTION__ADDRESS_LOOKUP_TABLES_NOT_SUPPORTED_FOR_VERSION` error when given a transaction message whose version is not 0. Its type already only accepted version 0 messages, but untyped callers could previously produce lookup metas on legacy, v1, or v2 messages that cannot be compiled.
