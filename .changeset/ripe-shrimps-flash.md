---
'@solana/rpc-types': minor
---

The `memcmp` filter used by `getProgramAccounts` and `programNotifications` now accepts `bytes` as an array of byte values, as defined by the Solana RPC spec. This saves encoding the comparison bytes as base58 or base64 first. `encoding` is not accepted with this form.

```ts
const accounts = await rpc
    .getProgramAccounts(programAddress, {
        filters: [{ memcmp: { bytes: Array.from(discriminator), offset: 0n } }],
    })
    .send();
```
