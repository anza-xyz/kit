---
'@solana/rpc-api': patch
'@solana/rpc-subscriptions-api': patch
'@solana/rpc-types': patch
---

Deprecate vote APIs and document Alpenglow behaviour in RPC types

- `voteNotifications()` is deprecated. RPC nodes don't send vote notifications; Agave 4.5 deprecates `voteSubscribe` and Agave 5.0 removes it.
- The `'allWithVotes'` filter for `logsNotifications()` is deprecated in favour of `'all'`. Agave 4.5 treats it as `'all'`, and Agave 5.0 rejects it.
- `Commitment` now notes that `confirmed` is equivalent to `finalized` on Alpenglow clusters, including mainnet, and links to the current solana.com commitment docs.
- `getSignatureStatuses` notes that `confirmations` is `0n` until finalized on Alpenglow clusters, and `getBlockCommitment` notes that `commitment` is always `null` on them.
