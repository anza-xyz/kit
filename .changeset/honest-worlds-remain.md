---
'@solana/rpc-api': minor
'@solana/rpc-subscriptions-api': minor
---

Add request options defined by the Solana RPC spec:

- `dataSlice` is now accepted by `getAccountInfo` and `getMultipleAccounts` when no `encoding` is given, and by `accountNotifications` and `programNotifications` for every encoding except `jsonParsed`.
- `sortResults` on `getProgramAccounts` and `getLargestAccounts`. Pass `false` to let the server skip sorting.
- `minContextSlot` on `getStakeMinimumDelegation`, `getBlocks`, and `getBlocksWithLimit`.
- `commitment` and `minContextSlot` on `getSignatureStatuses`. Its server default commitment is `processed`, and the `createSolanaRpc*()` helpers do not apply their default commitment to it.
- `recentBlockhash` on `requestAirdrop`.
- `signatureNotifications` accepts a non-literal `boolean` for `enableReceivedNotification`, typing its notifications as either kind.
