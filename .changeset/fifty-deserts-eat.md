---
'@solana/webcrypto-ed25519-polyfill': patch
---

Copy key data and signed data within the bounds of their views

The polyfill now copies every `BufferSource` it receives, as native WebCrypto does, reading only the bytes within the bounds of a view. Previously, a raw public key imported from a view into a larger buffer (such as `keyPairBytes.subarray(32)` or a pooled Node.js `Buffer`) was exported along with the rest of that buffer, and a `DataView` with a non-zero offset was read from the start of its buffer. `exportKey('raw', ...)` now returns a copy of the public key, so that neither the exported buffer nor the caller's original key data can modify a key after it has been imported.
