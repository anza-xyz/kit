---
'@solana/codecs-core': patch
---

`resizeCodec`, `resizeEncoder` and `resizeDecoder` now resize the `maxSize` of variable-size codecs too, and so do `padLeftCodec` and `padRightCodec`, which are built on them. For example, `padLeftCodec(getOptionCodec(getU32Codec()), 4).maxSize` was `5` while `some(1)` encodes to 9 bytes.
