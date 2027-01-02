---
'@solana/codecs-core': patch
---

Fix `containsBytes` returning `false` when the bytes match at a negative offset. The end of the comparison slice was computed from the negative offset before the offset was resolved, so an end of `0` was read as an absolute index and the slice came back empty. For example, `containsBytes(Uint8Array.of(1, 2, 3, 4), Uint8Array.of(4), -1)` now returns `true`. It now resolves offsets like `slice`, truncating fractional offsets toward zero and treating `NaN` as `0`.
