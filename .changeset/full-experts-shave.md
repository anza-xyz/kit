---
'@solana/transaction-confirmation': patch
---

Prevent signature and nonce confirmation strategies from resolving when aborted or when a subscription ends without a matching notification, reject immediately if `getTimeoutPromise` is called with an already-aborted signal, clean up the abort listener if subscription setup fails, and forward custom abort reasons through confirmation strategy signals.
