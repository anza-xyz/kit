---
'@solana/offchain-messages': patch
---

Decode offchain message content losslessly and reject malformed UTF-8

The v0 and v1 offchain message codecs now decode the message content exactly as it was signed. Null characters and a leading byte order mark are preserved rather than stripped, and content that is not valid UTF-8 throws a `SOLANA_ERROR__CODECS__INVALID_UTF8_BYTES` error rather than being decoded with replacement characters. Encoding content that contains a lone surrogate now throws a `SOLANA_ERROR__CODECS__INVALID_UTF8_STRING` error. As a result, `assertOffchainMessageV1Equal` no longer considers content that differs only by null characters or a byte order mark to be equal, and the v0 decoder now validates the message length, format and size limit against every byte that follows the preamble.
