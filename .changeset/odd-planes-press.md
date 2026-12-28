---
'@solana/addresses': patch
'@solana/codecs-numbers': patch
'@solana/codecs-strings': patch
'@solana/transaction-messages': patch
---

Speed up transaction compilation, address sorting, ALT compression, and base-X/number codecs while preserving public APIs and wire output for standard Solana transaction serialization:

- `@solana/codecs-strings`: Replace per-call `RegExp` compilation and `BigInt` loops in `getBaseXEncoder`/`getBaseXDecoder` with lookup tables and 32-bit limb arithmetic (with reentrancy-safe module-level scratch buffers wiped after each call), cache escaped Unicode `RegExp`s in `assertValidBaseString`, and memoize default base58 encoder/decoder instances. Also matches regex metacharacters literally, handles non-BMP alphabets by code point, validates characters in `getSizeFromValue()`, and enforces integer in-bounds `write()` offsets.
- `@solana/addresses`: Use a fast ASCII `[1-9A-Za-z]` comparator with lazy `Intl.Collator` fallback in `getAddressComparator()`, and remove the redundant double base58 encode in `getAddressEncoder()`.
- `@solana/transaction-messages`: Scan lookup tables in a single pass against candidate accounts in `compressTransactionMessageUsingAddressLookupTables`, hoist cached message codecs to module scope, and move `@solana/codecs-strings` from `devDependencies` to `dependencies`.
- `@solana/codecs-numbers`: Read and write fixed-size numbers directly on the target `Uint8Array`/`DataView` with integer subarray bounds validation on `write()` and isolated local copies for same- and cross-realm `SharedArrayBuffer` views on `read()`.
