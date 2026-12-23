---
'@solana/codecs-core': patch
'@solana/codecs-data-structures': patch
---

`reverseDecoder` and `getBitArrayDecoder` with `backward: true` no longer modify the input when decoding a Node.js `Buffer`.
