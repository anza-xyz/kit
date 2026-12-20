---
'@solana/codecs-core': patch
---

`fixEncoderSize` now zeroes the unwritten rest of the field when `write` encodes a value shorter than the fixed size, so writing into existing bytes produces the same bytes as `encode`.
