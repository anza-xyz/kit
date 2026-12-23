# @solana/rpc-types

## 8.8.0

### Minor Changes

- [#2259](https://github.com/anza-xyz/kit/pull/2259) [`f905808`](https://github.com/anza-xyz/kit/commit/f905808ae3f546c877caf2b45e64d915356cba04) Thanks [@mcintyre94](https://github.com/mcintyre94)! - The `memcmp` filter used by `getProgramAccounts` and `programNotifications` now accepts `bytes` as an array of byte values, as defined by the Solana RPC spec. This saves encoding the comparison bytes as base58 or base64 first. `encoding` is not accepted with this form.
  
  ```ts
  const accounts = await rpc
      .getProgramAccounts(programAddress, {
          filters: [{ memcmp: { bytes: Array.from(discriminator), offset: 0n } }],
      })
      .send();
  ```

### Patch Changes

- [#2258](https://github.com/anza-xyz/kit/pull/2258) [`68a7650`](https://github.com/anza-xyz/kit/commit/68a76502621c7a18106eef1395e23440fef681d2) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Fix RPC request and response types that disagreed with what the server accepts and returns:
  
  - The `commitment` option of `getBlock` and `blockNotifications` was typed as `Omit<Commitment, 'processed'>`, which accepted any string. It now only accepts `'confirmed'` or `'finalized'`.
  - `getTransaction` no longer accepts `commitment: 'processed'` or `maxSupportedTransactionVersion: 'legacy'`. The server rejects both with an invalid params error.
  - In versioned `jsonParsed` transactions returned by `getBlock` and `blockNotifications`, the `source` of each account key can now be `'lookupTable'` as well as `'transaction'`.
- Updated dependencies [[`b827601`](https://github.com/anza-xyz/kit/commit/b827601e681b9dec316ec03c5b18eb5180bcfc4d), [`eebc608`](https://github.com/anza-xyz/kit/commit/eebc60887f8531c53d9e4016eeb99661e5939e61)]:
  - @solana/errors@8.8.0
  - @solana/codecs-core@8.8.0
  - @solana/addresses@8.8.0
  - @solana/codecs-numbers@8.8.0
  - @solana/codecs-strings@8.8.0
  - @solana/fixed-points@8.8.0
  - @solana/nominal-types@8.8.0

## 8.7.0

### Minor Changes

- [#2242](https://github.com/anza-xyz/kit/pull/2242) [`2bab931`](https://github.com/anza-xyz/kit/commit/2bab931b3de1cc2bf56f9b422d9c7f479cdbf123) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Support more of the account filters defined by the Solana RPC spec in `getProgramAccounts` and `programNotifications`:
  
  - The new `'tokenAccountState'` filter (exported as `GetProgramAccountsTokenAccountStateFilter`) matches only initialized SPL Token and Token-2022 token accounts.
  - The `encoding` of a `memcmp` filter is now optional for base58 bytes, matching the server's default.
  
  ```ts
  const tokenAccounts = await rpc
      .getProgramAccounts(TOKEN_PROGRAM_ADDRESS, {
          filters: ['tokenAccountState', { memcmp: { bytes: mintAddress, offset: 0n } }],
      })
      .send();
  ```

- [#2274](https://github.com/anza-xyz/kit/pull/2274) [`3591224`](https://github.com/anza-xyz/kit/commit/3591224073f145f9c4dc1ef72691f18b7724c3fd) Thanks [@sam0x17](https://github.com/sam0x17)! - Add `instructionDataEncoding` to `getBlock` and `getTransaction`. On supported endpoints, pass `'base64'` to receive raw instruction data as `[data, 'base64']` in JSON responses. Existing calls still return base58 strings.

- [#2226](https://github.com/anza-xyz/kit/pull/2226) [`b514a42`](https://github.com/anza-xyz/kit/commit/b514a420ca453e4a77fadf63882f9618420b6dbb) Thanks [@amilz](https://github.com/amilz)! - Add the optional `loadedAccountsDataSize` field to transaction meta returned by `getTransaction`, `getBlock`, `getTransactionsForAddress` and `blockNotifications`, and to the GraphQL `TransactionMeta` type. It reports the number of bytes of account data the runtime actually loaded while executing the transaction, and is kept as a `number`. Agave v5.0 and later send it; older validators, older ledger data and `transactionDetails: 'accounts'` responses omit it.

- [#2244](https://github.com/anza-xyz/kit/pull/2244) [`1cd198a`](https://github.com/anza-xyz/kit/commit/1cd198a7d72cd27b95ad0bd74072e666569458b8) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add response fields defined by the Solana RPC spec:
  
  - `apiVersion` on the context of every `SolanaRpcResponse`: the software version of the node that served the response, when reported.
  - `transactionIndex` on `getTransaction`: the transaction's position within its block. It is kept as a `number`.
  - `numRewardPartitions` on `getBlock` and `blockNotifications`, present on epoch-boundary blocks that carry partitioned rewards.
  - `costUnits` on full transaction meta in `getBlock` (already present on `getTransaction`).
  - `rewards` on transaction meta in `getBlock` with `transactionDetails: 'accounts'`.
  - `addressTableLookups` on versioned `jsonParsed` messages in `getBlock`.
  - `commission` on `Fee` and `Rent` rewards, which is `null` when present, so `commission` can be read on any `Reward` without narrowing. Because every reward type can now carry a `commission` property, `'commission' in reward` no longer narrows to `Staking` or `Voting` rewards. Narrow on `rewardType` instead.
  - `getBlockProduction`'s response `range.lastSlot` is now typed as always present.
  - The GraphQL schema gains `Block.numRewardPartitions`, `TransactionMeta.costUnits` and `Transaction.transactionIndex`.

### Patch Changes

- [#2186](https://github.com/anza-xyz/kit/pull/2186) [`4625b5a`](https://github.com/anza-xyz/kit/commit/4625b5a1a172a0b5f7a0d5424e866f545c208e42) Thanks [@erkancamli](https://github.com/erkancamli)! - Keep the reward `commissionBps` field (SIMD-0291) a `number` and add it, along with the `getInflationReward` `blockRewardAmount`, to the response types
  
  Agave sends a basis-point vote commission (`commissionBps`) on block and transaction rewards and on `getInflationReward`. It was missing from the `Reward` and `getInflationReward` types and was upcast to a `bigint` while its sibling `commission` stayed a `number`. `commissionBps` is now declared, kept a `number` across `getInflationReward`, `getBlock`, `getTransaction`, `getTransactionsForAddress` and `blockNotifications`, and exposed on the GraphQL `Reward` type. `getInflationReward` also declares `blockRewardAmount` as `Lamports | null`: Agave 4.5 (currently in beta) returns `null` when block revenue sharing is not enabled in the epoch, and earlier versions omit it.

- [#2250](https://github.com/anza-xyz/kit/pull/2250) [`1f03c3c`](https://github.com/anza-xyz/kit/commit/1f03c3cbaeae0ae1a6cc0f3fc915e290a7eff6c7) Thanks [@amilz](https://github.com/amilz)! - Deprecate vote APIs and document Alpenglow behaviour in RPC types
  
  - `voteNotifications()` is deprecated. RPC nodes don't send vote notifications; Agave 4.5 deprecates `voteSubscribe` and Agave 5.0 removes it.
  - The `'allWithVotes'` filter for `logsNotifications()` is deprecated in favour of `'all'`. Agave 4.5 treats it as `'all'`, and Agave 5.0 rejects it.
  - `Commitment` now notes that `confirmed` is equivalent to `finalized` on Alpenglow clusters, including mainnet, and links to the current solana.com commitment docs.
  - `getSignatureStatuses` notes that `confirmations` is `0n` until finalized on Alpenglow clusters, and `getBlockCommitment` notes that `commitment` is always `null` on them.
- Updated dependencies [[`637dcb6`](https://github.com/anza-xyz/kit/commit/637dcb622b980d33bd19e496aa6e781ec0791b70), [`05b2eb2`](https://github.com/anza-xyz/kit/commit/05b2eb2f10292a0ebec03a1227e7651b24196596), [`7afb7b7`](https://github.com/anza-xyz/kit/commit/7afb7b7e41ee1eb4adb58f5c4874da64240a6bab), [`1196606`](https://github.com/anza-xyz/kit/commit/11966063ef0571cb025f24cc5ec06d4c4cc07585), [`0c4e92c`](https://github.com/anza-xyz/kit/commit/0c4e92c5d1e0339521721809efe82fac2a40d330), [`ba1d993`](https://github.com/anza-xyz/kit/commit/ba1d9937430aace66f341d3bb13253d2200bcd5b), [`494caaf`](https://github.com/anza-xyz/kit/commit/494caafc122bf2bb1c363182551f7b9107f3e0f4), [`f255414`](https://github.com/anza-xyz/kit/commit/f2554140a89b54f9a193209382a1bb6c0168b75b)]:
  - @solana/errors@8.7.0
  - @solana/codecs-numbers@8.7.0
  - @solana/codecs-core@8.7.0
  - @solana/addresses@8.7.0
  - @solana/codecs-strings@8.7.0
  - @solana/fixed-points@8.7.0
  - @solana/nominal-types@8.7.0

## 8.6.0

### Patch Changes

- Updated dependencies [[`22ef182`](https://github.com/anza-xyz/kit/commit/22ef1823c6f2d6569504204835e45b619aa636d5), [`f7e4ad2`](https://github.com/anza-xyz/kit/commit/f7e4ad2ecab6f385f5da06b4c1c89aabc9887947)]:
  - @solana/codecs-core@8.6.0
  - @solana/errors@8.6.0
  - @solana/addresses@8.6.0
  - @solana/codecs-numbers@8.6.0
  - @solana/codecs-strings@8.6.0
  - @solana/fixed-points@8.6.0
  - @solana/nominal-types@8.6.0

## 8.5.0

### Patch Changes

- Updated dependencies [[`d7a1d10`](https://github.com/anza-xyz/kit/commit/d7a1d100ffe701b52f60cc4ef38621bd4c235c0d), [`0be380e`](https://github.com/anza-xyz/kit/commit/0be380e33ff5af9c072810124c79a052f7ad30ed), [`e59ed8b`](https://github.com/anza-xyz/kit/commit/e59ed8b9f4a397ee3b353978b2ff71f1e6cea7ea), [`7ea5132`](https://github.com/anza-xyz/kit/commit/7ea51329ccc1854ad8d691f6a511f994690f9fa7), [`cfe1d62`](https://github.com/anza-xyz/kit/commit/cfe1d62742842b0838408b8ee3c8d5f8748d6ba9), [`de1c63f`](https://github.com/anza-xyz/kit/commit/de1c63fb02528ed75428713c8f608a8133883afd), [`f47f025`](https://github.com/anza-xyz/kit/commit/f47f02596549058e2c23b077a2e981157dba4297)]:
  - @solana/fixed-points@8.5.0
  - @solana/errors@8.5.0
  - @solana/addresses@8.5.0
  - @solana/codecs-strings@8.5.0
  - @solana/codecs-core@8.5.0
  - @solana/codecs-numbers@8.5.0
  - @solana/nominal-types@8.5.0

## 8.4.0

### Patch Changes

- Updated dependencies [[`0e76741`](https://github.com/anza-xyz/kit/commit/0e7674140a424560fef7422f085756a570ab93ac), [`5be269c`](https://github.com/anza-xyz/kit/commit/5be269c6ca9de0ab065665d1696bbb097b76c104), [`56b4960`](https://github.com/anza-xyz/kit/commit/56b496095ad6e7405332175eb235f428750c7c62)]:
  - @solana/errors@8.4.0
  - @solana/codecs-numbers@8.4.0
  - @solana/addresses@8.4.0
  - @solana/codecs-core@8.4.0
  - @solana/codecs-strings@8.4.0
  - @solana/fixed-points@8.4.0
  - @solana/nominal-types@8.4.0

## 8.3.0

### Patch Changes

- Updated dependencies [[`a5267b3`](https://github.com/anza-xyz/kit/commit/a5267b3df1ddf7a04cb603f68365b097c0bc8b8a), [`7a14614`](https://github.com/anza-xyz/kit/commit/7a1461472722620c8da8e6c6abc1dc748b4bf1f2), [`3206678`](https://github.com/anza-xyz/kit/commit/32066780c4e08ce2808c310bf2adb1f2193b267b), [`7a14614`](https://github.com/anza-xyz/kit/commit/7a1461472722620c8da8e6c6abc1dc748b4bf1f2), [`cae725c`](https://github.com/anza-xyz/kit/commit/cae725c3c606e39f521e1f4511607cb2fb3a4888)]:
    - @solana/codecs-core@8.3.0
    - @solana/errors@8.3.0
    - @solana/codecs-numbers@8.3.0
    - @solana/addresses@8.3.0
    - @solana/codecs-strings@8.3.0
    - @solana/fixed-points@8.3.0
    - @solana/nominal-types@8.3.0

## 8.2.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@8.2.0
    - @solana/codecs-core@8.2.0
    - @solana/codecs-numbers@8.2.0
    - @solana/codecs-strings@8.2.0
    - @solana/errors@8.2.0
    - @solana/fixed-points@8.2.0
    - @solana/nominal-types@8.2.0

## 8.1.0

### Patch Changes

- Updated dependencies [[`be30e32`](https://github.com/anza-xyz/kit/commit/be30e328304ed055817572fb67712d79454ca12e), [`6852054`](https://github.com/anza-xyz/kit/commit/68520546649225b6594fe1137ff54ab6609c6d06), [`7d56e29`](https://github.com/anza-xyz/kit/commit/7d56e29bcd5f38fb53300e03e039d4d329a9e04f)]:
    - @solana/codecs-core@8.1.0
    - @solana/codecs-strings@8.1.0
    - @solana/errors@8.1.0
    - @solana/addresses@8.1.0
    - @solana/codecs-numbers@8.1.0
    - @solana/fixed-points@8.1.0
    - @solana/nominal-types@8.1.0

## 8.0.0

### Minor Changes

- [#1951](https://github.com/anza-xyz/kit/pull/1951) [`94adb60`](https://github.com/anza-xyz/kit/commit/94adb60d0c67dc06f67b27bd11d77ed66302c9cb) Thanks [@amilz](https://github.com/amilz)! - Fill in several gaps in transaction v1 (SIMD-0385) support.

    `@solana/transaction-messages` now exports its `v1-transaction-config` module, so `setTransactionMessageConfig`, the `V1TransactionConfig` type and the transaction config bit-mask helpers are importable. Previously the module was built and shipped but omitted from the package index, forcing consumers onto the four single-field setters and to derive the config type by hand.

    The `V1TransactionConfig.computeUnitLimit` docstring incorrectly described the legacy fallback of 200,000 compute units per instruction. On version 1 an unset `computeUnitLimit` resolves to zero and the transaction fails at execution, so the docstring now says so, as does the one for `loadedAccountsDataSizeLimit`.

    `@solana/rpc-types` transaction message types now carry the `transactionConfig` that the server returns for version 1 transactions, so reading a transaction's compute budget no longer requires a cast. Its three `u32` fields are typed and transformed as `number` rather than being upcast to `bigint`, leaving `priorityFee` as the only `Lamports` among them. `@solana/rpc-api` carries the same field on the message shape it uses for the `json` and `jsonParsed` encodings of `getTransaction` and `getTransactionsForAddress`. The same field is exposed on the `TransactionMessage` type in `@solana/rpc-graphql`.

### Patch Changes

- Updated dependencies [[`1b30374`](https://github.com/anza-xyz/kit/commit/1b303745dac8ba87e84dfb8d120ba8642ac66e4b), [`cb09af6`](https://github.com/anza-xyz/kit/commit/cb09af68d23207d3b75974d2f971dacb7f72c0cb)]:
    - @solana/codecs-core@8.0.0
    - @solana/errors@8.0.0
    - @solana/addresses@8.0.0
    - @solana/codecs-numbers@8.0.0
    - @solana/codecs-strings@8.0.0
    - @solana/fixed-points@8.0.0
    - @solana/nominal-types@8.0.0

## 7.1.1

### Patch Changes

- Updated dependencies [[`1d074ed`](https://github.com/anza-xyz/kit/commit/1d074ed874c9ad8ba03d3498be212956695db34e)]:
    - @solana/codecs-strings@7.1.1
    - @solana/addresses@7.1.1
    - @solana/codecs-core@7.1.1
    - @solana/codecs-numbers@7.1.1
    - @solana/errors@7.1.1
    - @solana/fixed-points@7.1.1
    - @solana/nominal-types@7.1.1

## 7.1.0

### Patch Changes

- Updated dependencies [[`7022c26`](https://github.com/anza-xyz/kit/commit/7022c262ba75bdd243c148c4f0759c2546159b6f), [`14a3e5b`](https://github.com/anza-xyz/kit/commit/14a3e5b600e6a034749616fb25f762aed01a7a43)]:
    - @solana/errors@7.1.0
    - @solana/addresses@7.1.0
    - @solana/codecs-core@7.1.0
    - @solana/codecs-numbers@7.1.0
    - @solana/codecs-strings@7.1.0
    - @solana/fixed-points@7.1.0
    - @solana/nominal-types@7.1.0

## 7.0.0

### Minor Changes

- [#1678](https://github.com/anza-xyz/kit/pull/1678) [`2c47363`](https://github.com/anza-xyz/kit/commit/2c47363f8add9d16aa3a7e6181344e167d27997c) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add `UnwrapRpcResponse<T>` type and `isSolanaRpcResponse()` runtime helper alongside `SolanaRpcResponse`. Use them to detect and unwrap notifications that may or may not be wrapped in a `SolanaRpcResponse` envelope.

    `UnwrapRpcResponse<T>` is a conditional type:

    ```ts
    type UnwrapRpcResponse<T> = T extends SolanaRpcResponse<infer U> ? U : T;
    ```

    `isSolanaRpcResponse()` is a type guard that validates the envelope shape by checking `context.slot: bigint` and the presence of `value`, leaving room for additional envelope fields without changing the guard's contract. The narrowed type is `SolanaRpcResponse<UnwrapRpcResponse<T>>`, so callers don't need to spell out the inner type separately.

    ```ts
    import { isSolanaRpcResponse } from '@solana/rpc-types';

    function lift<T>(notification: T) {
        if (isSolanaRpcResponse(notification)) {
            return { slot: notification.context.slot, value: notification.value };
        }
        return { slot: undefined, value: notification };
    }
    ```

### Patch Changes

- Updated dependencies [[`3014977`](https://github.com/anza-xyz/kit/commit/30149771475d45b6cfff1c4aacd16c8f7256e256), [`772b82c`](https://github.com/anza-xyz/kit/commit/772b82c4f18c418100560a5010b17e6b40dd7ab3), [`e193711`](https://github.com/anza-xyz/kit/commit/e1937110a3eb300e184b10732f82ccfefe9c2a3f), [`069d56d`](https://github.com/anza-xyz/kit/commit/069d56d69226f755412b282c22818cbc90f2db4f)]:
    - @solana/errors@7.0.0
    - @solana/addresses@7.0.0
    - @solana/codecs-core@7.0.0
    - @solana/codecs-numbers@7.0.0
    - @solana/codecs-strings@7.0.0
    - @solana/fixed-points@7.0.0
    - @solana/nominal-types@7.0.0

## 6.10.0

### Minor Changes

- [#1659](https://github.com/anza-xyz/kit/pull/1659) [`93191af`](https://github.com/anza-xyz/kit/commit/93191af2fd088cd1c56cbed65b2ba1acd2a49ff6) Thanks [@kh0ra](https://github.com/kh0ra)! - `Base58EncodedBytes`, `Base64EncodedBytes`, and `Base64EncodedZStdCompressedBytes` are no longer uniquely branded. They are now plain `EncodedString<...>` aliases over their respective encoding tags. As a result, any value that already carries the matching encoding tag (such as `Address`, `Signature`, or `Blockhash` for base 58) can be used wherever `Base58EncodedBytes` is expected. For example, an `Address` may now be passed directly as the `bytes` of a `memcmp` filter in `getProgramAccounts`. The runtime representation is unchanged and existing call sites continue to compile without modification.

### Patch Changes

- Updated dependencies [[`c318d7f`](https://github.com/anza-xyz/kit/commit/c318d7f2e16fec92859503af41102792be01cece), [`460557b`](https://github.com/anza-xyz/kit/commit/460557b9f706f22aa384cb175deeb45c30081166), [`40e0848`](https://github.com/anza-xyz/kit/commit/40e084878ca49f37f38065c8b2f64f1b62454f36), [`47a785b`](https://github.com/anza-xyz/kit/commit/47a785bdb47f89443cccb69151650974d0f57f65), [`6b499ee`](https://github.com/anza-xyz/kit/commit/6b499ee38a3f695951a8505f23964839fd308b3d), [`74b8d3d`](https://github.com/anza-xyz/kit/commit/74b8d3d5166b4857ab722eae0ec5e2843e480a4b)]:
    - @solana/errors@6.10.0
    - @solana/addresses@6.10.0
    - @solana/codecs-core@6.10.0
    - @solana/codecs-numbers@6.10.0
    - @solana/codecs-strings@6.10.0
    - @solana/fixed-points@6.10.0
    - @solana/nominal-types@6.10.0

## 6.9.0

### Minor Changes

- [#1562](https://github.com/anza-xyz/kit/pull/1562) [`096c48e`](https://github.com/anza-xyz/kit/commit/096c48e6771ad7ea833cb4ca51206b7cc827a3d7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Bump the TypeScript peer dependency floor from `>=5.0.0` to `>=5.4.0`.

- [#1578](https://github.com/anza-xyz/kit/pull/1578) [`0e8fd3f`](https://github.com/anza-xyz/kit/commit/0e8fd3f62b2cdb8e5082700096ce011883a60578) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `Sol`, `sol()`, `solToLamports`, and `lamportsToSol` helpers for converting between SOL amounts expressed as `@solana/fixed-points` values and `Lamports` branded bigints. Also add `getSolEncoder`, `getSolDecoder`, and `getSolCodec` for serializing SOL amounts to bytes (the encoder accepts both `Sol` and `Lamports` inputs; the decoder always returns `Sol`). Finally, update `getLamportsEncoder`/`getDefaultLamportsEncoder` and their codec counterparts to also accept `Sol` as input.

### Patch Changes

- Updated dependencies [[`92126f4`](https://github.com/anza-xyz/kit/commit/92126f438afff8b7521f827cf0e92b1d2cd69c55), [`a5ef97b`](https://github.com/anza-xyz/kit/commit/a5ef97b17fe747de1e2bee0189ed44e20c0f6c40), [`e82e03e`](https://github.com/anza-xyz/kit/commit/e82e03eb0e982db74f96d11b9aa8fefb4f0038c3), [`c5e0e14`](https://github.com/anza-xyz/kit/commit/c5e0e1444ae420390047d5e37a13650edf042954), [`096c48e`](https://github.com/anza-xyz/kit/commit/096c48e6771ad7ea833cb4ca51206b7cc827a3d7)]:
    - @solana/errors@6.9.0
    - @solana/fixed-points@6.9.0
    - @solana/addresses@6.9.0
    - @solana/codecs-core@6.9.0
    - @solana/codecs-numbers@6.9.0
    - @solana/codecs-strings@6.9.0
    - @solana/nominal-types@6.9.0

## 6.8.0

### Patch Changes

- [#1532](https://github.com/anza-xyz/kit/pull/1532) [`667a0f0`](https://github.com/anza-xyz/kit/commit/667a0f059f5432244ab2cf8a23a22f53c7a36b4b) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Update the TypeScript peer dependency from `^5.0.0` to `>=5.0.0` to allow TypeScript 6 and above.

- Updated dependencies [[`667a0f0`](https://github.com/anza-xyz/kit/commit/667a0f059f5432244ab2cf8a23a22f53c7a36b4b), [`43bc570`](https://github.com/anza-xyz/kit/commit/43bc570a5b51a9fda75abc1f0f818728ca3cd439), [`ffb7665`](https://github.com/anza-xyz/kit/commit/ffb76652f6b887eb5020c3584f1d827a1098dccc)]:
    - @solana/addresses@6.8.0
    - @solana/codecs-core@6.8.0
    - @solana/codecs-numbers@6.8.0
    - @solana/codecs-strings@6.8.0
    - @solana/errors@6.8.0
    - @solana/nominal-types@6.8.0

## 6.7.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@6.7.0
    - @solana/codecs-core@6.7.0
    - @solana/codecs-numbers@6.7.0
    - @solana/codecs-strings@6.7.0
    - @solana/errors@6.7.0
    - @solana/nominal-types@6.7.0

## 6.6.0

### Patch Changes

- Updated dependencies [[`7f02d23`](https://github.com/anza-xyz/kit/commit/7f02d23948cc09e3f0bc70931d845569f1cb38ad)]:
    - @solana/errors@6.6.0
    - @solana/addresses@6.6.0
    - @solana/codecs-core@6.6.0
    - @solana/codecs-numbers@6.6.0
    - @solana/codecs-strings@6.6.0
    - @solana/nominal-types@6.6.0

## 6.5.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@6.5.0
    - @solana/codecs-core@6.5.0
    - @solana/codecs-numbers@6.5.0
    - @solana/codecs-strings@6.5.0
    - @solana/errors@6.5.0
    - @solana/nominal-types@6.5.0

## 6.4.0

### Patch Changes

- Updated dependencies [[`27c3975`](https://github.com/anza-xyz/kit/commit/27c39755f5185e09a194c0b22eac4286f14c552c)]:
    - @solana/codecs-core@6.4.0
    - @solana/codecs-strings@6.4.0
    - @solana/addresses@6.4.0
    - @solana/codecs-numbers@6.4.0
    - @solana/errors@6.4.0
    - @solana/nominal-types@6.4.0

## 6.3.1

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@6.3.1
    - @solana/codecs-core@6.3.1
    - @solana/codecs-numbers@6.3.1
    - @solana/codecs-strings@6.3.1
    - @solana/errors@6.3.1
    - @solana/nominal-types@6.3.1

## 6.3.0

### Patch Changes

- Updated dependencies [[`f47d5cf`](https://github.com/anza-xyz/kit/commit/f47d5cf30512bbae3233f0ddccae45462af7f309)]:
    - @solana/errors@6.3.0
    - @solana/addresses@6.3.0
    - @solana/codecs-core@6.3.0
    - @solana/codecs-numbers@6.3.0
    - @solana/codecs-strings@6.3.0
    - @solana/nominal-types@6.3.0

## 6.2.0

### Patch Changes

- Updated dependencies [[`0d0be3e`](https://github.com/anza-xyz/kit/commit/0d0be3e18bfbb053b92c4b2d338c5bb0ed414bcc), [`7568a12`](https://github.com/anza-xyz/kit/commit/7568a127e1d1197d2362be464117bc41c82b01ad), [`e33a65f`](https://github.com/anza-xyz/kit/commit/e33a65fd18d52bd2d7a0018ff9a152ff6f43a3b3), [`49c1195`](https://github.com/anza-xyz/kit/commit/49c1195637a8d550b864918e96d9f9681f658bfe)]:
    - @solana/errors@6.2.0
    - @solana/addresses@6.2.0
    - @solana/codecs-core@6.2.0
    - @solana/codecs-numbers@6.2.0
    - @solana/codecs-strings@6.2.0
    - @solana/nominal-types@6.2.0

## 6.1.0

### Patch Changes

- Updated dependencies [[`3f711e1`](https://github.com/anza-xyz/kit/commit/3f711e16bc38657d5d1ff71cf98e73897ff19ea5), [`215027c`](https://github.com/anza-xyz/kit/commit/215027c49845bd5cbd86d3da396f0c3895283d75)]:
    - @solana/errors@6.1.0
    - @solana/addresses@6.1.0
    - @solana/codecs-core@6.1.0
    - @solana/codecs-numbers@6.1.0
    - @solana/codecs-strings@6.1.0
    - @solana/nominal-types@6.1.0

## 6.0.1

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@6.0.1
    - @solana/codecs-core@6.0.1
    - @solana/codecs-numbers@6.0.1
    - @solana/codecs-strings@6.0.1
    - @solana/errors@6.0.1
    - @solana/nominal-types@6.0.1

## 6.0.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@6.0.0
    - @solana/codecs-core@6.0.0
    - @solana/codecs-numbers@6.0.0
    - @solana/codecs-strings@6.0.0
    - @solana/errors@6.0.0
    - @solana/nominal-types@6.0.0

## 5.5.1

### Patch Changes

- Updated dependencies [[`d957526`](https://github.com/anza-xyz/kit/commit/d9575263c3e563c6951cd35bbc6e65e70a0e6a10)]:
    - @solana/errors@5.5.1
    - @solana/addresses@5.5.1
    - @solana/codecs-core@5.5.1
    - @solana/codecs-numbers@5.5.1
    - @solana/codecs-strings@5.5.1
    - @solana/nominal-types@5.5.1

## 5.5.0

### Patch Changes

- Updated dependencies [[`b4f5897`](https://github.com/anza-xyz/kit/commit/b4f5897cab50a92f50b6b390ae76d743173c26dd), [`08c9062`](https://github.com/anza-xyz/kit/commit/08c906299409e82a5941e1044fc6d47d633df784), [`ba3f186`](https://github.com/anza-xyz/kit/commit/ba3f1861a9cb53b4c0e7c6d1b92791d8983e001b), [`1cc0a31`](https://github.com/anza-xyz/kit/commit/1cc0a3163cf884a715aef5ba336adfd980dabfa6), [`6af7c15`](https://github.com/anza-xyz/kit/commit/6af7c156a9cd196d0d5ecb374fe696ec659756bf)]:
    - @solana/errors@5.5.0
    - @solana/addresses@5.5.0
    - @solana/codecs-core@5.5.0
    - @solana/codecs-numbers@5.5.0
    - @solana/codecs-strings@5.5.0
    - @solana/nominal-types@5.5.0

## 5.4.0

### Patch Changes

- [#1187](https://github.com/anza-xyz/kit/pull/1187) [`f5f89eb`](https://github.com/anza-xyz/kit/commit/f5f89eb8e769d5b6056b2f686d51a7ef4a0d1d09) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Make Typescript peer dependency optional + reduce required version to ^5

- Updated dependencies [[`f5f89eb`](https://github.com/anza-xyz/kit/commit/f5f89eb8e769d5b6056b2f686d51a7ef4a0d1d09), [`189de37`](https://github.com/anza-xyz/kit/commit/189de37f76bcb273986d750fd6ed6541f711103b)]:
    - @solana/codecs-numbers@5.4.0
    - @solana/codecs-strings@5.4.0
    - @solana/nominal-types@5.4.0
    - @solana/codecs-core@5.4.0
    - @solana/addresses@5.4.0
    - @solana/errors@5.4.0

## 5.3.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@5.3.0
    - @solana/codecs-core@5.3.0
    - @solana/codecs-numbers@5.3.0
    - @solana/codecs-strings@5.3.0
    - @solana/errors@5.3.0
    - @solana/nominal-types@5.3.0

## 5.2.0

### Patch Changes

- Updated dependencies [[`b80b092`](https://github.com/anza-xyz/kit/commit/b80b09239762262116cb70b43271ad98a2f716b5), [`c391a44`](https://github.com/anza-xyz/kit/commit/c391a44eebd26707165991f8837f4d40fa988288), [`109c78e`](https://github.com/anza-xyz/kit/commit/109c78e8972857323558ca913706a95cdb70c549)]:
    - @solana/errors@5.2.0
    - @solana/codecs-core@5.2.0
    - @solana/codecs-numbers@5.2.0
    - @solana/codecs-strings@5.2.0
    - @solana/addresses@5.2.0
    - @solana/nominal-types@5.2.0

## 5.1.0

### Patch Changes

- Updated dependencies [[`becf5f6`](https://github.com/anza-xyz/kit/commit/becf5f63f1b97d43109b2488c7cd0806ce6329f4), [`d7f5a0c`](https://github.com/anza-xyz/kit/commit/d7f5a0c046f0a2f2836554fa671364de0b512e97), [`32214f5`](https://github.com/anza-xyz/kit/commit/32214f57cfb79fb2566e773acec71635bac641df), [`32b13a8`](https://github.com/anza-xyz/kit/commit/32b13a8973fe0645af1f87f0068c289730b4062c)]:
    - @solana/errors@5.1.0
    - @solana/codecs-strings@5.1.0
    - @solana/addresses@5.1.0
    - @solana/codecs-core@5.1.0
    - @solana/codecs-numbers@5.1.0
    - @solana/nominal-types@5.1.0

## 5.0.0

### Major Changes

- [#974](https://github.com/anza-xyz/kit/pull/974) [`0fed638`](https://github.com/anza-xyz/kit/commit/0fed6389886639a48b44a09e129ac1b264c44389) Thanks [@joncinque](https://github.com/joncinque)! - `BorshIoErrors` from the RPC no longer contain an `encodedData` property. This property used to hold the underlying error from the serialization library used on the server. This message was always subject to changes in the version of that library, or changes in the choice of library itself. New versions of the server no longer throw the underlying error, so for consistency it has been removed everywhere in Kit.

### Patch Changes

- Updated dependencies [[`0fed638`](https://github.com/anza-xyz/kit/commit/0fed6389886639a48b44a09e129ac1b264c44389)]:
    - @solana/errors@5.0.0
    - @solana/addresses@5.0.0
    - @solana/codecs-core@5.0.0
    - @solana/codecs-numbers@5.0.0
    - @solana/codecs-strings@5.0.0
    - @solana/nominal-types@5.0.0

## 4.0.0

### Major Changes

- [#550](https://github.com/anza-xyz/kit/pull/550) [`ce7f91c`](https://github.com/anza-xyz/kit/commit/ce7f91c522118bd929f69f581d2d48e90d18c99a) Thanks [@steveluscher](https://github.com/steveluscher)! - Removed `rentEpoch` from the `AccountInfoBase` type. This property is no longer relevant post SIMD-215. Developers whose applications rely on this property being numeric should either eliminate it or hardcode it to `18_446_744_073_709_551_615n`.

### Patch Changes

- Updated dependencies [[`5408f52`](https://github.com/anza-xyz/kit/commit/5408f524ae22293cb7b497310440019be5a98c55), [`cb11699`](https://github.com/anza-xyz/kit/commit/cb11699d77536e5901c62d32e43c671b044e4aa1), [`9fa8465`](https://github.com/anza-xyz/kit/commit/9fa8465bf0f264f5a9181c805a0d85cb1ecc2768), [`22f18d0`](https://github.com/anza-xyz/kit/commit/22f18d0ce8950b26eaa897b146bfe8c1a025b3bb), [`c87cada`](https://github.com/anza-xyz/kit/commit/c87cada3ddf0a8c5fa27ed7122b901b17392c2df)]:
    - @solana/errors@4.0.0
    - @solana/codecs-core@4.0.0
    - @solana/addresses@4.0.0
    - @solana/codecs-numbers@4.0.0
    - @solana/codecs-strings@4.0.0
    - @solana/nominal-types@4.0.0

## 3.0.0

### Patch Changes

- Updated dependencies [[`6a183bf`](https://github.com/anza-xyz/kit/commit/6a183bf9e9d672e2d42f3aecc589a9e54d01cb1a), [`23d2fa1`](https://github.com/anza-xyz/kit/commit/23d2fa14cbd5197473eca94a1ac6c5abf221b052), [`9feba85`](https://github.com/anza-xyz/kit/commit/9feba8557b64dd3199cd88af2c17b7ccd5d18fec), [`01f159a`](https://github.com/anza-xyz/kit/commit/01f159a436d7a29479aa1a1877c9b4c77da1170f), [`98eabac`](https://github.com/anza-xyz/kit/commit/98eabac905759fc6809eaabb412a5846e3a773f0)]:
    - @solana/errors@3.0.0
    - @solana/codecs-core@3.0.0
    - @solana/addresses@3.0.0
    - @solana/codecs-numbers@3.0.0
    - @solana/codecs-strings@3.0.0
    - @solana/nominal-types@3.0.0

## 2.3.0

### Patch Changes

- Updated dependencies [[`363e3cc`](https://github.com/anza-xyz/kit/commit/363e3cc45db77a731bab1435b925fe0ad0af01df), [`eeac21d`](https://github.com/anza-xyz/kit/commit/eeac21d5fe4d8fb3ed3addee87872679ee37b4c4), [`93609aa`](https://github.com/anza-xyz/kit/commit/93609aa31dbd83086d0debd41aa2f8e9a0809761), [`b7dfe03`](https://github.com/anza-xyz/kit/commit/b7dfe033a8e929d7a598d8bfea546e9ef4207639)]:
    - @solana/errors@2.3.0
    - @solana/addresses@2.3.0
    - @solana/codecs-core@2.3.0
    - @solana/codecs-numbers@2.3.0
    - @solana/codecs-strings@2.3.0
    - @solana/nominal-types@2.3.0

## 2.2.1

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@2.2.1
    - @solana/codecs-core@2.2.1
    - @solana/codecs-numbers@2.2.1
    - @solana/codecs-strings@2.2.1
    - @solana/errors@2.2.1
    - @solana/nominal-types@2.2.1

## 2.2.0

### Patch Changes

- Updated dependencies [[`85925d6`](https://github.com/anza-xyz/kit/commit/85925d64308e91b59fb748c75e4b414012eb4893), [`85925d6`](https://github.com/anza-xyz/kit/commit/85925d64308e91b59fb748c75e4b414012eb4893)]:
    - @solana/nominal-types@2.2.0
    - @solana/addresses@2.2.0
    - @solana/codecs-core@2.2.0
    - @solana/codecs-numbers@2.2.0
    - @solana/codecs-strings@2.2.0
    - @solana/errors@2.2.0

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

- [#433](https://github.com/anza-xyz/kit/pull/433) [`41b679c`](https://github.com/anza-xyz/kit/commit/41b679c2646029c9c7f005de55fba687e3c89e8a) Thanks [@steveluscher](https://github.com/steveluscher)! - Corrected a misspelling of `readonlyIndexes` in the `AddressLookupTable` type. This fixes the return type of the `getTransaction` RPC call.

- [#236](https://github.com/anza-xyz/kit/pull/236) [`ca1d4ec`](https://github.com/anza-xyz/kit/commit/ca1d4ec7ddd641ca813f79f8ca06d225f29419e2) Thanks [@steveluscher](https://github.com/steveluscher)! - The minimum TypeScript version is now 5.3.3

- Updated dependencies [[`36a9dee`](https://github.com/anza-xyz/kit/commit/36a9dee4e6cbd72020dc74777fe394130b9a5f46), [`ca1d4ec`](https://github.com/anza-xyz/kit/commit/ca1d4ec7ddd641ca813f79f8ca06d225f29419e2)]:
    - @solana/codecs-numbers@2.1.1
    - @solana/codecs-strings@2.1.1
    - @solana/nominal-types@2.1.1
    - @solana/codecs-core@2.1.1
    - @solana/addresses@2.1.1
    - @solana/errors@2.1.1

## 2.1.0

### Patch Changes

- [`9b179dc`](https://github.com/anza-xyz/kit/commit/9b179dc6b7c7e6e4d51481a396567f17665abbc3) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add missing `space` attribute to `AccountInfoBase` and `BaseAccount`

- [#153](https://github.com/anza-xyz/kit/pull/153) [`400f4d5`](https://github.com/anza-xyz/kit/commit/400f4d5673286a197561033bba63bac9a433cc6a) Thanks [@steveluscher](https://github.com/steveluscher)! - The values of the `rewardType` property have been corrected. They previously were specified as having a lowercase initial character.

- Updated dependencies [[`1adf435`](https://github.com/anza-xyz/kit/commit/1adf435cfc724303f64e509a6fda144ec8f5019d), [`0c577eb`](https://github.com/anza-xyz/kit/commit/0c577eb03fa5db8b817f209d52a19a36976c7c12), [`c7b7dd9`](https://github.com/anza-xyz/kit/commit/c7b7dd99aca878d2450760c214dbea593ddbadc0), [`5af7f20`](https://github.com/anza-xyz/kit/commit/5af7f2013135a79893a0f190a905c6dd077ac38c), [`704d8a2`](https://github.com/anza-xyz/kit/commit/704d8a220592a5a472bd7726013814b50c991f5b)]:
    - @solana/addresses@2.1.0
    - @solana/codecs-core@2.1.0
    - @solana/codecs-numbers@2.1.0
    - @solana/codecs-strings@2.1.0
    - @solana/errors@2.1.0

## 2.0.0

### Patch Changes

- [#2434](https://github.com/solana-labs/solana-web3.js/pull/2434) [`31916ae`](https://github.com/solana-labs/solana-web3.js/commit/31916ae5d4fb29f239c63252a59745e33a6979ea) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Renamed `mapCodec` to `transformCodec`

- [#3467](https://github.com/solana-labs/solana-web3.js/pull/3467) [`3834d82`](https://github.com/solana-labs/solana-web3.js/commit/3834d82eb1dd150f261612d742c3105194689c13) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Remove `U64` and `I64` types in favour of `bigint`

- [#2413](https://github.com/solana-labs/solana-web3.js/pull/2413) [`002cc38`](https://github.com/solana-labs/solana-web3.js/commit/002cc38a99cd4c91c7ce9023e1b4fb28f7e10832) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Removed `getStringCodec` in favour of `fixCodecSize` and `addCodecSizePrefix`

    The `getStringCodec` function now always returns a `VariableSizeCodec` that uses as many bytes as necessary to encode and/or decode strings. In order to fix or prefix the size of a `getStringCodec`, you may now use the `fixCodecSize` or `prefixCodecSide` accordingly. Here are some examples:

    ```ts
    // Before.
    getStringCodec({ size: 'variable' }); // Variable.
    getStringCodec({ encoding: getUtf8Codec(), size: 'variable' }); // Variable (equivalent).
    getStringCodec({ size: 5 }); // Fixed.
    getStringCodec({ encoding: getUtf8Codec(), size: 5 }); // Fixed (equivalent).
    getStringCodec(); // Prefixed.
    getStringCodec({ encoding: getUtf8Codec(), size: getU32Codec() }); // Prefixed (equivalent).

    // After.
    getUtf8Codec(); // Variable.
    fixCodecSize(getUtf8Codec(), 5); // Fixed.
    addCodecSizePrefix(getUtf8Codec(), getU32Codec()); // Prefixed.
    ```

- [#3456](https://github.com/solana-labs/solana-web3.js/pull/3456) [`0245265`](https://github.com/solana-labs/solana-web3.js/commit/024526554fa0145e31e62a0d47f1eea556a30e71) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Remove `UnsafeBeyond2Pow53Minus1` type suffixes

- [#3541](https://github.com/solana-labs/solana-web3.js/pull/3541) [`135dc5a`](https://github.com/solana-labs/solana-web3.js/commit/135dc5ad43f286380a4c3a689668016f0d7945f4) Thanks [@steveluscher](https://github.com/steveluscher)! - Drop the Release Candidate label and publish `@solana/web3.js` at version 2.0.0

- [#3134](https://github.com/solana-labs/solana-web3.js/pull/3134) [`38faba0`](https://github.com/solana-labs/solana-web3.js/commit/38faba05fab479ddbd95d0e211744d203f8aa823) Thanks [@buffalojoec](https://github.com/buffalojoec)! - Change unix timestamp type to bigint with an unsafe label

- [#2866](https://github.com/solana-labs/solana-web3.js/pull/2866) [`73bd5a9`](https://github.com/solana-labs/solana-web3.js/commit/73bd5a9e0b32846cd5d76f2d2d1b21661eab0677) Thanks [@steveluscher](https://github.com/steveluscher)! - The `TransactionInstruction` RPC type now has `stackHeight`

- [#2411](https://github.com/solana-labs/solana-web3.js/pull/2411) [`2e5af9f`](https://github.com/solana-labs/solana-web3.js/commit/2e5af9f1a9410f15108863342b48225fdf9a0c83) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Renamed `fixCodec` to `fixCodecSize`

- [#2606](https://github.com/solana-labs/solana-web3.js/pull/2606) [`367b8ad`](https://github.com/solana-labs/solana-web3.js/commit/367b8ad0cce55a916abfb0125f36b6e844333b2b) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Use commonjs package type

- [#3137](https://github.com/solana-labs/solana-web3.js/pull/3137) [`fd72c2e`](https://github.com/solana-labs/solana-web3.js/commit/fd72c2ed1edad488318fa5d3e285f04852f4210a) Thanks [@mcintyre94](https://github.com/mcintyre94)! - The build is now compatible with the Vercel Edge runtime and Cloudflare Workers through the addition of `edge-light` and `workerd` to the package exports.

- Updated dependencies [[`9370133`](https://github.com/solana-labs/solana-web3.js/commit/9370133e414bfa863517248d97905449e9a867eb), [`31916ae`](https://github.com/solana-labs/solana-web3.js/commit/31916ae5d4fb29f239c63252a59745e33a6979ea), [`a548de2`](https://github.com/solana-labs/solana-web3.js/commit/a548de2ebe3cf7289fd126933c4c395c885c3224), [`292487d`](https://github.com/solana-labs/solana-web3.js/commit/292487da00ee57350e8faf49ccf961203aed6403), [`ff4aff6`](https://github.com/solana-labs/solana-web3.js/commit/ff4aff61c05c0ae5bfb62d35353d9527588b39b6), [`89f399d`](https://github.com/solana-labs/solana-web3.js/commit/89f399d474abac463b1daaa864c88305d7b8c21f), [`3bf31e7`](https://github.com/solana-labs/solana-web3.js/commit/3bf31e7b7918cb60cd9f5f4476909d81257cdfd7), [`ebb03cd`](https://github.com/solana-labs/solana-web3.js/commit/ebb03cd8270027db957d4cecc7d2374d468d4ccb), [`002cc38`](https://github.com/solana-labs/solana-web3.js/commit/002cc38a99cd4c91c7ce9023e1b4fb28f7e10832), [`ce1be3f`](https://github.com/solana-labs/solana-web3.js/commit/ce1be3fe37ea9b744fd836f3d6c2c8e5e31efd77), [`82cf07f`](https://github.com/solana-labs/solana-web3.js/commit/82cf07f4e905f6b056e70a0463a94222c3e7cadd), [`2d54650`](https://github.com/solana-labs/solana-web3.js/commit/2d5465018d8060eceb00efbf4f718df26d145199), [`135dc5a`](https://github.com/solana-labs/solana-web3.js/commit/135dc5ad43f286380a4c3a689668016f0d7945f4), [`bef9604`](https://github.com/solana-labs/solana-web3.js/commit/bef960435eb2303395bfa76e44f84d3348c5722d), [`7e86583`](https://github.com/solana-labs/solana-web3.js/commit/7e86583da68695076ec62033f3fe078b3890f026), [`4f19842`](https://github.com/solana-labs/solana-web3.js/commit/4f198423997d28d927f982333d268e19940656df), [`677a9c4`](https://github.com/solana-labs/solana-web3.js/commit/677a9c4eb88a8ac6a9ede8d82f367c5ac8d69ff4), [`38faba0`](https://github.com/solana-labs/solana-web3.js/commit/38faba05fab479ddbd95d0e211744d203f8aa823), [`2e5af9f`](https://github.com/solana-labs/solana-web3.js/commit/2e5af9f1a9410f15108863342b48225fdf9a0c83), [`2798061`](https://github.com/solana-labs/solana-web3.js/commit/27980617e4f8d34dbc7b6da4507e4bca68a68090), [`be36bab`](https://github.com/solana-labs/solana-web3.js/commit/be36babd752b1c987a2f53b4ff83ac8c045a3418), [`288029a`](https://github.com/solana-labs/solana-web3.js/commit/288029a55a5eeb863b6df960027a59214ffc37f1), [`4ae78f5`](https://github.com/solana-labs/solana-web3.js/commit/4ae78f5cdddd6772b25351beb813483d4e52cea6), [`478443f`](https://github.com/solana-labs/solana-web3.js/commit/478443fedac06678f12e8ac285aa7c7fcf503ee8), [`367b8ad`](https://github.com/solana-labs/solana-web3.js/commit/367b8ad0cce55a916abfb0125f36b6e844333b2b), [`fd72c2e`](https://github.com/solana-labs/solana-web3.js/commit/fd72c2ed1edad488318fa5d3e285f04852f4210a), [`125fc15`](https://github.com/solana-labs/solana-web3.js/commit/125fc1540cfbc0a4afdba5aabac0884c750e58c1)]:
    - @solana/errors@2.0.0
    - @solana/codecs-strings@2.0.0
    - @solana/codecs-core@2.0.0
    - @solana/addresses@2.0.0
    - @solana/codecs-numbers@2.0.0

## 2.0.0-rc.4

### Patch Changes

- Updated dependencies [[`2798061`](https://github.com/solana-labs/solana-web3.js/commit/27980617e4f8d34dbc7b6da4507e4bca68a68090)]:
    - @solana/errors@2.0.0-rc.4
    - @solana/addresses@2.0.0-rc.4
    - @solana/codecs-core@2.0.0-rc.4
    - @solana/codecs-numbers@2.0.0-rc.4
    - @solana/codecs-strings@2.0.0-rc.4

## 2.0.0-rc.3

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@2.0.0-rc.3
    - @solana/codecs-core@2.0.0-rc.3
    - @solana/codecs-numbers@2.0.0-rc.3
    - @solana/codecs-strings@2.0.0-rc.3
    - @solana/errors@2.0.0-rc.3

## 2.0.0-rc.2

### Patch Changes

- [#3467](https://github.com/solana-labs/solana-web3.js/pull/3467) [`3834d82`](https://github.com/solana-labs/solana-web3.js/commit/3834d82eb1dd150f261612d742c3105194689c13) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Remove `U64` and `I64` types in favour of `bigint`

- [#3456](https://github.com/solana-labs/solana-web3.js/pull/3456) [`0245265`](https://github.com/solana-labs/solana-web3.js/commit/024526554fa0145e31e62a0d47f1eea556a30e71) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Remove `UnsafeBeyond2Pow53Minus1` type suffixes

- [#3134](https://github.com/solana-labs/solana-web3.js/pull/3134) [`38faba0`](https://github.com/solana-labs/solana-web3.js/commit/38faba05fab479ddbd95d0e211744d203f8aa823) Thanks [@buffalojoec](https://github.com/buffalojoec)! - Change unix timestamp type to bigint with an unsafe label

- [#3137](https://github.com/solana-labs/solana-web3.js/pull/3137) [`fd72c2e`](https://github.com/solana-labs/solana-web3.js/commit/fd72c2ed1edad488318fa5d3e285f04852f4210a) Thanks [@mcintyre94](https://github.com/mcintyre94)! - The build is now compatible with the Vercel Edge runtime and Cloudflare Workers through the addition of `edge-light` and `workerd` to the package exports.

- Updated dependencies [[`292487d`](https://github.com/solana-labs/solana-web3.js/commit/292487da00ee57350e8faf49ccf961203aed6403), [`38faba0`](https://github.com/solana-labs/solana-web3.js/commit/38faba05fab479ddbd95d0e211744d203f8aa823), [`fd72c2e`](https://github.com/solana-labs/solana-web3.js/commit/fd72c2ed1edad488318fa5d3e285f04852f4210a)]:
    - @solana/addresses@2.0.0-rc.2
    - @solana/errors@2.0.0-rc.2
    - @solana/codecs-numbers@2.0.0-rc.2
    - @solana/codecs-strings@2.0.0-rc.2
    - @solana/codecs-core@2.0.0-rc.2

## 2.0.0-rc.1

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@2.0.0-rc.1
    - @solana/codecs-core@2.0.0-rc.1
    - @solana/codecs-numbers@2.0.0-rc.1
    - @solana/codecs-strings@2.0.0-rc.1
    - @solana/errors@2.0.0-rc.1

## 2.0.0-rc.0

### Patch Changes

- Updated dependencies [[`677a9c4`](https://github.com/solana-labs/solana-web3.js/commit/677a9c4eb88a8ac6a9ede8d82f367c5ac8d69ff4)]:
    - @solana/errors@2.0.0-rc.0
    - @solana/addresses@2.0.0-rc.0
    - @solana/codecs-core@2.0.0-rc.0
    - @solana/codecs-numbers@2.0.0-rc.0
    - @solana/codecs-strings@2.0.0-rc.0

## 2.0.0-preview.4

### Patch Changes

- [#2866](https://github.com/solana-labs/solana-web3.js/pull/2866) [`73bd5a9`](https://github.com/solana-labs/solana-web3.js/commit/73bd5a9e0b32846cd5d76f2d2d1b21661eab0677) Thanks [@steveluscher](https://github.com/steveluscher)! - The `TransactionInstruction` RPC type now has `stackHeight`

- [#2606](https://github.com/solana-labs/solana-web3.js/pull/2606) [`367b8ad`](https://github.com/solana-labs/solana-web3.js/commit/367b8ad0cce55a916abfb0125f36b6e844333b2b) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Use commonjs package type

- Updated dependencies [[`3bf31e7`](https://github.com/solana-labs/solana-web3.js/commit/3bf31e7b7918cb60cd9f5f4476909d81257cdfd7), [`4f19842`](https://github.com/solana-labs/solana-web3.js/commit/4f198423997d28d927f982333d268e19940656df), [`be36bab`](https://github.com/solana-labs/solana-web3.js/commit/be36babd752b1c987a2f53b4ff83ac8c045a3418), [`367b8ad`](https://github.com/solana-labs/solana-web3.js/commit/367b8ad0cce55a916abfb0125f36b6e844333b2b)]:
    - @solana/codecs-strings@2.0.0-preview.4
    - @solana/errors@2.0.0-preview.4
    - @solana/codecs-numbers@2.0.0-preview.4
    - @solana/codecs-core@2.0.0-preview.4
    - @solana/addresses@2.0.0-preview.4

## 2.0.0-preview.3

### Patch Changes

- [#2434](https://github.com/solana-labs/solana-web3.js/pull/2434) [`31916ae`](https://github.com/solana-labs/solana-web3.js/commit/31916ae5d4fb29f239c63252a59745e33a6979ea) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Renamed `mapCodec` to `transformCodec`

- [#2413](https://github.com/solana-labs/solana-web3.js/pull/2413) [`002cc38`](https://github.com/solana-labs/solana-web3.js/commit/002cc38a99cd4c91c7ce9023e1b4fb28f7e10832) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Removed `getStringCodec` in favour of `fixCodecSize` and `addCodecSizePrefix`

    The `getStringCodec` function now always returns a `VariableSizeCodec` that uses as many bytes as necessary to encode and/or decode strings. In order to fix or prefix the size of a `getStringCodec`, you may now use the `fixCodecSize` or `prefixCodecSide` accordingly. Here are some examples:

    ```ts
    // Before.
    getStringCodec({ size: 'variable' }); // Variable.
    getStringCodec({ encoding: getUtf8Codec(), size: 'variable' }); // Variable (equivalent).
    getStringCodec({ size: 5 }); // Fixed.
    getStringCodec({ encoding: getUtf8Codec(), size: 5 }); // Fixed (equivalent).
    getStringCodec(); // Prefixed.
    getStringCodec({ encoding: getUtf8Codec(), size: getU32Codec() }); // Prefixed (equivalent).

    // After.
    getUtf8Codec(); // Variable.
    fixCodecSize(getUtf8Codec(), 5); // Fixed.
    addCodecSizePrefix(getUtf8Codec(), getU32Codec()); // Prefixed.
    ```

- [#2411](https://github.com/solana-labs/solana-web3.js/pull/2411) [`2e5af9f`](https://github.com/solana-labs/solana-web3.js/commit/2e5af9f1a9410f15108863342b48225fdf9a0c83) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Renamed `fixCodec` to `fixCodecSize`

- Updated dependencies [[`9370133`](https://github.com/solana-labs/solana-web3.js/commit/9370133e414bfa863517248d97905449e9a867eb), [`31916ae`](https://github.com/solana-labs/solana-web3.js/commit/31916ae5d4fb29f239c63252a59745e33a6979ea), [`a548de2`](https://github.com/solana-labs/solana-web3.js/commit/a548de2ebe3cf7289fd126933c4c395c885c3224), [`ff4aff6`](https://github.com/solana-labs/solana-web3.js/commit/ff4aff61c05c0ae5bfb62d35353d9527588b39b6), [`89f399d`](https://github.com/solana-labs/solana-web3.js/commit/89f399d474abac463b1daaa864c88305d7b8c21f), [`ebb03cd`](https://github.com/solana-labs/solana-web3.js/commit/ebb03cd8270027db957d4cecc7d2374d468d4ccb), [`002cc38`](https://github.com/solana-labs/solana-web3.js/commit/002cc38a99cd4c91c7ce9023e1b4fb28f7e10832), [`ce1be3f`](https://github.com/solana-labs/solana-web3.js/commit/ce1be3fe37ea9b744fd836f3d6c2c8e5e31efd77), [`82cf07f`](https://github.com/solana-labs/solana-web3.js/commit/82cf07f4e905f6b056e70a0463a94222c3e7cadd), [`2d54650`](https://github.com/solana-labs/solana-web3.js/commit/2d5465018d8060eceb00efbf4f718df26d145199), [`bef9604`](https://github.com/solana-labs/solana-web3.js/commit/bef960435eb2303395bfa76e44f84d3348c5722d), [`7e86583`](https://github.com/solana-labs/solana-web3.js/commit/7e86583da68695076ec62033f3fe078b3890f026), [`2e5af9f`](https://github.com/solana-labs/solana-web3.js/commit/2e5af9f1a9410f15108863342b48225fdf9a0c83), [`288029a`](https://github.com/solana-labs/solana-web3.js/commit/288029a55a5eeb863b6df960027a59214ffc37f1), [`4ae78f5`](https://github.com/solana-labs/solana-web3.js/commit/4ae78f5cdddd6772b25351beb813483d4e52cea6), [`478443f`](https://github.com/solana-labs/solana-web3.js/commit/478443fedac06678f12e8ac285aa7c7fcf503ee8), [`125fc15`](https://github.com/solana-labs/solana-web3.js/commit/125fc1540cfbc0a4afdba5aabac0884c750e58c1)]:
    - @solana/errors@2.0.0-preview.3
    - @solana/codecs-strings@2.0.0-preview.3
    - @solana/codecs-core@2.0.0-preview.3
    - @solana/addresses@2.0.0-preview.3
    - @solana/codecs-numbers@2.0.0-preview.3

## 2.0.0-preview.2

### Patch Changes

- The first Technology Preview of `@solana/web3.js` 2.0 was [released at the Breakpoint conference](https://www.youtube.com/watch?v=JUJtAPhES5g) in November 2023. Based on your feedback, we want to get a second version of it into your hands now with some changes, bug fixes, and new features.

    To install the second Technology Preview:

    ```shell
    npm install --save @solana/web3.js@tp2
    ```

    Most notably, this release integrates with the new JavaScript client generator for on-chain programs. Instruction creators and account decoders can now be autogenerated for any program, including your own! Read more [here](https://github.com/solana-program/create-solana-program), and check out the growing list of autogenerated core programs [here](https://www.npmjs.com/search?q=%40solana-program).

    Try a demo of Technology Preview 2 in your browser at https://sola.na/web3tp2demo.
    - Renamed `Base58EncodedAddress` to `Address` (#1814) [63683a4bc](https://github.com/solana-labs/solana-web3.js/commit/63683a4bc)
    - Renamed `Ed25519Signature` and `TransactionSignature` to `SignatureBytes` and `Signature` (#1815) [205c09268](https://github.com/solana-labs/solana-web3.js/commit/205c09268)
    - Fixed return type of `getSignaturesForAddress` (#1821) [36c7263bd](https://github.com/solana-labs/solana-web3.js/commit/36c7263bd)
    - `signTransaction` now asserts that the transaction is fully signed; added `partiallySignTransaction` that does not (#1820) [7d54c2dad](https://github.com/solana-labs/solana-web3.js/commit/7d54c2dad)
    - The `@solana/webcrypto-ed25519-polyfill` now sets the `crypto` global in Node [17a54d24a](https://github.com/solana-labs/solana-web3.js/commit/17a54d24a)
    - Added `assertIsBlockhashLifetimeTransaction` that asserts transaction has a blockhash lifetime (#1908) [ae94ca38d](https://github.com/solana-labs/solana-web3.js/commit/ae94ca38d)
    - Added a `createPrivateKeyFromBytes` helper (#1913) [85b7dfe13](https://github.com/solana-labs/solana-web3.js/commit/85b7dfe13)
    - Added `@solana/accounts`; types and helper methods for representing, fetching and decoding Solana accounts (#1855) [e1ca3966e](https://github.com/solana-labs/solana-web3.js/commit/e1ca3966e)
    - Export the TransactionError type (#1964) [4c009bf5b](https://github.com/solana-labs/solana-web3.js/commit/4c009bf5b)
    - Export all RPC method XApi types from `@solana/rpc-core` (#1965) [ed98b3d9c](https://github.com/solana-labs/solana-web3.js/commit/ed98b3d9c)
    - Added a generic `createJsonRpcApi` function for custom APIs [1e2106f21](https://github.com/solana-labs/solana-web3.js/commit/1e2106f21)
    - Added a generic `createJsonRpcSubscriptionsApi` function for custom APIs [ae3f1f087](https://github.com/solana-labs/solana-web3.js/commit/ae3f1f087)
    - RPC commitment now defaults to `confirmed` when not explicitly specified [cb7702ca5](https://github.com/solana-labs/solana-web3.js/commit/cb7702ca5)
    - Added `ClusterUrl` types and handlers (#2084) [61f7ba0](https://github.com/solana-labs/solana-web3.js/commit/61f7ba0)
    - RPC transports can now be cluster-specific, ie. `RpcDevnet<TRpcMethods>` & `RpcSubscriptionsDevnet<TRpcMethods>` (#2053) [e58bb22](https://github.com/solana-labs/solana-web3.js/commit/e58bb22), (#2056) [cbf8f38](https://github.com/solana-labs/solana-web3.js/commit/cbf8f38)
    - RPC APIs can now be cluster-specific, ie. `SolanaRpcMethodsDevnet` (#2054) [5175d8a](https://github.com/solana-labs/solana-web3.js/commit/5175d8a)
    - Added cluster-level RPC support for `@solana/web3.js` (#2055) [5a6335d](https://github.com/solana-labs/solana-web3.js/commit/5a6335d), (#2058) [0e03ca9](https://github.com/solana-labs/solana-web3.js/commit/0e03ca9)
    - Added `@solana/signers`; an abstraction layer over signing messages and transactions in Solana (#1710) [7c29a1e](https://github.com/solana-labs/solana-web3.js/commit/7c29a1e)
    - Updated codec such that only one instance of `Uint8Array` is created when encoding data. This allows `Encoders` to set data at different offsets and therefore enables non-linear serialization (#1865) [7800e3b](https://github.com/solana-labs/solana-web3.js/commit/7800e3b)
    - Added `FixedSize*` and `VariableSize*` type variants for `Codecs`, `Encoders` and `Decoders` (#1883) [5e58d5c](https://github.com/solana-labs/solana-web3.js/commit/5e58d5c)
    - Repaired some inaccurate RPC method signatures (#2137) [bb65ba9](https://github.com/solana-labs/solana-web3.js/commit/bb65ba9)
    - Renamed transaction/airdrop sender factories with the ‘Factory’ suffix (#2130) [2d1d49c](https://github.com/solana-labs/solana-web3.js/commit/2d1d49c5467e5cb13871067c3dc0f9c87f007b9f)
    - All code now throws coded exceptions defined in `@solana/errors` which can be refined using `isSolanaError()` and decoded in production using `npx @solana/errors decode` (#2160) [3524f2c](https://github.com/solana-labs/solana-web3.js/commit/3524f2c583dbc663cf6dcb73a01b0beed6cfd136), (#2161) [94944b](https://github.com/solana-labs/solana-web3.js/commit/94944b65b9d957ca95653d66dc1f4805f1a36740), (#2213) [8541c2e](https://github.com/solana-labs/solana-web3.js/commit/8541c2ef860535514fa39c4b9a6a75276417ffaa), (#2220) [c9b2705](https://github.com/solana-labs/solana-web3.js/commit/c9b2705318724bbccb05efdb1ddc088dd82921b2), (#2207) [75a18e3](https://github.com/solana-labs/solana-web3.js/commit/75a18e30524078ea1e8c07133fd6c75fad357db3), (#2224) [613053d](https://github.com/solana-labs/solana-web3.js/commit/613053deab85e5a8703e241ab138ec51cc54885a), (#2226) [94fee67](https://github.com/solana-labs/solana-web3.js/commit/94fee67560faae1f41aeddb2e7c3d0d9078ab851), (#2228) [483c674](https://github.com/solana-labs/solana-web3.js/commit/483c674a8b19f146c7dba5f1eb64182f01fdcdc4), (#2235) [803b2d8](https://github.com/solana-labs/solana-web3.js/commit/803b2d88e9e39cecf18f03b2130507dea7230423), (#2236) [cf9c20c](https://github.com/solana-labs/solana-web3.js/commit/cf9c20ceed7186f5af704ee646344c42d4ec0084), (#2242) [9084fdd](https://github.com/solana-labs/solana-web3.js/commit/9084fddec79eebb9c00c70738e43b4bfb01bf352), (#2245) [e374ac6](https://github.com/solana-labs/solana-web3.js/commit/e374ac67ad48a121470d125a1d08485b8b529b2b), (#2186) [546263e](https://github.com/solana-labs/solana-web3.js/commit/546263e251c8a7b08949b01d0d51fa2398dc7fff), (#2187) [bea19d2](https://github.com/solana-labs/solana-web3.js/commit/bea19d209ea6b02351c21a878200f87da1e9b4be), (#2188) [2e0ae95](https://github.com/solana-labs/solana-web3.js/commit/2e0ae95ffc2738ae047249c7f64c46a95e9573d1), (#2189) [7712fc3](https://github.com/solana-labs/solana-web3.js/commit/7712fc32ef33bfe7f235d85d3ba2308ba6884143), (#2190) [7d67615](https://github.com/solana-labs/solana-web3.js/commit/7d67615ac1ae771810dfc544ecc17d664a0fc11d), (#2191) [0ba8f21](https://github.com/solana-labs/solana-web3.js/commit/0ba8f216d962d61e0f653404c4a9289e59712cc2), (#2192) [91a360d](https://github.com/solana-labs/solana-web3.js/commit/91a360daf5c66ac0f1bae7347298f25ae89329b2), (#2202) [a71a2db](https://github.com/solana-labs/solana-web3.js/commit/a71a2db4c35136c8650b56985bbd33c5413e1bbd), (#2286) [52a5d3d](https://github.com/solana-labs/solana-web3.js/commit/52a5d3db60e702ccf77b4d17b8a3fd388e6e8584), and more
    - You can now supply a custom Undici dispatcher for use with the `fetch` API when creating an RPC transport in Node (#2178) [a2fc5a3](https://github.com/solana-labs/solana-web3.js/commit/a2fc5a3fda252cccc6ee62f2f7163d1578a20113)
    - Added functions to assert a value is an `IInstructionWithAccounts` and IInstructionWithData` (#2212) [07c30c1](https://github.com/solana-labs/solana-web3.js/commit/07c30c14c7d5efd6121290db62fa40371f108778)
    - Added a function to assert an instruction is for a given program (#2234) [fb655dd](https://github.com/solana-labs/solana-web3.js/commit/fb655ddd217e4c4f55c5c8a81a08177e20ef5431)
    - You can now create an RPC using only a URL (#2238) [cd0b6c6](https://github.com/solana-labs/solana-web3.js/commit/cd0b6c616ded7d1fdee33e33d3e44ce9bce48cef), (#2239) [fc11993](https://github.com/solana-labs/solana-web3.js/commit/fc119937ade7e46f487c99f254ff5a874e524c2c)
    - You can now resize codec with the `resizeCodec` helper (#2293) [606de63](https://github.com/solana-labs/solana-web3.js/commit/606de638e21eebd0535806dee445e6d046cfb074)
    - You can now skip bytes while writing byte buffers using the `offsetCodec` helper (#2294) [09d8cc8](https://github.com/solana-labs/solana-web3.js/commit/09d8cc815d133d70da0db93c9a0c0092e0d9a929)
    - You can now now pad the beginning or end of byte buffers using the `padLeftCodec` and `padRightCodec` helpers (#2314) [f9509c7](https://github.com/solana-labs/solana-web3.js/commit/f9509c77dd6ec92357edbbe18acbb76c5a33e4b2)
    - Added a new `@solana/sysvars` package for fetching, decoding, and building transactions with sysvar accounts (#2041)

- Updated dependencies [[`0546a8c`](https://github.com/solana-labs/solana-web3.js/commit/0546a8ce95b6852324d58bb32ac31480506193a7)]:
    - @solana/addresses@2.0.0-preview.2
    - @solana/codecs-numbers@2.0.0-preview.2
    - @solana/codecs-strings@2.0.0-preview.2
    - @solana/errors@2.0.0-preview.2
