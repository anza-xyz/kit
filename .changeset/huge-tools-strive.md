---
'@solana/rpc-transformers': patch
'@solana/rpc-graphql': patch
---

Preserve `__proto__` keys in RPC payloads as own properties instead of replacing the prototype of the traversed object
