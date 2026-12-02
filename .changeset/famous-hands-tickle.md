---
'@solana/rpc-types': minor
'@solana/rpc-api': minor
'@solana/rpc-subscriptions-api': minor
---

Support more of the account filters defined by the Solana RPC spec in `getProgramAccounts` and `programNotifications`:

- The new `'tokenAccountState'` filter (exported as `GetProgramAccountsTokenAccountStateFilter`) matches only initialized SPL Token and Token-2022 token accounts.
- The `encoding` of a `memcmp` filter is now optional for base58 bytes, matching the server's default.

```ts
const tokenAccounts = await rpc
    .getProgramAccounts(TOKEN_PROGRAM_ADDRESS, {
        filters: ['tokenAccountState', { memcmp: { bytes: mintAddress, offset: 0n } }],
    })
    .send();
```
