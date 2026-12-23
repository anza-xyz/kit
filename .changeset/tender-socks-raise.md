---
'@solana/rpc-graphql': patch
---

Forward `programAccounts` byte filters to `getProgramAccounts` even when the query also specifies data size filters.
