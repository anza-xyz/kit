---
'@solana/options': patch
---

Fix `unwrapOptionRecursively` turning `Date` values into empty objects. `Date` is documented as a type that is preserved as-is and is now returned unchanged.
