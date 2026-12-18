---
'@solana/rpc-api': minor
'@solana/rpc-spec-types': minor
'@solana/rpc-types': minor
---

Add `instructionDataEncoding` to `getBlock` and `getTransaction`. On supported endpoints, pass `'base64'` to receive raw instruction data as `[data, 'base64']` in JSON responses. Existing calls still return base58 strings.
