---
'@solana/transactions': patch
---

Throw `SOLANA_ERROR__KEYS__INVALID_SIGNATURE_BYTE_LENGTH` when encoding a legacy, v0 or v1 transaction whose signatures map contains a signature that is not 64 bytes. Previously the signature was silently truncated or zero-padded to 64 bytes.
