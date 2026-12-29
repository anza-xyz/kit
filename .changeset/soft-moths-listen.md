---
'@solana/rpc-subscriptions-spec': patch
---

Fix an unhandled `AbortError` when sending a subscribe message fails, for example because the socket is closing. The caller received the send error, and then an abort rejected a promise that nothing was listening to, which ends a Node process. Since 8.7.0 the default transport does this at once; before that it took the caller aborting its own signal.
