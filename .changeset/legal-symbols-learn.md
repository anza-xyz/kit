---
'@solana/codecs-numbers': patch
---

Reject `NaN` in `assertNumberIsBetweenForCodec` so integer codecs (`u8`, `u16`, `u32`, `u64`, `u128`, `u256`, `i8`, `i16`, `i32`, `i64`, `i128`, `i256`, and `shortU16`) throw `SOLANA_ERROR__CODECS__NUMBER_OUT_OF_RANGE` instead of silently encoding `0` (or throwing an unwrapped `RangeError` for bigint codecs). Floating-point codecs (`f32`, `f64`) are unaffected.
