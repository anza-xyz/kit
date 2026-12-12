---
'@solana/codecs-data-structures': patch
---

Pass the bytes starting at the current offset to the byte predicates of `getPredicateDecoder`, `getPredicateCodec`, `getPatternMatchDecoder` and `getPatternMatchCodec`. They used to receive the whole byte array, so a predicate such as `bytes => bytes[0] === 1` looked at the wrong byte whenever the decoder was nested in another codec or read from a non-zero offset. This also fixes `getTransactionDecoder().read(bytes, offset)` choosing the envelope shape from the first byte of the array instead of the first byte of the transaction.
