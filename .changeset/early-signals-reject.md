---
'@solana/rpc': patch
'@solana/rpc-subscriptions': patch
---

The request and subscription coalescers now reject straight away with the signal's reason when given an `AbortSignal` that is already aborted, as `fetch` and the uncoalesced subscription path already do. Before, `send({ abortSignal })` made the request anyway and resolved, and `subscribe({ abortSignal })` opened a server subscription that stayed open after every other subscriber had aborted, because the coalescers wait for an `abort` event that an already-aborted signal never fires. Such a `subscribe()` call used to resolve to an iterable that yields nothing; it now rejects.
