---
'@solana/transactions': patch
---

Reject transactions whose message header requires more signatures than there are static addresses, or whose signer addresses contain duplicates, when decoding with `getTransactionDecoder`. Previously, these malformed transactions were decoded with fewer signers than required or with one signature slot silently overwriting another.
