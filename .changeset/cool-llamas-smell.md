---
'@solana/errors': patch
---

Fix a `SolanaError` constructed with the context of another `SolanaError` reporting the other error's code. The context of an existing error carries its `__code`, which overwrote the code of the new error, so `isSolanaError(e, code)` could not match it. The new error's own code is now kept. The error's message was already formatted from that code and is unchanged. This affected `assertIsBlockhash` and `blockhash` (`@solana/rpc-types`), which could throw a `SOLANA_ERROR__BLOCKHASH_STRING_LENGTH_OUT_OF_RANGE` or `SOLANA_ERROR__INVALID_BLOCKHASH_BYTE_LENGTH` error identifying itself with an `@solana/addresses` code, and `assertIsOffchainMessageApplicationDomain` and `offchainMessageApplicationDomain` (`@solana/offchain-messages`).
