---
'@solana/subscribable': patch
---

Fix `bridgeStoreToAsyncIterable` throwing `Promise.withResolvers is not a function` on Node 20, the minimum version in `engines`. The function now creates its wake-up promise by hand instead of calling `Promise.withResolvers`.
