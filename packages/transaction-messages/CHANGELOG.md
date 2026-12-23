# @solana/transaction-messages

## 8.8.0

### Patch Changes

- [#2310](https://github.com/anza-xyz/kit/pull/2310) [`b827601`](https://github.com/anza-xyz/kit/commit/b827601e681b9dec316ec03c5b18eb5180bcfc4d) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Throw `SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED` instead of falling back to legacy behaviour when a function receives a transaction or transaction message with an unsupported version. Previously, the compute unit limit, heap size and loaded accounts data size helpers treated any version other than 1 as a legacy or v0 message and added Compute Budget instructions to it, `getTransactionSizeLimit` and `getTransactionMessageSizeLimit` returned the legacy size limit, and the transaction encoder used the legacy envelope. This can only happen with JavaScript callers or values cast to a transaction message type, since TypeScript already rejects unsupported versions.
- Updated dependencies [[`b827601`](https://github.com/anza-xyz/kit/commit/b827601e681b9dec316ec03c5b18eb5180bcfc4d), [`eebc608`](https://github.com/anza-xyz/kit/commit/eebc60887f8531c53d9e4016eeb99661e5939e61), [`68a7650`](https://github.com/anza-xyz/kit/commit/68a76502621c7a18106eef1395e23440fef681d2), [`f905808`](https://github.com/anza-xyz/kit/commit/f905808ae3f546c877caf2b45e64d915356cba04)]:
  - @solana/errors@8.8.0
  - @solana/codecs-core@8.8.0
  - @solana/rpc-types@8.8.0
  - @solana/addresses@8.8.0
  - @solana/codecs-data-structures@8.8.0
  - @solana/codecs-numbers@8.8.0
  - @solana/instructions@8.8.0
  - @solana/functional@8.8.0
  - @solana/nominal-types@8.8.0

## 8.7.0

### Patch Changes

- Updated dependencies [[`637dcb6`](https://github.com/anza-xyz/kit/commit/637dcb622b980d33bd19e496aa6e781ec0791b70), [`2bab931`](https://github.com/anza-xyz/kit/commit/2bab931b3de1cc2bf56f9b422d9c7f479cdbf123), [`05b2eb2`](https://github.com/anza-xyz/kit/commit/05b2eb2f10292a0ebec03a1227e7651b24196596), [`3591224`](https://github.com/anza-xyz/kit/commit/3591224073f145f9c4dc1ef72691f18b7724c3fd), [`7afb7b7`](https://github.com/anza-xyz/kit/commit/7afb7b7e41ee1eb4adb58f5c4874da64240a6bab), [`1196606`](https://github.com/anza-xyz/kit/commit/11966063ef0571cb025f24cc5ec06d4c4cc07585), [`4625b5a`](https://github.com/anza-xyz/kit/commit/4625b5a1a172a0b5f7a0d5424e866f545c208e42), [`1f03c3c`](https://github.com/anza-xyz/kit/commit/1f03c3cbaeae0ae1a6cc0f3fc915e290a7eff6c7), [`0c4e92c`](https://github.com/anza-xyz/kit/commit/0c4e92c5d1e0339521721809efe82fac2a40d330), [`b514a42`](https://github.com/anza-xyz/kit/commit/b514a420ca453e4a77fadf63882f9618420b6dbb), [`ba1d993`](https://github.com/anza-xyz/kit/commit/ba1d9937430aace66f341d3bb13253d2200bcd5b), [`1cd198a`](https://github.com/anza-xyz/kit/commit/1cd198a7d72cd27b95ad0bd74072e666569458b8), [`494caaf`](https://github.com/anza-xyz/kit/commit/494caafc122bf2bb1c363182551f7b9107f3e0f4), [`f255414`](https://github.com/anza-xyz/kit/commit/f2554140a89b54f9a193209382a1bb6c0168b75b), [`4489106`](https://github.com/anza-xyz/kit/commit/448910651df74ce07bbd47bff023c19c037a32e1)]:
  - @solana/errors@8.7.0
  - @solana/rpc-types@8.7.0
  - @solana/codecs-numbers@8.7.0
  - @solana/codecs-core@8.7.0
  - @solana/codecs-data-structures@8.7.0
  - @solana/addresses@8.7.0
  - @solana/instructions@8.7.0
  - @solana/functional@8.7.0
  - @solana/nominal-types@8.7.0

## 8.6.0

### Minor Changes

- [#2132](https://github.com/anza-xyz/kit/pull/2132) [`905b19a`](https://github.com/anza-xyz/kit/commit/905b19aaf26796ed8fc646e1a58fb17bd957ebf9) Thanks [@amilz](https://github.com/amilz)! - `decodeTransactionFromRpcResponse` now decodes the `transactionConfig` of a version 1 `json` RPC response into the compiled message's `configMask` and `configValues`, so it matches the `base64` and `base58` decodes. `getTransactionConfigMask` and `getTransactionConfigValues` are now exported from `@solana/transaction-messages`.

- [#2134](https://github.com/anza-xyz/kit/pull/2134) [`c1d1fc8`](https://github.com/anza-xyz/kit/commit/c1d1fc82b427fbc70a103f1e1d09251a4b15fcee) Thanks [@amilz](https://github.com/amilz)! - Export `decompileTransactionConfig` so a v1 compiled message's config can be read without decompiling the whole message.

### Patch Changes

- Updated dependencies [[`22ef182`](https://github.com/anza-xyz/kit/commit/22ef1823c6f2d6569504204835e45b619aa636d5), [`f7e4ad2`](https://github.com/anza-xyz/kit/commit/f7e4ad2ecab6f385f5da06b4c1c89aabc9887947)]:
  - @solana/codecs-core@8.6.0
  - @solana/errors@8.6.0
  - @solana/addresses@8.6.0
  - @solana/codecs-data-structures@8.6.0
  - @solana/codecs-numbers@8.6.0
  - @solana/instructions@8.6.0
  - @solana/rpc-types@8.6.0
  - @solana/functional@8.6.0
  - @solana/nominal-types@8.6.0

## 8.5.0

### Patch Changes

- [#2110](https://github.com/anza-xyz/kit/pull/2110) [`f47f025`](https://github.com/anza-xyz/kit/commit/f47f02596549058e2c23b077a2e981157dba4297) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Type-check `SolanaError` contexts in projects whose TypeScript `lib` does not include `ES2022.Error`. The `SolanaError` constructor referenced the global `ErrorOptions` type, which is unresolved without that lib, so with `skipLibCheck` enabled its context parameter silently became `any` and any context was accepted. Fixes the error contexts this was hiding: `compileTransactionMessage` and `decompileTransactionMessage` now report the `unsupportedVersion` in `SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED`, and the `SlotHistory` sysvar decoder now provides the expected context for `SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH` and `SOLANA_ERROR__CODECS__ENUM_DISCRIMINATOR_OUT_OF_RANGE`, so their messages no longer contain unfilled placeholders.
- Updated dependencies [[`0be380e`](https://github.com/anza-xyz/kit/commit/0be380e33ff5af9c072810124c79a052f7ad30ed), [`e59ed8b`](https://github.com/anza-xyz/kit/commit/e59ed8b9f4a397ee3b353978b2ff71f1e6cea7ea), [`cfe1d62`](https://github.com/anza-xyz/kit/commit/cfe1d62742842b0838408b8ee3c8d5f8748d6ba9), [`de1c63f`](https://github.com/anza-xyz/kit/commit/de1c63fb02528ed75428713c8f608a8133883afd), [`f47f025`](https://github.com/anza-xyz/kit/commit/f47f02596549058e2c23b077a2e981157dba4297)]:
  - @solana/errors@8.5.0
  - @solana/addresses@8.5.0
  - @solana/codecs-data-structures@8.5.0
  - @solana/rpc-types@8.5.0
  - @solana/codecs-core@8.5.0
  - @solana/codecs-numbers@8.5.0
  - @solana/instructions@8.5.0
  - @solana/functional@8.5.0
  - @solana/nominal-types@8.5.0

## 8.4.0

### Patch Changes

- Updated dependencies [[`0e76741`](https://github.com/anza-xyz/kit/commit/0e7674140a424560fef7422f085756a570ab93ac), [`5be269c`](https://github.com/anza-xyz/kit/commit/5be269c6ca9de0ab065665d1696bbb097b76c104), [`56b4960`](https://github.com/anza-xyz/kit/commit/56b496095ad6e7405332175eb235f428750c7c62)]:
  - @solana/codecs-data-structures@8.4.0
  - @solana/errors@8.4.0
  - @solana/codecs-numbers@8.4.0
  - @solana/addresses@8.4.0
  - @solana/codecs-core@8.4.0
  - @solana/instructions@8.4.0
  - @solana/rpc-types@8.4.0
  - @solana/functional@8.4.0
  - @solana/nominal-types@8.4.0

## 8.3.0

### Minor Changes

- [#2025](https://github.com/anza-xyz/kit/pull/2025) [`7a14614`](https://github.com/anza-xyz/kit/commit/7a1461472722620c8da8e6c6abc1dc748b4bf1f2) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add a new `HasAddress` type representing any object exposing a Solana address through an `address` property — e.g. a `TransactionSigner`, an `AccountMeta` or a framework's address wrapper class. The fee payer of a transaction message is now typed using `HasAddress` (a structurally identical change).

### Patch Changes

- Updated dependencies [[`a5267b3`](https://github.com/anza-xyz/kit/commit/a5267b3df1ddf7a04cb603f68365b097c0bc8b8a), [`7a14614`](https://github.com/anza-xyz/kit/commit/7a1461472722620c8da8e6c6abc1dc748b4bf1f2), [`3206678`](https://github.com/anza-xyz/kit/commit/32066780c4e08ce2808c310bf2adb1f2193b267b), [`7a14614`](https://github.com/anza-xyz/kit/commit/7a1461472722620c8da8e6c6abc1dc748b4bf1f2), [`cae725c`](https://github.com/anza-xyz/kit/commit/cae725c3c606e39f521e1f4511607cb2fb3a4888), [`7a14614`](https://github.com/anza-xyz/kit/commit/7a1461472722620c8da8e6c6abc1dc748b4bf1f2), [`cd2776e`](https://github.com/anza-xyz/kit/commit/cd2776e0d56494b48a111a38ca2ef20b4e1e8648)]:
    - @solana/codecs-core@8.3.0
    - @solana/errors@8.3.0
    - @solana/codecs-numbers@8.3.0
    - @solana/addresses@8.3.0
    - @solana/instructions@8.3.0
    - @solana/codecs-data-structures@8.3.0
    - @solana/rpc-types@8.3.0
    - @solana/functional@8.3.0
    - @solana/nominal-types@8.3.0

## 8.2.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@8.2.0
    - @solana/codecs-core@8.2.0
    - @solana/codecs-data-structures@8.2.0
    - @solana/codecs-numbers@8.2.0
    - @solana/errors@8.2.0
    - @solana/functional@8.2.0
    - @solana/instructions@8.2.0
    - @solana/nominal-types@8.2.0
    - @solana/rpc-types@8.2.0

## 8.1.0

### Minor Changes

- [#1972](https://github.com/anza-xyz/kit/pull/1972) [`7d56e29`](https://github.com/anza-xyz/kit/commit/7d56e29bcd5f38fb53300e03e039d4d329a9e04f) Thanks [@skyyycodes](https://github.com/skyyycodes)! - Validate compute unit limit and heap size when they are set on a transaction message

    `setTransactionMessageComputeUnitLimit`, `setTransactionMessageHeapSize` and `setTransactionMessageConfig` now reject values the runtime will not honor as written, throwing `SOLANA_ERROR__TRANSACTION__COMPUTE_UNIT_LIMIT_OUT_OF_RANGE` or `SOLANA_ERROR__TRANSACTION__INVALID_HEAP_SIZE` at the point the value is set. An invalid heap size fails the transaction on-chain; a compute unit limit above the maximum is instead clamped down by the runtime, so the transaction quietly runs with a budget other than the one requested. A compute unit limit must be an integer in the range [0, 1,400,000]; a heap size must be an integer multiple of 1 KiB between 32 KiB and 256 KiB inclusive.

    Decoding is unaffected: `decompileTransactionMessage` still returns messages carrying out-of-range values so that callers can inspect any transaction that reaches them.

### Patch Changes

- Updated dependencies [[`be30e32`](https://github.com/anza-xyz/kit/commit/be30e328304ed055817572fb67712d79454ca12e), [`7d56e29`](https://github.com/anza-xyz/kit/commit/7d56e29bcd5f38fb53300e03e039d4d329a9e04f), [`c51b9f6`](https://github.com/anza-xyz/kit/commit/c51b9f645f7d007568d38e79f5ab6ff2f5f77f7f)]:
    - @solana/codecs-core@8.1.0
    - @solana/errors@8.1.0
    - @solana/codecs-data-structures@8.1.0
    - @solana/addresses@8.1.0
    - @solana/codecs-numbers@8.1.0
    - @solana/instructions@8.1.0
    - @solana/rpc-types@8.1.0
    - @solana/functional@8.1.0
    - @solana/nominal-types@8.1.0

## 8.0.0

### Minor Changes

- [#1950](https://github.com/anza-xyz/kit/pull/1950) [`ca01807`](https://github.com/anza-xyz/kit/commit/ca018075c9d33764f9d7760af0147fb83786e9a8) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add support for version 1 transaction messages to `createTransactionMessage`. You can now pass `{ version: 1 }` to create an empty v1 transaction message.

    This means that code using version 1 transaction messages will now type check.

- [#1951](https://github.com/anza-xyz/kit/pull/1951) [`94adb60`](https://github.com/anza-xyz/kit/commit/94adb60d0c67dc06f67b27bd11d77ed66302c9cb) Thanks [@amilz](https://github.com/amilz)! - Fill in several gaps in transaction v1 (SIMD-0385) support.

    `@solana/transaction-messages` now exports its `v1-transaction-config` module, so `setTransactionMessageConfig`, the `V1TransactionConfig` type and the transaction config bit-mask helpers are importable. Previously the module was built and shipped but omitted from the package index, forcing consumers onto the four single-field setters and to derive the config type by hand.

    The `V1TransactionConfig.computeUnitLimit` docstring incorrectly described the legacy fallback of 200,000 compute units per instruction. On version 1 an unset `computeUnitLimit` resolves to zero and the transaction fails at execution, so the docstring now says so, as does the one for `loadedAccountsDataSizeLimit`.

    `@solana/rpc-types` transaction message types now carry the `transactionConfig` that the server returns for version 1 transactions, so reading a transaction's compute budget no longer requires a cast. Its three `u32` fields are typed and transformed as `number` rather than being upcast to `bigint`, leaving `priorityFee` as the only `Lamports` among them. `@solana/rpc-api` carries the same field on the message shape it uses for the `json` and `jsonParsed` encodings of `getTransaction` and `getTransactionsForAddress`. The same field is exposed on the `TransactionMessage` type in `@solana/rpc-graphql`.

### Patch Changes

- Updated dependencies [[`94adb60`](https://github.com/anza-xyz/kit/commit/94adb60d0c67dc06f67b27bd11d77ed66302c9cb), [`1b30374`](https://github.com/anza-xyz/kit/commit/1b303745dac8ba87e84dfb8d120ba8642ac66e4b), [`cb09af6`](https://github.com/anza-xyz/kit/commit/cb09af68d23207d3b75974d2f971dacb7f72c0cb)]:
    - @solana/rpc-types@8.0.0
    - @solana/codecs-core@8.0.0
    - @solana/errors@8.0.0
    - @solana/addresses@8.0.0
    - @solana/codecs-data-structures@8.0.0
    - @solana/codecs-numbers@8.0.0
    - @solana/instructions@8.0.0
    - @solana/functional@8.0.0
    - @solana/nominal-types@8.0.0

## 7.1.1

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@7.1.1
    - @solana/codecs-data-structures@7.1.1
    - @solana/rpc-types@7.1.1
    - @solana/instructions@7.1.1
    - @solana/codecs-core@7.1.1
    - @solana/codecs-numbers@7.1.1
    - @solana/errors@7.1.1
    - @solana/functional@7.1.1
    - @solana/nominal-types@7.1.1

## 7.1.0

### Patch Changes

- [#1874](https://github.com/anza-xyz/kit/pull/1874) [`327760c`](https://github.com/anza-xyz/kit/commit/327760c101bf4bebd8602581ad4894aa6ff9c731) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Update type of compressTransactionMessageUsingAddressLookupTables to reject v1 transactions

- Updated dependencies [[`7022c26`](https://github.com/anza-xyz/kit/commit/7022c262ba75bdd243c148c4f0759c2546159b6f), [`8c9eece`](https://github.com/anza-xyz/kit/commit/8c9eece4fc91bd070320b78449aae00e476a42f4), [`da10c5a`](https://github.com/anza-xyz/kit/commit/da10c5a0d94283ca27fbb3cde676d3ab1883541c), [`204ed6e`](https://github.com/anza-xyz/kit/commit/204ed6e19bbf87e39184bf1f2201c91d155e3e0c), [`14a3e5b`](https://github.com/anza-xyz/kit/commit/14a3e5b600e6a034749616fb25f762aed01a7a43)]:
    - @solana/errors@7.1.0
    - @solana/codecs-data-structures@7.1.0
    - @solana/addresses@7.1.0
    - @solana/codecs-core@7.1.0
    - @solana/codecs-numbers@7.1.0
    - @solana/instructions@7.1.0
    - @solana/rpc-types@7.1.0
    - @solana/functional@7.1.0
    - @solana/nominal-types@7.1.0

## 7.0.0

### Patch Changes

- Updated dependencies [[`3014977`](https://github.com/anza-xyz/kit/commit/30149771475d45b6cfff1c4aacd16c8f7256e256), [`ec4d3ef`](https://github.com/anza-xyz/kit/commit/ec4d3ef7192a437ecbdc7103aa1c95556dbd7f5f), [`772b82c`](https://github.com/anza-xyz/kit/commit/772b82c4f18c418100560a5010b17e6b40dd7ab3), [`e193711`](https://github.com/anza-xyz/kit/commit/e1937110a3eb300e184b10732f82ccfefe9c2a3f), [`069d56d`](https://github.com/anza-xyz/kit/commit/069d56d69226f755412b282c22818cbc90f2db4f), [`99667a1`](https://github.com/anza-xyz/kit/commit/99667a1ea9b0d3b3f227f4cccb2c4b5ba734eb83), [`2c47363`](https://github.com/anza-xyz/kit/commit/2c47363f8add9d16aa3a7e6181344e167d27997c)]:
    - @solana/errors@7.0.0
    - @solana/codecs-data-structures@7.0.0
    - @solana/rpc-types@7.0.0
    - @solana/addresses@7.0.0
    - @solana/codecs-core@7.0.0
    - @solana/codecs-numbers@7.0.0
    - @solana/instructions@7.0.0
    - @solana/functional@7.0.0
    - @solana/nominal-types@7.0.0

## 6.10.0

### Patch Changes

- Updated dependencies [[`c318d7f`](https://github.com/anza-xyz/kit/commit/c318d7f2e16fec92859503af41102792be01cece), [`460557b`](https://github.com/anza-xyz/kit/commit/460557b9f706f22aa384cb175deeb45c30081166), [`93191af`](https://github.com/anza-xyz/kit/commit/93191af2fd088cd1c56cbed65b2ba1acd2a49ff6), [`40e0848`](https://github.com/anza-xyz/kit/commit/40e084878ca49f37f38065c8b2f64f1b62454f36), [`47a785b`](https://github.com/anza-xyz/kit/commit/47a785bdb47f89443cccb69151650974d0f57f65), [`6b499ee`](https://github.com/anza-xyz/kit/commit/6b499ee38a3f695951a8505f23964839fd308b3d), [`74b8d3d`](https://github.com/anza-xyz/kit/commit/74b8d3d5166b4857ab722eae0ec5e2843e480a4b)]:
    - @solana/errors@6.10.0
    - @solana/rpc-types@6.10.0
    - @solana/addresses@6.10.0
    - @solana/codecs-core@6.10.0
    - @solana/codecs-data-structures@6.10.0
    - @solana/codecs-numbers@6.10.0
    - @solana/instructions@6.10.0
    - @solana/functional@6.10.0
    - @solana/nominal-types@6.10.0

## 6.9.0

### Minor Changes

- [#1562](https://github.com/anza-xyz/kit/pull/1562) [`096c48e`](https://github.com/anza-xyz/kit/commit/096c48e6771ad7ea833cb4ca51206b7cc827a3d7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Bump the TypeScript peer dependency floor from `>=5.0.0` to `>=5.4.0`.

### Patch Changes

- Updated dependencies [[`92126f4`](https://github.com/anza-xyz/kit/commit/92126f438afff8b7521f827cf0e92b1d2cd69c55), [`a5ef97b`](https://github.com/anza-xyz/kit/commit/a5ef97b17fe747de1e2bee0189ed44e20c0f6c40), [`e82e03e`](https://github.com/anza-xyz/kit/commit/e82e03eb0e982db74f96d11b9aa8fefb4f0038c3), [`096c48e`](https://github.com/anza-xyz/kit/commit/096c48e6771ad7ea833cb4ca51206b7cc827a3d7), [`0e8fd3f`](https://github.com/anza-xyz/kit/commit/0e8fd3f62b2cdb8e5082700096ce011883a60578)]:
    - @solana/errors@6.9.0
    - @solana/addresses@6.9.0
    - @solana/codecs-core@6.9.0
    - @solana/codecs-data-structures@6.9.0
    - @solana/codecs-numbers@6.9.0
    - @solana/functional@6.9.0
    - @solana/instructions@6.9.0
    - @solana/nominal-types@6.9.0
    - @solana/rpc-types@6.9.0

## 6.8.0

### Patch Changes

- [#1532](https://github.com/anza-xyz/kit/pull/1532) [`667a0f0`](https://github.com/anza-xyz/kit/commit/667a0f059f5432244ab2cf8a23a22f53c7a36b4b) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Update the TypeScript peer dependency from `^5.0.0` to `>=5.0.0` to allow TypeScript 6 and above.

- Updated dependencies [[`667a0f0`](https://github.com/anza-xyz/kit/commit/667a0f059f5432244ab2cf8a23a22f53c7a36b4b), [`43bc570`](https://github.com/anza-xyz/kit/commit/43bc570a5b51a9fda75abc1f0f818728ca3cd439), [`ffb7665`](https://github.com/anza-xyz/kit/commit/ffb76652f6b887eb5020c3584f1d827a1098dccc)]:
    - @solana/addresses@6.8.0
    - @solana/codecs-core@6.8.0
    - @solana/codecs-data-structures@6.8.0
    - @solana/codecs-numbers@6.8.0
    - @solana/errors@6.8.0
    - @solana/functional@6.8.0
    - @solana/instructions@6.8.0
    - @solana/nominal-types@6.8.0
    - @solana/rpc-types@6.8.0

## 6.7.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@6.7.0
    - @solana/codecs-core@6.7.0
    - @solana/codecs-data-structures@6.7.0
    - @solana/codecs-numbers@6.7.0
    - @solana/errors@6.7.0
    - @solana/functional@6.7.0
    - @solana/instructions@6.7.0
    - @solana/nominal-types@6.7.0
    - @solana/rpc-types@6.7.0

## 6.6.0

### Minor Changes

- [#1496](https://github.com/anza-xyz/kit/pull/1496) [`7f02d23`](https://github.com/anza-xyz/kit/commit/7f02d23948cc09e3f0bc70931d845569f1cb38ad) Thanks [@mcintyre94](https://github.com/mcintyre94)! - `compileTransactionMessage` now enforces four Solana protocol limits at compile time, throwing a typed `SolanaError` instead of silently producing a transaction that would be rejected by the network:
    - More than 64 unique account addresses → `SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNT_ADDRESSES`
    - More than 12 unique signer addresses → `SOLANA_ERROR__TRANSACTION__TOO_MANY_SIGNER_ADDRESSES`
    - More than 64 instructions → `SOLANA_ERROR__TRANSACTION__TOO_MANY_INSTRUCTIONS`
    - More than 255 accounts in a single instruction → `SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNTS_IN_INSTRUCTION`

    All four error codes (and their context types / human-readable messages) are exported from `@solana/errors`.

### Patch Changes

- Updated dependencies [[`7f02d23`](https://github.com/anza-xyz/kit/commit/7f02d23948cc09e3f0bc70931d845569f1cb38ad)]:
    - @solana/errors@6.6.0
    - @solana/addresses@6.6.0
    - @solana/codecs-core@6.6.0
    - @solana/codecs-data-structures@6.6.0
    - @solana/codecs-numbers@6.6.0
    - @solana/instructions@6.6.0
    - @solana/rpc-types@6.6.0
    - @solana/functional@6.6.0
    - @solana/nominal-types@6.6.0

## 6.5.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@6.5.0
    - @solana/codecs-core@6.5.0
    - @solana/codecs-data-structures@6.5.0
    - @solana/codecs-numbers@6.5.0
    - @solana/errors@6.5.0
    - @solana/functional@6.5.0
    - @solana/instructions@6.5.0
    - @solana/nominal-types@6.5.0
    - @solana/rpc-types@6.5.0

## 6.4.0

### Minor Changes

- [#1472](https://github.com/anza-xyz/kit/pull/1472) [`084e92e`](https://github.com/anza-xyz/kit/commit/084e92e668d41041c6424d616441557560873888) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add legacy and v0 transaction support to compute budget setters and getters. Priority fees are now handled by version-gated helpers: `(get|set)TransactionMessagePriorityFeeLamports` for v1 (total lamports) and `(get|set)TransactionMessageComputeUnitPrice` for legacy/v0 (micro-lamports per compute unit).

### Patch Changes

- Updated dependencies [[`27c3975`](https://github.com/anza-xyz/kit/commit/27c39755f5185e09a194c0b22eac4286f14c552c)]:
    - @solana/codecs-core@6.4.0
    - @solana/addresses@6.4.0
    - @solana/codecs-data-structures@6.4.0
    - @solana/codecs-numbers@6.4.0
    - @solana/instructions@6.4.0
    - @solana/rpc-types@6.4.0
    - @solana/errors@6.4.0
    - @solana/functional@6.4.0
    - @solana/nominal-types@6.4.0

## 6.3.1

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@6.3.1
    - @solana/codecs-core@6.3.1
    - @solana/codecs-data-structures@6.3.1
    - @solana/codecs-numbers@6.3.1
    - @solana/errors@6.3.1
    - @solana/functional@6.3.1
    - @solana/instructions@6.3.1
    - @solana/nominal-types@6.3.1
    - @solana/rpc-types@6.3.1

## 6.3.0

### Patch Changes

- Updated dependencies [[`f47d5cf`](https://github.com/anza-xyz/kit/commit/f47d5cf30512bbae3233f0ddccae45462af7f309)]:
    - @solana/errors@6.3.0
    - @solana/addresses@6.3.0
    - @solana/codecs-core@6.3.0
    - @solana/codecs-data-structures@6.3.0
    - @solana/codecs-numbers@6.3.0
    - @solana/instructions@6.3.0
    - @solana/rpc-types@6.3.0
    - @solana/functional@6.3.0
    - @solana/nominal-types@6.3.0

## 6.2.0

### Patch Changes

- Updated dependencies [[`0d0be3e`](https://github.com/anza-xyz/kit/commit/0d0be3e18bfbb053b92c4b2d338c5bb0ed414bcc), [`7568a12`](https://github.com/anza-xyz/kit/commit/7568a127e1d1197d2362be464117bc41c82b01ad), [`e33a65f`](https://github.com/anza-xyz/kit/commit/e33a65fd18d52bd2d7a0018ff9a152ff6f43a3b3), [`5390602`](https://github.com/anza-xyz/kit/commit/53906024cffc3facb7259ab65ab974b6b1038f56), [`3f4c5f0`](https://github.com/anza-xyz/kit/commit/3f4c5f003e343c21a785e8f339f84c8d6bd3a3b1), [`49c1195`](https://github.com/anza-xyz/kit/commit/49c1195637a8d550b864918e96d9f9681f658bfe)]:
    - @solana/errors@6.2.0
    - @solana/codecs-data-structures@6.2.0
    - @solana/addresses@6.2.0
    - @solana/codecs-core@6.2.0
    - @solana/codecs-numbers@6.2.0
    - @solana/instructions@6.2.0
    - @solana/rpc-types@6.2.0
    - @solana/functional@6.2.0
    - @solana/nominal-types@6.2.0

## 6.1.0

### Patch Changes

- Updated dependencies [[`70b1ed8`](https://github.com/anza-xyz/kit/commit/70b1ed83be4c5445f81c600a8ca70127dbdf3463), [`3f711e1`](https://github.com/anza-xyz/kit/commit/3f711e16bc38657d5d1ff71cf98e73897ff19ea5), [`215027c`](https://github.com/anza-xyz/kit/commit/215027c49845bd5cbd86d3da396f0c3895283d75), [`7ce7545`](https://github.com/anza-xyz/kit/commit/7ce75455659ace9776042def6774678a81c43a4a)]:
    - @solana/codecs-data-structures@6.1.0
    - @solana/errors@6.1.0
    - @solana/addresses@6.1.0
    - @solana/codecs-core@6.1.0
    - @solana/codecs-numbers@6.1.0
    - @solana/instructions@6.1.0
    - @solana/rpc-types@6.1.0
    - @solana/functional@6.1.0
    - @solana/nominal-types@6.1.0

## 6.0.1

### Patch Changes

- [#1321](https://github.com/anza-xyz/kit/pull/1321) [`2d3296f`](https://github.com/anza-xyz/kit/commit/2d3296f1ea03184455197d0284be73ada999b492) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Fix a bug in the type of `TransactionMessageWithSigners`

- [#1318](https://github.com/anza-xyz/kit/pull/1318) [`a8a57ce`](https://github.com/anza-xyz/kit/commit/a8a57cebc47caa24f6d105c346427baa244fa462) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Fix bugs in types of `setTransactionMessageLifetimeUsingBlockhash` and `setTransactionMessageLifetimeUsingDurableNonce`

- Updated dependencies []:
    - @solana/addresses@6.0.1
    - @solana/codecs-core@6.0.1
    - @solana/codecs-data-structures@6.0.1
    - @solana/codecs-numbers@6.0.1
    - @solana/errors@6.0.1
    - @solana/functional@6.0.1
    - @solana/instructions@6.0.1
    - @solana/nominal-types@6.0.1
    - @solana/rpc-types@6.0.1

## 6.0.0

### Major Changes

- [#1289](https://github.com/anza-xyz/kit/pull/1289) [`b82df4c`](https://github.com/anza-xyz/kit/commit/b82df4c98a9f157c030f62735f4427ba095bee6a) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Remove the export of BaseTransactionMessage, which was previously deprecated. Use TransactionMessage instead.

### Patch Changes

- [#1287](https://github.com/anza-xyz/kit/pull/1287) [`f80b6de`](https://github.com/anza-xyz/kit/commit/f80b6de0649ed2df3aa64fdd01215322bb8cc926) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Refactor compressTransactionMessageUsingAddressLookupTables to not use BaseTransactionMessage

- [#1288](https://github.com/anza-xyz/kit/pull/1288) [`986a09c`](https://github.com/anza-xyz/kit/commit/986a09c56c38c2a91752972ec258fe790f8620db) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Refactor transaction-messages package to stop using BaseTransactionMessage

- Updated dependencies []:
    - @solana/addresses@6.0.0
    - @solana/codecs-core@6.0.0
    - @solana/codecs-data-structures@6.0.0
    - @solana/codecs-numbers@6.0.0
    - @solana/errors@6.0.0
    - @solana/functional@6.0.0
    - @solana/instructions@6.0.0
    - @solana/nominal-types@6.0.0
    - @solana/rpc-types@6.0.0

## 5.5.1

### Patch Changes

- Updated dependencies [[`d957526`](https://github.com/anza-xyz/kit/commit/d9575263c3e563c6951cd35bbc6e65e70a0e6a10)]:
    - @solana/errors@5.5.1
    - @solana/addresses@5.5.1
    - @solana/codecs-core@5.5.1
    - @solana/codecs-data-structures@5.5.1
    - @solana/codecs-numbers@5.5.1
    - @solana/instructions@5.5.1
    - @solana/rpc-types@5.5.1
    - @solana/functional@5.5.1
    - @solana/nominal-types@5.5.1

## 5.5.0

### Patch Changes

- Updated dependencies [[`b4f5897`](https://github.com/anza-xyz/kit/commit/b4f5897cab50a92f50b6b390ae76d743173c26dd), [`08c9062`](https://github.com/anza-xyz/kit/commit/08c906299409e82a5941e1044fc6d47d633df784), [`ba3f186`](https://github.com/anza-xyz/kit/commit/ba3f1861a9cb53b4c0e7c6d1b92791d8983e001b), [`1cc0a31`](https://github.com/anza-xyz/kit/commit/1cc0a3163cf884a715aef5ba336adfd980dabfa6), [`6af7c15`](https://github.com/anza-xyz/kit/commit/6af7c156a9cd196d0d5ecb374fe696ec659756bf)]:
    - @solana/errors@5.5.0
    - @solana/addresses@5.5.0
    - @solana/codecs-core@5.5.0
    - @solana/codecs-data-structures@5.5.0
    - @solana/codecs-numbers@5.5.0
    - @solana/instructions@5.5.0
    - @solana/rpc-types@5.5.0
    - @solana/functional@5.5.0
    - @solana/nominal-types@5.5.0

## 5.4.0

### Patch Changes

- [#1187](https://github.com/anza-xyz/kit/pull/1187) [`f5f89eb`](https://github.com/anza-xyz/kit/commit/f5f89eb8e769d5b6056b2f686d51a7ef4a0d1d09) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Make Typescript peer dependency optional + reduce required version to ^5

- Updated dependencies [[`f5f89eb`](https://github.com/anza-xyz/kit/commit/f5f89eb8e769d5b6056b2f686d51a7ef4a0d1d09), [`189de37`](https://github.com/anza-xyz/kit/commit/189de37f76bcb273986d750fd6ed6541f711103b)]:
    - @solana/codecs-data-structures@5.4.0
    - @solana/codecs-numbers@5.4.0
    - @solana/nominal-types@5.4.0
    - @solana/instructions@5.4.0
    - @solana/codecs-core@5.4.0
    - @solana/functional@5.4.0
    - @solana/addresses@5.4.0
    - @solana/rpc-types@5.4.0
    - @solana/errors@5.4.0

## 5.3.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@5.3.0
    - @solana/codecs-core@5.3.0
    - @solana/codecs-data-structures@5.3.0
    - @solana/codecs-numbers@5.3.0
    - @solana/errors@5.3.0
    - @solana/functional@5.3.0
    - @solana/instructions@5.3.0
    - @solana/nominal-types@5.3.0
    - @solana/rpc-types@5.3.0

## 5.2.0

### Minor Changes

- [#1139](https://github.com/anza-xyz/kit/pull/1139) [`6dbaf66`](https://github.com/anza-xyz/kit/commit/6dbaf66015198bd912ec0800c1db1fd63b68e7a2) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Return more precise types from transaction message functions

    Deprecate `BaseTransactionMessage` in favour of `TransactionMessage`

### Patch Changes

- Updated dependencies [[`b80b092`](https://github.com/anza-xyz/kit/commit/b80b09239762262116cb70b43271ad98a2f716b5), [`c391a44`](https://github.com/anza-xyz/kit/commit/c391a44eebd26707165991f8837f4d40fa988288), [`109c78e`](https://github.com/anza-xyz/kit/commit/109c78e8972857323558ca913706a95cdb70c549)]:
    - @solana/errors@5.2.0
    - @solana/codecs-core@5.2.0
    - @solana/codecs-numbers@5.2.0
    - @solana/addresses@5.2.0
    - @solana/codecs-data-structures@5.2.0
    - @solana/instructions@5.2.0
    - @solana/rpc-types@5.2.0
    - @solana/functional@5.2.0
    - @solana/nominal-types@5.2.0

## 5.1.0

### Patch Changes

- [#1026](https://github.com/anza-xyz/kit/pull/1026) [`81a0eec`](https://github.com/anza-xyz/kit/commit/81a0eec57d196d4ce6b86897640dcab85c5deafd) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Export BlockhashLifetimeConstraint and NonceLifetimeConstraint

- Updated dependencies [[`becf5f6`](https://github.com/anza-xyz/kit/commit/becf5f63f1b97d43109b2488c7cd0806ce6329f4), [`32214f5`](https://github.com/anza-xyz/kit/commit/32214f57cfb79fb2566e773acec71635bac641df), [`32b13a8`](https://github.com/anza-xyz/kit/commit/32b13a8973fe0645af1f87f0068c289730b4062c)]:
    - @solana/errors@5.1.0
    - @solana/addresses@5.1.0
    - @solana/codecs-core@5.1.0
    - @solana/codecs-data-structures@5.1.0
    - @solana/codecs-numbers@5.1.0
    - @solana/instructions@5.1.0
    - @solana/rpc-types@5.1.0
    - @solana/functional@5.1.0
    - @solana/nominal-types@5.1.0

## 5.0.0

### Patch Changes

- Updated dependencies [[`0fed638`](https://github.com/anza-xyz/kit/commit/0fed6389886639a48b44a09e129ac1b264c44389)]:
    - @solana/rpc-types@5.0.0
    - @solana/errors@5.0.0
    - @solana/addresses@5.0.0
    - @solana/codecs-core@5.0.0
    - @solana/codecs-data-structures@5.0.0
    - @solana/codecs-numbers@5.0.0
    - @solana/instructions@5.0.0
    - @solana/functional@5.0.0
    - @solana/nominal-types@5.0.0

## 4.0.0

### Patch Changes

- [#871](https://github.com/anza-xyz/kit/pull/871) [`cb11699`](https://github.com/anza-xyz/kit/commit/cb11699d77536e5901c62d32e43c671b044e4aa1) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Do not allow decoding transactions with an unsupported version

- [#951](https://github.com/anza-xyz/kit/pull/951) [`54d8445`](https://github.com/anza-xyz/kit/commit/54d8445bbef207b6d84da0ea91a1c091251ee013) Thanks [@tanmay5114](https://github.com/tanmay5114)! - `compressTransactionMessageUsingAddressLookupTables()` will no longer convert an account to a lookup table account, if the address of that account is used as a program address anywhere in the transaction.

- Updated dependencies [[`5408f52`](https://github.com/anza-xyz/kit/commit/5408f524ae22293cb7b497310440019be5a98c55), [`cb11699`](https://github.com/anza-xyz/kit/commit/cb11699d77536e5901c62d32e43c671b044e4aa1), [`9fa8465`](https://github.com/anza-xyz/kit/commit/9fa8465bf0f264f5a9181c805a0d85cb1ecc2768), [`ce7f91c`](https://github.com/anza-xyz/kit/commit/ce7f91c522118bd929f69f581d2d48e90d18c99a), [`22f18d0`](https://github.com/anza-xyz/kit/commit/22f18d0ce8950b26eaa897b146bfe8c1a025b3bb), [`c87cada`](https://github.com/anza-xyz/kit/commit/c87cada3ddf0a8c5fa27ed7122b901b17392c2df)]:
    - @solana/errors@4.0.0
    - @solana/rpc-types@4.0.0
    - @solana/codecs-core@4.0.0
    - @solana/addresses@4.0.0
    - @solana/codecs-data-structures@4.0.0
    - @solana/codecs-numbers@4.0.0
    - @solana/instructions@4.0.0
    - @solana/functional@4.0.0
    - @solana/nominal-types@4.0.0

## 3.0.0

### Major Changes

- [#691](https://github.com/anza-xyz/kit/pull/691) [`771f8ae`](https://github.com/anza-xyz/kit/commit/771f8aef1f8c096450c6e4ac05b8611150201485) Thanks [@lorisleiva](https://github.com/lorisleiva)! - BREAKING CHANGE: Removes the following deprecated types and functions: `CompilableTransactionMessage`, `ITransactionMessageWithFeePayer`, `assertIsDurableNonceTransactionMessage` and `isDurableNonceTransaction`. Removes the deprecated `readableIndices` and `writableIndices` properties from the `AddressTableLookup` type — use `readonlyIndexes` and `writableIndexes` respectively instead.

- [#594](https://github.com/anza-xyz/kit/pull/594) [`733605d`](https://github.com/anza-xyz/kit/commit/733605df84ce5f5ffea1e83eea8df74e08789642) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Extract lifetime token from `CompiledTransactionMessage`. `CompiledTransactionMessage & CompiledTransactionMessageWithLifetime` may now be used to refer to a compiled transaction message with a lifetime token. This enables `CompiledTransactionMessages` to be encoded without the need to specify a mock lifetime token.

### Minor Changes

- [#581](https://github.com/anza-xyz/kit/pull/581) [`55d6b04`](https://github.com/anza-xyz/kit/commit/55d6b040764f5e32de9c94d1844529855233d845) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Allow transaction messages with no lifetime constraints to be compiled. Renames `TransactionFromCompilableTransactionMessage` and `SetTransactionLifetimeFromCompilableTransactionMessage` type helpers to `TransactionFromTransactionMessage` and `SetTransactionLifetimeFromTransactionMessage` respectively, to reflect that they can now be used with transaction messages that do not have a lifetime constraint.

### Patch Changes

- [#584](https://github.com/anza-xyz/kit/pull/584) [`760fb83`](https://github.com/anza-xyz/kit/commit/760fb8319f6b53fa1baf05f9aa1246cb6c2caceb) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Deprecate `CompilableTransactionMessage` in favour of `TransactionMessage & TransactionMessageWithFeePayer`

- Updated dependencies [[`771f8ae`](https://github.com/anza-xyz/kit/commit/771f8aef1f8c096450c6e4ac05b8611150201485), [`6a183bf`](https://github.com/anza-xyz/kit/commit/6a183bf9e9d672e2d42f3aecc589a9e54d01cb1a), [`23d2fa1`](https://github.com/anza-xyz/kit/commit/23d2fa14cbd5197473eca94a1ac6c5abf221b052), [`771f8ae`](https://github.com/anza-xyz/kit/commit/771f8aef1f8c096450c6e4ac05b8611150201485), [`9feba85`](https://github.com/anza-xyz/kit/commit/9feba8557b64dd3199cd88af2c17b7ccd5d18fec), [`9205484`](https://github.com/anza-xyz/kit/commit/9205484d33af9426fc9de9594bab204b8f954faf), [`01f159a`](https://github.com/anza-xyz/kit/commit/01f159a436d7a29479aa1a1877c9b4c77da1170f), [`98eabac`](https://github.com/anza-xyz/kit/commit/98eabac905759fc6809eaabb412a5846e3a773f0)]:
    - @solana/instructions@3.0.0
    - @solana/errors@3.0.0
    - @solana/codecs-data-structures@3.0.0
    - @solana/codecs-core@3.0.0
    - @solana/addresses@3.0.0
    - @solana/codecs-numbers@3.0.0
    - @solana/rpc-types@3.0.0
    - @solana/functional@3.0.0
    - @solana/nominal-types@3.0.0

## 2.3.0

### Minor Changes

- [#468](https://github.com/anza-xyz/kit/pull/468) [`6ccbf01`](https://github.com/anza-xyz/kit/commit/6ccbf012703fce1cb40388b0f4e1ffaeffea838a) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add, remove and forward the `TransactionMessageWithinSizeLimit` and `TransactionWithinSizeLimit` types in all helpers that may affect the size of a transaction or transaction message.

- [#427](https://github.com/anza-xyz/kit/pull/427) [`eb61d94`](https://github.com/anza-xyz/kit/commit/eb61d94786e212fc23778d445a94b86d2b1b024f) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Rename `isDurableNonceTransaction` to `isTransactionMessageWithDurableNonceLifetime` and `assertIsDurableNonceTransactionMessage` to `assertIsTransactionMessageWithDurableNonceLifetime` for consistency with the blockhash lifetime. The old names are kept as aliases but marked as deprecated.

- [#426](https://github.com/anza-xyz/kit/pull/426) [`b7dfe03`](https://github.com/anza-xyz/kit/commit/b7dfe033a8e929d7a598d8bfea546e9ef4207639) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Deprecate the `I` prefix of four transaction message types to stay consistent with the rest of them. Namely, the following types are renamed and their old names are marked as deprecated:
    - `ITransactionMessageWithFeePayer` -> `TransactionMessageWithFeePayer`
    - `ITransactionMessageWithFeePayerSigner` -> `TransactionMessageWithFeePayerSigner`
    - `ITransactionMessageWithSigners` -> `TransactionMessageWithSigners`
    - `ITransactionMessageWithSingleSendingSigner` -> `TransactionMessageWithSingleSendingSigner`

- [#488](https://github.com/anza-xyz/kit/pull/488) [`810d6ab`](https://github.com/anza-xyz/kit/commit/810d6abafe1b7ea46ed63c491db1f5d6c16397ab) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Remove the `I` prefix on the following types: `IInstruction`, `IInstructionWithAccounts`, `IInstructionWithData`, `IInstructionWithSigners`, `IAccountMeta`, `IAccountLookupMeta` and `IAccountSignerMeta`. The old names are kept as aliases but marked as deprecated.

### Patch Changes

- [#432](https://github.com/anza-xyz/kit/pull/432) [`53e1336`](https://github.com/anza-xyz/kit/commit/53e1336149878c84048e0fde5c7e7ace6cc1e97f) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Keep type safety when appending or prepending instructions to transaction messages

- [#430](https://github.com/anza-xyz/kit/pull/430) [`e6c0568`](https://github.com/anza-xyz/kit/commit/e6c0568ef34fdc04075af27eb102851123a02be0) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Introduce a new `TransactionMessageWithLifetime` type and special Exclude type helpers to remove information from transaction messages

- Updated dependencies [[`363e3cc`](https://github.com/anza-xyz/kit/commit/363e3cc45db77a731bab1435b925fe0ad0af01df), [`eeac21d`](https://github.com/anza-xyz/kit/commit/eeac21d5fe4d8fb3ed3addee87872679ee37b4c4), [`93609aa`](https://github.com/anza-xyz/kit/commit/93609aa31dbd83086d0debd41aa2f8e9a0809761), [`b7dfe03`](https://github.com/anza-xyz/kit/commit/b7dfe033a8e929d7a598d8bfea546e9ef4207639), [`810d6ab`](https://github.com/anza-xyz/kit/commit/810d6abafe1b7ea46ed63c491db1f5d6c16397ab)]:
    - @solana/errors@2.3.0
    - @solana/instructions@2.3.0
    - @solana/addresses@2.3.0
    - @solana/codecs-core@2.3.0
    - @solana/codecs-data-structures@2.3.0
    - @solana/codecs-numbers@2.3.0
    - @solana/rpc-types@2.3.0
    - @solana/functional@2.3.0
    - @solana/nominal-types@2.3.0

## 2.2.1

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@2.2.1
    - @solana/codecs-core@2.2.1
    - @solana/codecs-data-structures@2.2.1
    - @solana/codecs-numbers@2.2.1
    - @solana/errors@2.2.1
    - @solana/functional@2.2.1
    - @solana/instructions@2.2.1
    - @solana/nominal-types@2.2.1
    - @solana/rpc-types@2.2.1

## 2.2.0

### Patch Changes

- Updated dependencies [[`85925d6`](https://github.com/anza-xyz/kit/commit/85925d64308e91b59fb748c75e4b414012eb4893), [`85925d6`](https://github.com/anza-xyz/kit/commit/85925d64308e91b59fb748c75e4b414012eb4893)]:
    - @solana/nominal-types@2.2.0
    - @solana/addresses@2.2.0
    - @solana/rpc-types@2.2.0
    - @solana/instructions@2.2.0
    - @solana/codecs-core@2.2.0
    - @solana/codecs-data-structures@2.2.0
    - @solana/codecs-numbers@2.2.0
    - @solana/errors@2.2.0
    - @solana/functional@2.2.0

## 2.1.1

### Patch Changes

- [#473](https://github.com/anza-xyz/kit/pull/473) [`36a9dee`](https://github.com/anza-xyz/kit/commit/36a9dee4e6cbd72020dc74777fe394130b9a5f46) Thanks [@steveluscher](https://github.com/steveluscher)! - The identity of all branded types has changed in such a way that the types from v2.1.1 will be compatible with any other version going forward, which is not the case for versions v2.1.0 and before.

    If you end up with a mix of versions in your project prior to v2.1.1 (eg. `@solana/addresses@2.0.0` and `@solana/addresses@2.1.0`) you may discover that branded types like `Address` raise a type error, even though they are runtime compatible. Your options are:
    1. Always make sure that you have exactly one instance of each `@solana/*` dependency in your project at any given time
    2. Upgrade all of your `@solana/*` dependencies to v2.1.1 at minimum, even if their minor or patch versions differ.
    3. Suppress the type errors using a comment like the following:
        ```ts
        const myAddress = address('1234..5678'); // from @solana/addresses@2.0.0
        const myAccount = await fetchEncodedAccount(
            // imports @solana/addresses@2.1.0
            rpc,
            // @ts-expect-error Address types mismatch between installed versions of @solana/addresses
            myAddress,
        );
        ```

- [#433](https://github.com/anza-xyz/kit/pull/433) [`41b679c`](https://github.com/anza-xyz/kit/commit/41b679c2646029c9c7f005de55fba687e3c89e8a) Thanks [@steveluscher](https://github.com/steveluscher)! - Deprecated the `writableIndices`/`readableIndices` spellings in transaction messages in favour of `readonlyIndexes`/`writableIndexes`. This will make this shape compatible with the output of the `getTransaction` API that uses those spellings for address lookup table data.

- [#193](https://github.com/anza-xyz/kit/pull/193) [`776e18d`](https://github.com/anza-xyz/kit/commit/776e18d75c759a839608069c61da3f70b775540b) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Strip the TransactionMessageWithDurableNonceLifetime type when prepending instructions to a TransactionMessage

- [#236](https://github.com/anza-xyz/kit/pull/236) [`ca1d4ec`](https://github.com/anza-xyz/kit/commit/ca1d4ec7ddd641ca813f79f8ca06d225f29419e2) Thanks [@steveluscher](https://github.com/steveluscher)! - The minimum TypeScript version is now 5.3.3

- Updated dependencies [[`36a9dee`](https://github.com/anza-xyz/kit/commit/36a9dee4e6cbd72020dc74777fe394130b9a5f46), [`41b679c`](https://github.com/anza-xyz/kit/commit/41b679c2646029c9c7f005de55fba687e3c89e8a), [`ca1d4ec`](https://github.com/anza-xyz/kit/commit/ca1d4ec7ddd641ca813f79f8ca06d225f29419e2)]:
    - @solana/codecs-data-structures@2.1.1
    - @solana/codecs-numbers@2.1.1
    - @solana/nominal-types@2.1.1
    - @solana/instructions@2.1.1
    - @solana/codecs-core@2.1.1
    - @solana/functional@2.1.1
    - @solana/addresses@2.1.1
    - @solana/rpc-types@2.1.1
    - @solana/errors@2.1.1

## 2.1.0

### Patch Changes

- [`704d8a2`](https://github.com/anza-xyz/kit/commit/704d8a220592a5a472bd7726013814b50c991f5b) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Change `data` field of transaction message instructions to use `ReadonlyUint8Array`

- Updated dependencies [[`1adf435`](https://github.com/anza-xyz/kit/commit/1adf435cfc724303f64e509a6fda144ec8f5019d), [`0c577eb`](https://github.com/anza-xyz/kit/commit/0c577eb03fa5db8b817f209d52a19a36976c7c12), [`cfe6910`](https://github.com/anza-xyz/kit/commit/cfe691010a493d06983a8a2728cda9751135906d), [`c7b7dd9`](https://github.com/anza-xyz/kit/commit/c7b7dd99aca878d2450760c214dbea593ddbadc0), [`9b179dc`](https://github.com/anza-xyz/kit/commit/9b179dc6b7c7e6e4d51481a396567f17665abbc3), [`400f4d5`](https://github.com/anza-xyz/kit/commit/400f4d5673286a197561033bba63bac9a433cc6a), [`5af7f20`](https://github.com/anza-xyz/kit/commit/5af7f2013135a79893a0f190a905c6dd077ac38c), [`704d8a2`](https://github.com/anza-xyz/kit/commit/704d8a220592a5a472bd7726013814b50c991f5b)]:
    - @solana/addresses@2.1.0
    - @solana/codecs-core@2.1.0
    - @solana/codecs-data-structures@2.1.0
    - @solana/codecs-numbers@2.1.0
    - @solana/errors@2.1.0
    - @solana/rpc-types@2.1.0
    - @solana/instructions@2.1.0
    - @solana/functional@2.1.0

## 2.0.0

### Patch Changes

- [#2969](https://github.com/solana-labs/solana-web3.js/pull/2969) [`419c12e`](https://github.com/solana-labs/solana-web3.js/commit/419c12e617435570d0cded6ca6d35370d0060da7) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add a function to replace accounts in a transaction message using lookup tables

- [#3541](https://github.com/solana-labs/solana-web3.js/pull/3541) [`135dc5a`](https://github.com/solana-labs/solana-web3.js/commit/135dc5ad43f286380a4c3a689668016f0d7945f4) Thanks [@steveluscher](https://github.com/steveluscher)! - Drop the Release Candidate label and publish `@solana/web3.js` at version 2.0.0

- [#3480](https://github.com/solana-labs/solana-web3.js/pull/3480) [`231a030`](https://github.com/solana-labs/solana-web3.js/commit/231a0303ae5960e783719a8ff1d17a50ff26ad78) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Change `feePayer` type of transaction messages from `Address` to `{ address: Address }`

- [#2550](https://github.com/solana-labs/solana-web3.js/pull/2550) [`54d68c4`](https://github.com/solana-labs/solana-web3.js/commit/54d68c482feebf4e62a9896b3badd77dab615941) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Refactor transactions, to separate constructing transaction messages from signing/sending compiled transactions

    A transaction message contains a transaction version and an array of transaction instructions. It may also have a fee payer and a lifetime. Transaction messages can be built up incrementally, for example by adding instructions or a fee payer.

    Transactions represent a compiled transaction message (serialized to an immutable byte array) and a map of signatures for each required signer of the transaction message. These signatures are only valid for the byte array stored in the transaction. Transactions can be signed by updating this map of signatures, and when they have a valid signature for all required signers they can be landed on the network.

    Note that this change essentially splits the previous `@solana/transactions` API in two, with functionality for creating/modifying transaction messages moved to `@solana/transaction-messages`.

- [#2607](https://github.com/solana-labs/solana-web3.js/pull/2607) [`3d90241`](https://github.com/solana-labs/solana-web3.js/commit/3d902419c1b232fa7145757b9c95976de69790c7) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Freeze the instructions and lifetimeConstraint fields within transaction messages

- [#2606](https://github.com/solana-labs/solana-web3.js/pull/2606) [`367b8ad`](https://github.com/solana-labs/solana-web3.js/commit/367b8ad0cce55a916abfb0125f36b6e844333b2b) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Use commonjs package type

- [#3137](https://github.com/solana-labs/solana-web3.js/pull/3137) [`fd72c2e`](https://github.com/solana-labs/solana-web3.js/commit/fd72c2ed1edad488318fa5d3e285f04852f4210a) Thanks [@mcintyre94](https://github.com/mcintyre94)! - The build is now compatible with the Vercel Edge runtime and Cloudflare Workers through the addition of `edge-light` and `workerd` to the package exports.

- Updated dependencies [[`9370133`](https://github.com/solana-labs/solana-web3.js/commit/9370133e414bfa863517248d97905449e9a867eb), [`31916ae`](https://github.com/solana-labs/solana-web3.js/commit/31916ae5d4fb29f239c63252a59745e33a6979ea), [`a548de2`](https://github.com/solana-labs/solana-web3.js/commit/a548de2ebe3cf7289fd126933c4c395c885c3224), [`292487d`](https://github.com/solana-labs/solana-web3.js/commit/292487da00ee57350e8faf49ccf961203aed6403), [`3834d82`](https://github.com/solana-labs/solana-web3.js/commit/3834d82eb1dd150f261612d742c3105194689c13), [`ff4aff6`](https://github.com/solana-labs/solana-web3.js/commit/ff4aff61c05c0ae5bfb62d35353d9527588b39b6), [`89f399d`](https://github.com/solana-labs/solana-web3.js/commit/89f399d474abac463b1daaa864c88305d7b8c21f), [`deb7b80`](https://github.com/solana-labs/solana-web3.js/commit/deb7b806b4cbe620b1714be1765c981d88c3a2f6), [`6dcf548`](https://github.com/solana-labs/solana-web3.js/commit/6dcf5483bb6bbb8d343db28dedb258c8da91ffac), [`ebb03cd`](https://github.com/solana-labs/solana-web3.js/commit/ebb03cd8270027db957d4cecc7d2374d468d4ccb), [`49a764c`](https://github.com/solana-labs/solana-web3.js/commit/49a764c6d481886501540f8dbfe8be75d754355b), [`002cc38`](https://github.com/solana-labs/solana-web3.js/commit/002cc38a99cd4c91c7ce9023e1b4fb28f7e10832), [`26dae19`](https://github.com/solana-labs/solana-web3.js/commit/26dae190c2ec835fbdaa7b7d66ca33d6ba0727b8), [`0245265`](https://github.com/solana-labs/solana-web3.js/commit/024526554fa0145e31e62a0d47f1eea556a30e71), [`ce1be3f`](https://github.com/solana-labs/solana-web3.js/commit/ce1be3fe37ea9b744fd836f3d6c2c8e5e31efd77), [`82cf07f`](https://github.com/solana-labs/solana-web3.js/commit/82cf07f4e905f6b056e70a0463a94222c3e7cadd), [`2d54650`](https://github.com/solana-labs/solana-web3.js/commit/2d5465018d8060eceb00efbf4f718df26d145199), [`135dc5a`](https://github.com/solana-labs/solana-web3.js/commit/135dc5ad43f286380a4c3a689668016f0d7945f4), [`bef9604`](https://github.com/solana-labs/solana-web3.js/commit/bef960435eb2303395bfa76e44f84d3348c5722d), [`7e86583`](https://github.com/solana-labs/solana-web3.js/commit/7e86583da68695076ec62033f3fe078b3890f026), [`919c736`](https://github.com/solana-labs/solana-web3.js/commit/919c7367dec8e142746295128cc6c2cc6752e636), [`4f19842`](https://github.com/solana-labs/solana-web3.js/commit/4f198423997d28d927f982333d268e19940656df), [`677a9c4`](https://github.com/solana-labs/solana-web3.js/commit/677a9c4eb88a8ac6a9ede8d82f367c5ac8d69ff4), [`38faba0`](https://github.com/solana-labs/solana-web3.js/commit/38faba05fab479ddbd95d0e211744d203f8aa823), [`73bd5a9`](https://github.com/solana-labs/solana-web3.js/commit/73bd5a9e0b32846cd5d76f2d2d1b21661eab0677), [`2e5af9f`](https://github.com/solana-labs/solana-web3.js/commit/2e5af9f1a9410f15108863342b48225fdf9a0c83), [`2d48c09`](https://github.com/solana-labs/solana-web3.js/commit/2d48c0954a3823b937a9b4e572a8d63cd7e4631c), [`e3e82d9`](https://github.com/solana-labs/solana-web3.js/commit/e3e82d909825e958ae234ed18500335a621773bd), [`2798061`](https://github.com/solana-labs/solana-web3.js/commit/27980617e4f8d34dbc7b6da4507e4bca68a68090), [`be36bab`](https://github.com/solana-labs/solana-web3.js/commit/be36babd752b1c987a2f53b4ff83ac8c045a3418), [`288029a`](https://github.com/solana-labs/solana-web3.js/commit/288029a55a5eeb863b6df960027a59214ffc37f1), [`4ae78f5`](https://github.com/solana-labs/solana-web3.js/commit/4ae78f5cdddd6772b25351beb813483d4e52cea6), [`478443f`](https://github.com/solana-labs/solana-web3.js/commit/478443fedac06678f12e8ac285aa7c7fcf503ee8), [`367b8ad`](https://github.com/solana-labs/solana-web3.js/commit/367b8ad0cce55a916abfb0125f36b6e844333b2b), [`fd72c2e`](https://github.com/solana-labs/solana-web3.js/commit/fd72c2ed1edad488318fa5d3e285f04852f4210a), [`bf029dd`](https://github.com/solana-labs/solana-web3.js/commit/bf029dd90230405b3d59f70aedd57fc0117b926e), [`125fc15`](https://github.com/solana-labs/solana-web3.js/commit/125fc1540cfbc0a4afdba5aabac0884c750e58c1)]:
    - @solana/errors@2.0.0
    - @solana/codecs-data-structures@2.0.0
    - @solana/codecs-core@2.0.0
    - @solana/addresses@2.0.0
    - @solana/rpc-types@2.0.0
    - @solana/codecs-numbers@2.0.0
    - @solana/instructions@2.0.0
    - @solana/functional@2.0.0

## 2.0.0-rc.4

### Patch Changes

- Updated dependencies [[`2798061`](https://github.com/solana-labs/solana-web3.js/commit/27980617e4f8d34dbc7b6da4507e4bca68a68090)]:
    - @solana/errors@2.0.0-rc.4
    - @solana/addresses@2.0.0-rc.4
    - @solana/codecs-core@2.0.0-rc.4
    - @solana/codecs-data-structures@2.0.0-rc.4
    - @solana/codecs-numbers@2.0.0-rc.4
    - @solana/instructions@2.0.0-rc.4
    - @solana/rpc-types@2.0.0-rc.4
    - @solana/functional@2.0.0-rc.4

## 2.0.0-rc.3

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@2.0.0-rc.3
    - @solana/codecs-core@2.0.0-rc.3
    - @solana/codecs-data-structures@2.0.0-rc.3
    - @solana/codecs-numbers@2.0.0-rc.3
    - @solana/errors@2.0.0-rc.3
    - @solana/functional@2.0.0-rc.3
    - @solana/instructions@2.0.0-rc.3
    - @solana/rpc-types@2.0.0-rc.3

## 2.0.0-rc.2

### Patch Changes

- [#3480](https://github.com/solana-labs/solana-web3.js/pull/3480) [`231a030`](https://github.com/solana-labs/solana-web3.js/commit/231a0303ae5960e783719a8ff1d17a50ff26ad78) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Change `feePayer` type of transaction messages from `Address` to `{ address: Address }`

- [#3137](https://github.com/solana-labs/solana-web3.js/pull/3137) [`fd72c2e`](https://github.com/solana-labs/solana-web3.js/commit/fd72c2ed1edad488318fa5d3e285f04852f4210a) Thanks [@mcintyre94](https://github.com/mcintyre94)! - The build is now compatible with the Vercel Edge runtime and Cloudflare Workers through the addition of `edge-light` and `workerd` to the package exports.

- Updated dependencies [[`292487d`](https://github.com/solana-labs/solana-web3.js/commit/292487da00ee57350e8faf49ccf961203aed6403), [`3834d82`](https://github.com/solana-labs/solana-web3.js/commit/3834d82eb1dd150f261612d742c3105194689c13), [`0245265`](https://github.com/solana-labs/solana-web3.js/commit/024526554fa0145e31e62a0d47f1eea556a30e71), [`38faba0`](https://github.com/solana-labs/solana-web3.js/commit/38faba05fab479ddbd95d0e211744d203f8aa823), [`fd72c2e`](https://github.com/solana-labs/solana-web3.js/commit/fd72c2ed1edad488318fa5d3e285f04852f4210a)]:
    - @solana/addresses@2.0.0-rc.2
    - @solana/rpc-types@2.0.0-rc.2
    - @solana/errors@2.0.0-rc.2
    - @solana/codecs-data-structures@2.0.0-rc.2
    - @solana/codecs-numbers@2.0.0-rc.2
    - @solana/instructions@2.0.0-rc.2
    - @solana/codecs-core@2.0.0-rc.2
    - @solana/functional@2.0.0-rc.2

## 2.0.0-rc.1

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@2.0.0-rc.1
    - @solana/codecs-core@2.0.0-rc.1
    - @solana/codecs-data-structures@2.0.0-rc.1
    - @solana/codecs-numbers@2.0.0-rc.1
    - @solana/errors@2.0.0-rc.1
    - @solana/functional@2.0.0-rc.1
    - @solana/instructions@2.0.0-rc.1
    - @solana/rpc-types@2.0.0-rc.1

## 2.0.0-rc.0

### Patch Changes

- [#2969](https://github.com/solana-labs/solana-web3.js/pull/2969) [`419c12e`](https://github.com/solana-labs/solana-web3.js/commit/419c12e617435570d0cded6ca6d35370d0060da7) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add a function to replace accounts in a transaction message using lookup tables

- Updated dependencies [[`677a9c4`](https://github.com/solana-labs/solana-web3.js/commit/677a9c4eb88a8ac6a9ede8d82f367c5ac8d69ff4)]:
    - @solana/errors@2.0.0-rc.0
    - @solana/addresses@2.0.0-rc.0
    - @solana/codecs-core@2.0.0-rc.0
    - @solana/codecs-data-structures@2.0.0-rc.0
    - @solana/codecs-numbers@2.0.0-rc.0
    - @solana/instructions@2.0.0-rc.0
    - @solana/rpc-types@2.0.0-rc.0
    - @solana/functional@2.0.0-rc.0

## 2.0.0-preview.4

### Patch Changes

- [#2607](https://github.com/solana-labs/solana-web3.js/pull/2607) [`3d90241`](https://github.com/solana-labs/solana-web3.js/commit/3d902419c1b232fa7145757b9c95976de69790c7) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Freeze the instructions and lifetimeConstraint fields within transaction messages

- [#2606](https://github.com/solana-labs/solana-web3.js/pull/2606) [`367b8ad`](https://github.com/solana-labs/solana-web3.js/commit/367b8ad0cce55a916abfb0125f36b6e844333b2b) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Use commonjs package type

- Updated dependencies [[`26dae19`](https://github.com/solana-labs/solana-web3.js/commit/26dae190c2ec835fbdaa7b7d66ca33d6ba0727b8), [`4f19842`](https://github.com/solana-labs/solana-web3.js/commit/4f198423997d28d927f982333d268e19940656df), [`73bd5a9`](https://github.com/solana-labs/solana-web3.js/commit/73bd5a9e0b32846cd5d76f2d2d1b21661eab0677), [`be36bab`](https://github.com/solana-labs/solana-web3.js/commit/be36babd752b1c987a2f53b4ff83ac8c045a3418), [`367b8ad`](https://github.com/solana-labs/solana-web3.js/commit/367b8ad0cce55a916abfb0125f36b6e844333b2b)]:
    - @solana/codecs-data-structures@2.0.0-preview.4
    - @solana/errors@2.0.0-preview.4
    - @solana/rpc-types@2.0.0-preview.4
    - @solana/codecs-numbers@2.0.0-preview.4
    - @solana/instructions@2.0.0-preview.4
    - @solana/codecs-core@2.0.0-preview.4
    - @solana/functional@2.0.0-preview.4
    - @solana/addresses@2.0.0-preview.4

## 2.0.0-preview.3

### Patch Changes

- [#2550](https://github.com/solana-labs/solana-web3.js/pull/2550) [`54d68c4`](https://github.com/solana-labs/solana-web3.js/commit/54d68c482feebf4e62a9896b3badd77dab615941) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Refactor transactions, to separate constructing transaction messages from signing/sending compiled transactions

    A transaction message contains a transaction version and an array of transaction instructions. It may also have a fee payer and a lifetime. Transaction messages can be built up incrementally, for example by adding instructions or a fee payer.

    Transactions represent a compiled transaction message (serialized to an immutable byte array) and a map of signatures for each required signer of the transaction message. These signatures are only valid for the byte array stored in the transaction. Transactions can be signed by updating this map of signatures, and when they have a valid signature for all required signers they can be landed on the network.

    Note that this change essentially splits the previous `@solana/transactions` API in two, with functionality for creating/modifying transaction messages moved to `@solana/transaction-messages`.

- Updated dependencies [[`9370133`](https://github.com/solana-labs/solana-web3.js/commit/9370133e414bfa863517248d97905449e9a867eb), [`31916ae`](https://github.com/solana-labs/solana-web3.js/commit/31916ae5d4fb29f239c63252a59745e33a6979ea), [`a548de2`](https://github.com/solana-labs/solana-web3.js/commit/a548de2ebe3cf7289fd126933c4c395c885c3224), [`ff4aff6`](https://github.com/solana-labs/solana-web3.js/commit/ff4aff61c05c0ae5bfb62d35353d9527588b39b6), [`89f399d`](https://github.com/solana-labs/solana-web3.js/commit/89f399d474abac463b1daaa864c88305d7b8c21f), [`deb7b80`](https://github.com/solana-labs/solana-web3.js/commit/deb7b806b4cbe620b1714be1765c981d88c3a2f6), [`6dcf548`](https://github.com/solana-labs/solana-web3.js/commit/6dcf5483bb6bbb8d343db28dedb258c8da91ffac), [`ebb03cd`](https://github.com/solana-labs/solana-web3.js/commit/ebb03cd8270027db957d4cecc7d2374d468d4ccb), [`49a764c`](https://github.com/solana-labs/solana-web3.js/commit/49a764c6d481886501540f8dbfe8be75d754355b), [`002cc38`](https://github.com/solana-labs/solana-web3.js/commit/002cc38a99cd4c91c7ce9023e1b4fb28f7e10832), [`ce1be3f`](https://github.com/solana-labs/solana-web3.js/commit/ce1be3fe37ea9b744fd836f3d6c2c8e5e31efd77), [`82cf07f`](https://github.com/solana-labs/solana-web3.js/commit/82cf07f4e905f6b056e70a0463a94222c3e7cadd), [`2d54650`](https://github.com/solana-labs/solana-web3.js/commit/2d5465018d8060eceb00efbf4f718df26d145199), [`bef9604`](https://github.com/solana-labs/solana-web3.js/commit/bef960435eb2303395bfa76e44f84d3348c5722d), [`7e86583`](https://github.com/solana-labs/solana-web3.js/commit/7e86583da68695076ec62033f3fe078b3890f026), [`919c736`](https://github.com/solana-labs/solana-web3.js/commit/919c7367dec8e142746295128cc6c2cc6752e636), [`2e5af9f`](https://github.com/solana-labs/solana-web3.js/commit/2e5af9f1a9410f15108863342b48225fdf9a0c83), [`2d48c09`](https://github.com/solana-labs/solana-web3.js/commit/2d48c0954a3823b937a9b4e572a8d63cd7e4631c), [`e3e82d9`](https://github.com/solana-labs/solana-web3.js/commit/e3e82d909825e958ae234ed18500335a621773bd), [`288029a`](https://github.com/solana-labs/solana-web3.js/commit/288029a55a5eeb863b6df960027a59214ffc37f1), [`4ae78f5`](https://github.com/solana-labs/solana-web3.js/commit/4ae78f5cdddd6772b25351beb813483d4e52cea6), [`478443f`](https://github.com/solana-labs/solana-web3.js/commit/478443fedac06678f12e8ac285aa7c7fcf503ee8), [`bf029dd`](https://github.com/solana-labs/solana-web3.js/commit/bf029dd90230405b3d59f70aedd57fc0117b926e), [`125fc15`](https://github.com/solana-labs/solana-web3.js/commit/125fc1540cfbc0a4afdba5aabac0884c750e58c1)]:
    - @solana/errors@2.0.0-preview.3
    - @solana/codecs-data-structures@2.0.0-preview.3
    - @solana/codecs-core@2.0.0-preview.3
    - @solana/addresses@2.0.0-preview.3
    - @solana/rpc-types@2.0.0-preview.3
    - @solana/codecs-numbers@2.0.0-preview.3
    - @solana/instructions@2.0.0-preview.3
    - @solana/functional@2.0.0-preview.3
