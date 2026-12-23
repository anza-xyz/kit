# @solana/rpc-api

## 8.8.0

### Patch Changes

- [#2258](https://github.com/anza-xyz/kit/pull/2258) [`68a7650`](https://github.com/anza-xyz/kit/commit/68a76502621c7a18106eef1395e23440fef681d2) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Fix RPC request and response types that disagreed with what the server accepts and returns:
  
  - The `commitment` option of `getBlock` and `blockNotifications` was typed as `Omit<Commitment, 'processed'>`, which accepted any string. It now only accepts `'confirmed'` or `'finalized'`.
  - `getTransaction` no longer accepts `commitment: 'processed'` or `maxSupportedTransactionVersion: 'legacy'`. The server rejects both with an invalid params error.
  - In versioned `jsonParsed` transactions returned by `getBlock` and `blockNotifications`, the `source` of each account key can now be `'lookupTable'` as well as `'transaction'`.
- Updated dependencies [[`b827601`](https://github.com/anza-xyz/kit/commit/b827601e681b9dec316ec03c5b18eb5180bcfc4d), [`eebc608`](https://github.com/anza-xyz/kit/commit/eebc60887f8531c53d9e4016eeb99661e5939e61), [`68a7650`](https://github.com/anza-xyz/kit/commit/68a76502621c7a18106eef1395e23440fef681d2), [`f905808`](https://github.com/anza-xyz/kit/commit/f905808ae3f546c877caf2b45e64d915356cba04)]:
  - @solana/errors@8.8.0
  - @solana/transaction-messages@8.8.0
  - @solana/transactions@8.8.0
  - @solana/codecs-core@8.8.0
  - @solana/rpc-types@8.8.0
  - @solana/addresses@8.8.0
  - @solana/codecs-strings@8.8.0
  - @solana/keys@8.8.0
  - @solana/rpc-spec@8.8.0
  - @solana/rpc-transformers@8.8.0
  - @solana/rpc-parsed-types@8.8.0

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

- [#2243](https://github.com/anza-xyz/kit/pull/2243) [`7394ae1`](https://github.com/anza-xyz/kit/commit/7394ae152f5eea6a021dcd009aaa22b95a0645fd) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add request options defined by the Solana RPC spec:
  
  - `dataSlice` is now accepted by `getAccountInfo` and `getMultipleAccounts` when no `encoding` is given, and by `accountNotifications` and `programNotifications` for every encoding except `jsonParsed`.
  - `sortResults` on `getProgramAccounts` and `getLargestAccounts`. Pass `false` to let the server skip sorting.
  - `minContextSlot` on `getStakeMinimumDelegation`, `getBlocks`, and `getBlocksWithLimit`.
  - `commitment` and `minContextSlot` on `getSignatureStatuses`. Its server default commitment is `processed`, and the `createSolanaRpc*()` helpers do not apply their default commitment to it.
  - `recentBlockhash` on `requestAirdrop`.
  - `signatureNotifications` accepts a non-literal `boolean` for `enableReceivedNotification`, typing its notifications as either kind.

- [#2164](https://github.com/anza-xyz/kit/pull/2164) [`cbc8883`](https://github.com/anza-xyz/kit/commit/cbc8883746e09db4e15839971bfb02a9f2fd9c0f) Thanks [@mobydih](https://github.com/mobydih)! - Add the `keyByVoteAccount` option to `getLeaderSchedule` for RPC nodes that support returning schedules keyed by vote account address. The `identity` filter continues to select a validator identity.

- [#2226](https://github.com/anza-xyz/kit/pull/2226) [`b514a42`](https://github.com/anza-xyz/kit/commit/b514a420ca453e4a77fadf63882f9618420b6dbb) Thanks [@amilz](https://github.com/amilz)! - Add the optional `loadedAccountsDataSize` field to transaction meta returned by `getTransaction`, `getBlock`, `getTransactionsForAddress` and `blockNotifications`, and to the GraphQL `TransactionMeta` type. It reports the number of bytes of account data the runtime actually loaded while executing the transaction, and is kept as a `number`. Agave v5.0 and later send it; older validators, older ledger data and `transactionDetails: 'accounts'` responses omit it.

- [#2159](https://github.com/anza-xyz/kit/pull/2159) [`9d43aee`](https://github.com/anza-xyz/kit/commit/9d43aee32db9ee83cf6ec80c279f44ccb2baa207) Thanks [@amilz](https://github.com/amilz)! - Add `innerInstructionsEncoding` to the `simulateTransaction` config. Set it to `'json'` to receive every inner instruction in compiled form (`programIdIndex`, `accounts`, `data`) instead of the default `'jsonParsed'` output. Supported by Agave 4.5+ (anza-xyz/agave#16165); older nodes ignore the option and return `jsonParsed` inner instructions, so the response type remains `TransactionForFullMetaInnerInstructionsParsed | TransactionForFullMetaInnerInstructionsUnparsed`.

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
- Updated dependencies [[`637dcb6`](https://github.com/anza-xyz/kit/commit/637dcb622b980d33bd19e496aa6e781ec0791b70), [`2bab931`](https://github.com/anza-xyz/kit/commit/2bab931b3de1cc2bf56f9b422d9c7f479cdbf123), [`a175a26`](https://github.com/anza-xyz/kit/commit/a175a266268823c2363c3d17fc8b87fc1499e772), [`05b2eb2`](https://github.com/anza-xyz/kit/commit/05b2eb2f10292a0ebec03a1227e7651b24196596), [`3591224`](https://github.com/anza-xyz/kit/commit/3591224073f145f9c4dc1ef72691f18b7724c3fd), [`8d2bf60`](https://github.com/anza-xyz/kit/commit/8d2bf603d7d93c405d8e7a09b20dc0368198059c), [`7afb7b7`](https://github.com/anza-xyz/kit/commit/7afb7b7e41ee1eb4adb58f5c4874da64240a6bab), [`4625b5a`](https://github.com/anza-xyz/kit/commit/4625b5a1a172a0b5f7a0d5424e866f545c208e42), [`1f03c3c`](https://github.com/anza-xyz/kit/commit/1f03c3cbaeae0ae1a6cc0f3fc915e290a7eff6c7), [`0c4e92c`](https://github.com/anza-xyz/kit/commit/0c4e92c5d1e0339521721809efe82fac2a40d330), [`b514a42`](https://github.com/anza-xyz/kit/commit/b514a420ca453e4a77fadf63882f9618420b6dbb), [`ba1d993`](https://github.com/anza-xyz/kit/commit/ba1d9937430aace66f341d3bb13253d2200bcd5b), [`1cd198a`](https://github.com/anza-xyz/kit/commit/1cd198a7d72cd27b95ad0bd74072e666569458b8), [`494caaf`](https://github.com/anza-xyz/kit/commit/494caafc122bf2bb1c363182551f7b9107f3e0f4), [`f255414`](https://github.com/anza-xyz/kit/commit/f2554140a89b54f9a193209382a1bb6c0168b75b)]:
  - @solana/errors@8.7.0
  - @solana/rpc-types@8.7.0
  - @solana/transactions@8.7.0
  - @solana/rpc-transformers@8.7.0
  - @solana/codecs-core@8.7.0
  - @solana/addresses@8.7.0
  - @solana/codecs-strings@8.7.0
  - @solana/keys@8.7.0
  - @solana/rpc-spec@8.7.0
  - @solana/transaction-messages@8.7.0
  - @solana/rpc-parsed-types@8.7.0

## 8.6.0

### Patch Changes

- Updated dependencies [[`905b19a`](https://github.com/anza-xyz/kit/commit/905b19aaf26796ed8fc646e1a58fb17bd957ebf9), [`c1d1fc8`](https://github.com/anza-xyz/kit/commit/c1d1fc82b427fbc70a103f1e1d09251a4b15fcee), [`22ef182`](https://github.com/anza-xyz/kit/commit/22ef1823c6f2d6569504204835e45b619aa636d5), [`f7e4ad2`](https://github.com/anza-xyz/kit/commit/f7e4ad2ecab6f385f5da06b4c1c89aabc9887947), [`84ab269`](https://github.com/anza-xyz/kit/commit/84ab269da6a5d14038d914d2af23709e4bc6d3b2)]:
  - @solana/transaction-messages@8.6.0
  - @solana/codecs-core@8.6.0
  - @solana/errors@8.6.0
  - @solana/transactions@8.6.0
  - @solana/addresses@8.6.0
  - @solana/codecs-strings@8.6.0
  - @solana/keys@8.6.0
  - @solana/rpc-types@8.6.0
  - @solana/rpc-spec@8.6.0
  - @solana/rpc-transformers@8.6.0
  - @solana/rpc-parsed-types@8.6.0

## 8.5.0

### Patch Changes

- Updated dependencies [[`0be380e`](https://github.com/anza-xyz/kit/commit/0be380e33ff5af9c072810124c79a052f7ad30ed), [`e59ed8b`](https://github.com/anza-xyz/kit/commit/e59ed8b9f4a397ee3b353978b2ff71f1e6cea7ea), [`7ea5132`](https://github.com/anza-xyz/kit/commit/7ea51329ccc1854ad8d691f6a511f994690f9fa7), [`cfe1d62`](https://github.com/anza-xyz/kit/commit/cfe1d62742842b0838408b8ee3c8d5f8748d6ba9), [`abfded6`](https://github.com/anza-xyz/kit/commit/abfded6bb882389ac75a795a0bee404a749acf3c), [`de1c63f`](https://github.com/anza-xyz/kit/commit/de1c63fb02528ed75428713c8f608a8133883afd), [`f47f025`](https://github.com/anza-xyz/kit/commit/f47f02596549058e2c23b077a2e981157dba4297)]:
  - @solana/errors@8.5.0
  - @solana/addresses@8.5.0
  - @solana/codecs-strings@8.5.0
  - @solana/keys@8.5.0
  - @solana/rpc-parsed-types@8.5.0
  - @solana/transaction-messages@8.5.0
  - @solana/rpc-types@8.5.0
  - @solana/codecs-core@8.5.0
  - @solana/rpc-spec@8.5.0
  - @solana/rpc-transformers@8.5.0
  - @solana/transactions@8.5.0

## 8.4.0

### Patch Changes

- Updated dependencies [[`0e76741`](https://github.com/anza-xyz/kit/commit/0e7674140a424560fef7422f085756a570ab93ac), [`5be269c`](https://github.com/anza-xyz/kit/commit/5be269c6ca9de0ab065665d1696bbb097b76c104)]:
  - @solana/errors@8.4.0
  - @solana/transaction-messages@8.4.0
  - @solana/transactions@8.4.0
  - @solana/addresses@8.4.0
  - @solana/codecs-core@8.4.0
  - @solana/codecs-strings@8.4.0
  - @solana/keys@8.4.0
  - @solana/rpc-spec@8.4.0
  - @solana/rpc-transformers@8.4.0
  - @solana/rpc-types@8.4.0
  - @solana/rpc-parsed-types@8.4.0

## 8.3.0

### Minor Changes

- [#2016](https://github.com/anza-xyz/kit/pull/2016) [`1dd83c6`](https://github.com/anza-xyz/kit/commit/1dd83c6f8fba45177054412863a7770c933fae73) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Added support for the `getAgGenesisCert` RPC method, which returns the Alpenglow genesis certificate from nodes that have one

### Patch Changes

- Updated dependencies [[`a5267b3`](https://github.com/anza-xyz/kit/commit/a5267b3df1ddf7a04cb603f68365b097c0bc8b8a), [`7a14614`](https://github.com/anza-xyz/kit/commit/7a1461472722620c8da8e6c6abc1dc748b4bf1f2), [`7a14614`](https://github.com/anza-xyz/kit/commit/7a1461472722620c8da8e6c6abc1dc748b4bf1f2), [`cae725c`](https://github.com/anza-xyz/kit/commit/cae725c3c606e39f521e1f4511607cb2fb3a4888)]:
    - @solana/codecs-core@8.3.0
    - @solana/errors@8.3.0
    - @solana/transaction-messages@8.3.0
    - @solana/addresses@8.3.0
    - @solana/codecs-strings@8.3.0
    - @solana/keys@8.3.0
    - @solana/rpc-types@8.3.0
    - @solana/transactions@8.3.0
    - @solana/rpc-spec@8.3.0
    - @solana/rpc-transformers@8.3.0
    - @solana/rpc-parsed-types@8.3.0

## 8.2.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@8.2.0
    - @solana/codecs-core@8.2.0
    - @solana/codecs-strings@8.2.0
    - @solana/errors@8.2.0
    - @solana/keys@8.2.0
    - @solana/rpc-parsed-types@8.2.0
    - @solana/rpc-spec@8.2.0
    - @solana/rpc-transformers@8.2.0
    - @solana/rpc-types@8.2.0
    - @solana/transaction-messages@8.2.0
    - @solana/transactions@8.2.0

## 8.1.0

### Patch Changes

- Updated dependencies [[`be30e32`](https://github.com/anza-xyz/kit/commit/be30e328304ed055817572fb67712d79454ca12e), [`6852054`](https://github.com/anza-xyz/kit/commit/68520546649225b6594fe1137ff54ab6609c6d06), [`7d56e29`](https://github.com/anza-xyz/kit/commit/7d56e29bcd5f38fb53300e03e039d4d329a9e04f)]:
    - @solana/codecs-core@8.1.0
    - @solana/codecs-strings@8.1.0
    - @solana/transaction-messages@8.1.0
    - @solana/errors@8.1.0
    - @solana/addresses@8.1.0
    - @solana/keys@8.1.0
    - @solana/rpc-types@8.1.0
    - @solana/transactions@8.1.0
    - @solana/rpc-spec@8.1.0
    - @solana/rpc-transformers@8.1.0
    - @solana/rpc-parsed-types@8.1.0

## 8.0.0

### Minor Changes

- [#1951](https://github.com/anza-xyz/kit/pull/1951) [`94adb60`](https://github.com/anza-xyz/kit/commit/94adb60d0c67dc06f67b27bd11d77ed66302c9cb) Thanks [@amilz](https://github.com/amilz)! - Fill in several gaps in transaction v1 (SIMD-0385) support.

    `@solana/transaction-messages` now exports its `v1-transaction-config` module, so `setTransactionMessageConfig`, the `V1TransactionConfig` type and the transaction config bit-mask helpers are importable. Previously the module was built and shipped but omitted from the package index, forcing consumers onto the four single-field setters and to derive the config type by hand.

    The `V1TransactionConfig.computeUnitLimit` docstring incorrectly described the legacy fallback of 200,000 compute units per instruction. On version 1 an unset `computeUnitLimit` resolves to zero and the transaction fails at execution, so the docstring now says so, as does the one for `loadedAccountsDataSizeLimit`.

    `@solana/rpc-types` transaction message types now carry the `transactionConfig` that the server returns for version 1 transactions, so reading a transaction's compute budget no longer requires a cast. Its three `u32` fields are typed and transformed as `number` rather than being upcast to `bigint`, leaving `priorityFee` as the only `Lamports` among them. `@solana/rpc-api` carries the same field on the message shape it uses for the `json` and `jsonParsed` encodings of `getTransaction` and `getTransactionsForAddress`. The same field is exposed on the `TransactionMessage` type in `@solana/rpc-graphql`.

### Patch Changes

- Updated dependencies [[`5d526f7`](https://github.com/anza-xyz/kit/commit/5d526f713789068a93e265da70a9bfafb14b6036), [`34568a9`](https://github.com/anza-xyz/kit/commit/34568a9f70933017284f2203c6aa7d024fe492e6), [`ca01807`](https://github.com/anza-xyz/kit/commit/ca018075c9d33764f9d7760af0147fb83786e9a8), [`94adb60`](https://github.com/anza-xyz/kit/commit/94adb60d0c67dc06f67b27bd11d77ed66302c9cb), [`1b30374`](https://github.com/anza-xyz/kit/commit/1b303745dac8ba87e84dfb8d120ba8642ac66e4b), [`cb09af6`](https://github.com/anza-xyz/kit/commit/cb09af68d23207d3b75974d2f971dacb7f72c0cb)]:
    - @solana/transactions@8.0.0
    - @solana/rpc-transformers@8.0.0
    - @solana/transaction-messages@8.0.0
    - @solana/rpc-types@8.0.0
    - @solana/codecs-core@8.0.0
    - @solana/errors@8.0.0
    - @solana/rpc-parsed-types@8.0.0
    - @solana/addresses@8.0.0
    - @solana/codecs-strings@8.0.0
    - @solana/keys@8.0.0
    - @solana/rpc-spec@8.0.0

## 7.1.1

### Patch Changes

- Updated dependencies [[`90e371b`](https://github.com/anza-xyz/kit/commit/90e371b1058e53e50b2afb2d64c3a565c6a305a0), [`9f8e4d0`](https://github.com/anza-xyz/kit/commit/9f8e4d0660ab2d7aa889cc3dc8efe6039dafcc77), [`1d074ed`](https://github.com/anza-xyz/kit/commit/1d074ed874c9ad8ba03d3498be212956695db34e)]:
    - @solana/rpc-transformers@7.1.1
    - @solana/rpc-spec@7.1.1
    - @solana/codecs-strings@7.1.1
    - @solana/addresses@7.1.1
    - @solana/keys@7.1.1
    - @solana/rpc-types@7.1.1
    - @solana/transaction-messages@7.1.1
    - @solana/transactions@7.1.1
    - @solana/rpc-parsed-types@7.1.1
    - @solana/codecs-core@7.1.1
    - @solana/errors@7.1.1

## 7.1.0

### Minor Changes

- [#1776](https://github.com/anza-xyz/kit/pull/1776) [`c8235ca`](https://github.com/anza-xyz/kit/commit/c8235ca25a093467a24058c188d734725d2cdea0) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add the `getTransactionsForAddress` RPC method type. This method combines address-history discovery and per-transaction fetching into a single query, with server-side filtering, bidirectional sorting, and cursor-based pagination. It will be part of the upcoming solana-rpc spec and is part of the `solana-rpc/superbank` project, and is already available from major RPC providers.

    It supports both `signatures` and `full` (`json`/`jsonParsed`/`base58`/`base64`) response modes. The shared transaction metadata types also gain an optional `meta.costUnits` field, which surfaces on `getTransaction` as well.

### Patch Changes

- [#1919](https://github.com/anza-xyz/kit/pull/1919) [`80b3756`](https://github.com/anza-xyz/kit/commit/80b37562478a7f11f49e99a131b3c35b2a7fbf41) Thanks [@amilz](https://github.com/amilz)! - Stop upcasting token balance `uiAmount` and related numerics to `bigint`

    The response transformer upcasts every JSON integer to a `bigint` unless its keypath appears in an allow-list. Because the upcast only applies to integers, `uiTokenAmount.uiAmount` — an `f64` on the server — arrived as a `bigint` when the balance happened to be a whole number and as a `number` when it was fractional, so its declared type was correct for some values and wrong for others.
    - `uiTokenAmount.uiAmount` is now allow-listed on `getTransaction`, `getBlock`, and `getTransactionsForAddress` token balances.
    - `simulateTransaction` had no token balance keypaths allow-listed at all, so `accountIndex` and `uiTokenAmount.decimals` were upcast there as well. All three are now allow-listed.

    `@solana/rpc-transformers` additionally exports a new `tokenBalancesConfigs` array of token-balance-relative keypaths, alongside the existing `innerInstructionsConfigs` and `messageConfig`.

- [#1917](https://github.com/anza-xyz/kit/pull/1917) [`82c4ceb`](https://github.com/anza-xyz/kit/commit/82c4cebe3b7ed14108de3536812ba423aeea073f) Thanks [@amilz](https://github.com/amilz)! - Stop upcasting transaction `version` to `bigint`

    The response transformer upcasts every JSON integer to a `bigint` unless its keypath appears in an allow-list. `version` was missing from that allow-list on `getTransaction`, `getBlock` transactions, and `getTransactionsForAddress`, so it arrived at runtime as `0n` while still typechecking as `TransactionVersion` (`'legacy' | 0 | 1`).

    A check like `if (transaction.version === 0)` therefore compiled cleanly and was always false, with no compiler error and no runtime error. The keypath is now allow-listed and `version` arrives as a number, matching its declared type.

- Updated dependencies [[`7022c26`](https://github.com/anza-xyz/kit/commit/7022c262ba75bdd243c148c4f0759c2546159b6f), [`80b3756`](https://github.com/anza-xyz/kit/commit/80b37562478a7f11f49e99a131b3c35b2a7fbf41), [`327760c`](https://github.com/anza-xyz/kit/commit/327760c101bf4bebd8602581ad4894aa6ff9c731), [`14a3e5b`](https://github.com/anza-xyz/kit/commit/14a3e5b600e6a034749616fb25f762aed01a7a43)]:
    - @solana/errors@7.1.0
    - @solana/rpc-transformers@7.1.0
    - @solana/transaction-messages@7.1.0
    - @solana/rpc-spec@7.1.0
    - @solana/addresses@7.1.0
    - @solana/codecs-core@7.1.0
    - @solana/codecs-strings@7.1.0
    - @solana/keys@7.1.0
    - @solana/rpc-types@7.1.0
    - @solana/transactions@7.1.0
    - @solana/rpc-parsed-types@7.1.0

## 7.0.0

### Major Changes

- [#1795](https://github.com/anza-xyz/kit/pull/1795) [`8d3bbf1`](https://github.com/anza-xyz/kit/commit/8d3bbf1b471aa153e1d51a995981224778fa2937) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Update RPC and parsed-account types to match Agave 4.1.0, and surface basis-points commission and vote-latency fields as numbers instead of bigints.

    **BREAKING CHANGES**

    **Parsed vote-account commissions and vote latency are now `number` instead of `bigint`.** Agave returns these as small bounded integers (`u16`/`u8`), so kit no longer upcasts them. This affects `blockRevenueCommissionBps`, `inflationRewardsCommissionBps`, and each vote's `latency` on `JsonParsedVoteAccount`.

    ```diff
    - const bps: bigint = voteAccount.inflationRewardsCommissionBps;
    + const bps: number = voteAccount.inflationRewardsCommissionBps;
    ```

    **The parsed rent sysvar is now a union of the current and pre-4.1.0 shapes.** Agave 4.1.0 reshaped the rent sysvar from `{ burnPercent, exemptionThreshold, lamportsPerByteYear }` to `{ lamportsPerByte }`. The type is now a union of both, so consumers must narrow before accessing the legacy fields. Narrow on the presence of `lamportsPerByte` (current) versus `lamportsPerByteYear` (deprecated).

    ```diff
    - const perByteYear = rent.info.lamportsPerByteYear;
    + const perByte = 'lamportsPerByte' in rent.info
    +     ? rent.info.lamportsPerByte
    +     : rent.info.lamportsPerByteYear;
    ```

    **`warmupCooldownRate` on the parsed stake delegation is now optional.** Agave 4.1.0 removed it from the parsed output, so it is only present on accounts fetched from validators running earlier versions. It is marked `@deprecated`.

    Additionally, `getVoteAccounts` now includes an optional `inflationRewardsCommissionBps` field (added by Agave 4.1.0; absent on older validators), and the parsed stake-config account fields (`slashPenalty`, `warmupCooldownRate`) are marked `@deprecated` because the stake config program is no longer recognized by the RPC's JSON parser as of Agave 4.1.0 (such accounts now fall back to annotated base64).

    The GraphQL `SysvarRentAccount` type gains a nullable `lamportsPerByte` field to match the reshaped rent sysvar in Agave 4.1.0. The legacy `burnPercent`, `exemptionThreshold`, and `lamportsPerByteYear` fields are retained (and remain nullable) for validators running earlier versions.

- [#1803](https://github.com/anza-xyz/kit/pull/1803) [`cab6d7e`](https://github.com/anza-xyz/kit/commit/cab6d7ed7bc870ba030c961c131a2cd8c49b6eb4) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Always surface `replacementBlockhash` on the `simulateTransaction` response. Agave v3.x validators unconditionally include this field, setting it to `null` when `replaceRecentBlockhash` was not `true`. The field now lives on the base response type as `TransactionBlockhashLifetime | null`, and is narrowed to a non-`null` `TransactionBlockhashLifetime` only on the overloads where `replaceRecentBlockhash: true`.

    **BREAKING CHANGES**

    **`replacementBlockhash` is now always present on the `simulateTransaction` response.** Previously the field was only present on the type when `replaceRecentBlockhash` was `true`. It is now always present, typed as `TransactionBlockhashLifetime | null`, with `null` indicating that no blockhash was replaced. Code that relied on the field being absent (e.g. to discriminate the response shape) must instead check for `null`.

    ```diff
    const { value } = await rpc.simulateTransaction(tx, { encoding: 'base64' }).send();
    - // `value.replacementBlockhash` was not present on the type
    + // `value.replacementBlockhash` is now `TransactionBlockhashLifetime | null` (null here)
    ```

### Minor Changes

- [#1611](https://github.com/anza-xyz/kit/pull/1611) [`772b82c`](https://github.com/anza-xyz/kit/commit/772b82c4f18c418100560a5010b17e6b40dd7ab3) Thanks [@amilz](https://github.com/amilz)! - Add `@solana/transaction-introspection`, a new package that bridges a `getTransaction` response and the auto-generated `@solana-program/*` `parseXInstruction` clients. Decodes the transaction (`encoding: 'base64'`, `'base58'`, or `'json'`), resolves account indices against static + ALT-loaded addresses, normalizes inner instructions from `meta.innerInstructions`, and exposes `walkInstructions` to enumerate every instruction in display order — each outer instruction followed by its inner instructions — with a `trace` recording its location. Each returned instruction is a `ResolvedInstruction & { trace }` directly usable with `isInstructionForProgram` from `@solana/instructions` and with the auto-generated `identifyXInstruction` / `parseXInstruction` helpers. Supports `legacy`, `v0`, and `v1` compiled transaction messages. Re-exported from `@solana/kit`.

    ```ts
    import { createSolanaRpc, signature } from '@solana/kit';
    import { isInstructionForProgram } from '@solana/instructions';
    import { decodeTransactionFromRpcResponse, walkInstructions } from '@solana/transaction-introspection';
    import { identifyTokenInstruction, TOKEN_PROGRAM_ADDRESS, TokenInstruction } from '@solana-program/token';

    const rpc = createSolanaRpc('https://api.mainnet-beta.solana.com');
    const rpcTx = await rpc
        .getTransaction(signature(txid), {
            commitment: 'confirmed',
            encoding: 'base64',
            maxSupportedTransactionVersion: 0,
        })
        .send();
    if (!rpcTx) throw new Error(`Transaction ${txid} not found`);

    const { compiledMessage, loadedAddresses } = decodeTransactionFromRpcResponse(rpcTx);

    for (const ix of walkInstructions({ compiledMessage, loadedAddresses, meta: rpcTx.meta })) {
        if (!isInstructionForProgram(ix, TOKEN_PROGRAM_ADDRESS)) continue;
        if (identifyTokenInstruction(ix) === TokenInstruction.SyncNative) {
            console.log('SyncNative found at', ix.trace);
        }
    }
    ```

    `@solana/rpc-api` now exports the non-null `getTransaction` response shapes as named types (`GetTransactionApiResponseBase58`, `GetTransactionApiResponseBase64`, `GetTransactionApiResponseJson`, `GetTransactionApiResponseJsonParsed`), which `decodeTransactionFromRpcResponse` accepts as inputs. `@solana/errors` gains `SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_INSTRUCTION_ACCOUNT_INDEX_OUT_OF_RANGE` plus a new `TRANSACTION_INTROSPECTION` domain (`SOLANA_ERROR__TRANSACTION_INTROSPECTION__CANNOT_DECODE_JSON_PARSED_TRANSACTION`, `SOLANA_ERROR__TRANSACTION_INTROSPECTION__UNRECOGNIZED_GET_TRANSACTION_RESPONSE`).

### Patch Changes

- Updated dependencies [[`3014977`](https://github.com/anza-xyz/kit/commit/30149771475d45b6cfff1c4aacd16c8f7256e256), [`772b82c`](https://github.com/anza-xyz/kit/commit/772b82c4f18c418100560a5010b17e6b40dd7ab3), [`4a22021`](https://github.com/anza-xyz/kit/commit/4a2202157e489cb7c0215deea89e8cab40a4762a), [`a6783e0`](https://github.com/anza-xyz/kit/commit/a6783e00efea2c4af27eaced9fa4af6996e5bc2d), [`e193711`](https://github.com/anza-xyz/kit/commit/e1937110a3eb300e184b10732f82ccfefe9c2a3f), [`069d56d`](https://github.com/anza-xyz/kit/commit/069d56d69226f755412b282c22818cbc90f2db4f), [`8d3bbf1`](https://github.com/anza-xyz/kit/commit/8d3bbf1b471aa153e1d51a995981224778fa2937), [`2c47363`](https://github.com/anza-xyz/kit/commit/2c47363f8add9d16aa3a7e6181344e167d27997c)]:
    - @solana/errors@7.0.0
    - @solana/rpc-transformers@7.0.0
    - @solana/rpc-spec@7.0.0
    - @solana/rpc-parsed-types@7.0.0
    - @solana/rpc-types@7.0.0
    - @solana/addresses@7.0.0
    - @solana/codecs-core@7.0.0
    - @solana/codecs-strings@7.0.0
    - @solana/keys@7.0.0
    - @solana/transaction-messages@7.0.0
    - @solana/transactions@7.0.0

## 6.10.0

### Minor Changes

- [#1660](https://github.com/anza-xyz/kit/pull/1660) [`0d5aa7f`](https://github.com/anza-xyz/kit/commit/0d5aa7f23e3dbc42f974484e1212cdca737b8e91) Thanks [@kh0ra](https://github.com/kh0ra)! - Add the optional `transactionIndex` field to each element of the `getSignaturesForAddress` response. Agave 4.0 (anza-xyz/agave#9683) included the 0 based transaction index inside the block alongside each returned signature. The field is omitted by older RPC servers, so the new property is optional and existing call sites continue to compile without modification.

- [#1658](https://github.com/anza-xyz/kit/pull/1658) [`d655bef`](https://github.com/anza-xyz/kit/commit/d655bef59c7ed6c8150802951a0d2d1b0c6b472c) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Added the `clientId` field to the `getClusterNodes` response type, exposing the name of the validator client software advertised by each node. Also marked the `tpu` and `tpuForwards` fields as `@deprecated` in favor of their QUIC equivalents (`tpuQuic` and `tpuForwardsQuic`); validators may report the UDP fields as `null`.

### Patch Changes

- Updated dependencies [[`5e1644d`](https://github.com/anza-xyz/kit/commit/5e1644db15cfe6828d382041e10bf7e58bd7f825), [`c318d7f`](https://github.com/anza-xyz/kit/commit/c318d7f2e16fec92859503af41102792be01cece), [`460557b`](https://github.com/anza-xyz/kit/commit/460557b9f706f22aa384cb175deeb45c30081166), [`93191af`](https://github.com/anza-xyz/kit/commit/93191af2fd088cd1c56cbed65b2ba1acd2a49ff6), [`40e0848`](https://github.com/anza-xyz/kit/commit/40e084878ca49f37f38065c8b2f64f1b62454f36), [`47a785b`](https://github.com/anza-xyz/kit/commit/47a785bdb47f89443cccb69151650974d0f57f65), [`6b499ee`](https://github.com/anza-xyz/kit/commit/6b499ee38a3f695951a8505f23964839fd308b3d), [`74b8d3d`](https://github.com/anza-xyz/kit/commit/74b8d3d5166b4857ab722eae0ec5e2843e480a4b)]:
    - @solana/rpc-spec@6.10.0
    - @solana/errors@6.10.0
    - @solana/rpc-types@6.10.0
    - @solana/addresses@6.10.0
    - @solana/codecs-core@6.10.0
    - @solana/codecs-strings@6.10.0
    - @solana/keys@6.10.0
    - @solana/rpc-transformers@6.10.0
    - @solana/transaction-messages@6.10.0
    - @solana/transactions@6.10.0
    - @solana/rpc-parsed-types@6.10.0

## 6.9.0

### Minor Changes

- [#1544](https://github.com/anza-xyz/kit/pull/1544) [`e82e03e`](https://github.com/anza-xyz/kit/commit/e82e03eb0e982db74f96d11b9aa8fefb4f0038c3) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Update RPC types for Agave v3.x validator compatibility.

    **`@solana/rpc-parsed-types`**: `JsonParsedVoteAccount` now includes `blockRevenueCollector`, `blockRevenueCommissionBps`, `blsPubkeyCompressed`, `inflationRewardsCollector`, `inflationRewardsCommissionBps`, `pendingDelegatorRewards`, and a `latency` field on each vote entry.

    **`@solana/rpc-api`**: `SimulateTransactionApiResponseBase` now includes `fee`, `loadedAddresses`, `preBalances`, `postBalances`, `preTokenBalances`, and `postTokenBalances`.

    **`@solana/errors`**: `RpcSimulateTransactionResult` updated with the same new fields.

    **Note on `replacementBlockhash`**: Agave v3.x validators now always return `replacementBlockhash` in `simulateTransaction` responses (as `null` when `replaceRecentBlockhash` is not set). Kit's types still model this field as conditionally present based on config. A future breaking change will move it to the base response type as `TransactionBlockhashLifetime | null` to match v3.x behavior. Consumers using v3.x validators may see this field at runtime even when Kit's types don't surface it.

    **Note on Agave v3.x validator behavior**: Validators running Agave v3.x no longer return a dedicated `TRANSACTION_SIGNATURE_VERIFICATION_FAILURE` RPC error for invalid signatures in `simulateTransaction` or `sendTransaction`. Instead, `simulateTransaction` returns a result with `err: "SignatureFailure"`, and `sendTransaction` returns a preflight failure with the signature error as the cause. This is a validator-level change and does not affect Kit's API surface.

- [#1562](https://github.com/anza-xyz/kit/pull/1562) [`096c48e`](https://github.com/anza-xyz/kit/commit/096c48e6771ad7ea833cb4ca51206b7cc827a3d7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Bump the TypeScript peer dependency floor from `>=5.0.0` to `>=5.4.0`.

### Patch Changes

- Updated dependencies [[`92126f4`](https://github.com/anza-xyz/kit/commit/92126f438afff8b7521f827cf0e92b1d2cd69c55), [`a5ef97b`](https://github.com/anza-xyz/kit/commit/a5ef97b17fe747de1e2bee0189ed44e20c0f6c40), [`e82e03e`](https://github.com/anza-xyz/kit/commit/e82e03eb0e982db74f96d11b9aa8fefb4f0038c3), [`096c48e`](https://github.com/anza-xyz/kit/commit/096c48e6771ad7ea833cb4ca51206b7cc827a3d7), [`0e8fd3f`](https://github.com/anza-xyz/kit/commit/0e8fd3f62b2cdb8e5082700096ce011883a60578)]:
    - @solana/errors@6.9.0
    - @solana/rpc-parsed-types@6.9.0
    - @solana/addresses@6.9.0
    - @solana/codecs-core@6.9.0
    - @solana/codecs-strings@6.9.0
    - @solana/keys@6.9.0
    - @solana/rpc-spec@6.9.0
    - @solana/rpc-transformers@6.9.0
    - @solana/rpc-types@6.9.0
    - @solana/transaction-messages@6.9.0
    - @solana/transactions@6.9.0

## 6.8.0

### Patch Changes

- [#1532](https://github.com/anza-xyz/kit/pull/1532) [`667a0f0`](https://github.com/anza-xyz/kit/commit/667a0f059f5432244ab2cf8a23a22f53c7a36b4b) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Update the TypeScript peer dependency from `^5.0.0` to `>=5.0.0` to allow TypeScript 6 and above.

- Updated dependencies [[`d79f8d1`](https://github.com/anza-xyz/kit/commit/d79f8d115065557194db9604f3a0bfef7d37a2b6), [`667a0f0`](https://github.com/anza-xyz/kit/commit/667a0f059f5432244ab2cf8a23a22f53c7a36b4b), [`fdfcb6c`](https://github.com/anza-xyz/kit/commit/fdfcb6cbf439eb55e07ad7d59372347bd816d6d3), [`43bc570`](https://github.com/anza-xyz/kit/commit/43bc570a5b51a9fda75abc1f0f818728ca3cd439), [`ffb7665`](https://github.com/anza-xyz/kit/commit/ffb76652f6b887eb5020c3584f1d827a1098dccc)]:
    - @solana/keys@6.8.0
    - @solana/addresses@6.8.0
    - @solana/codecs-core@6.8.0
    - @solana/codecs-strings@6.8.0
    - @solana/errors@6.8.0
    - @solana/rpc-parsed-types@6.8.0
    - @solana/rpc-spec@6.8.0
    - @solana/rpc-transformers@6.8.0
    - @solana/rpc-types@6.8.0
    - @solana/transaction-messages@6.8.0
    - @solana/transactions@6.8.0

## 6.7.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@6.7.0
    - @solana/codecs-core@6.7.0
    - @solana/codecs-strings@6.7.0
    - @solana/errors@6.7.0
    - @solana/keys@6.7.0
    - @solana/rpc-parsed-types@6.7.0
    - @solana/rpc-spec@6.7.0
    - @solana/rpc-transformers@6.7.0
    - @solana/rpc-types@6.7.0
    - @solana/transaction-messages@6.7.0
    - @solana/transactions@6.7.0

## 6.6.0

### Patch Changes

- Updated dependencies [[`742ffca`](https://github.com/anza-xyz/kit/commit/742ffcaf5304f702334e1f0b2a14cf208ae0ee5f), [`7f02d23`](https://github.com/anza-xyz/kit/commit/7f02d23948cc09e3f0bc70931d845569f1cb38ad)]:
    - @solana/transactions@6.6.0
    - @solana/errors@6.6.0
    - @solana/transaction-messages@6.6.0
    - @solana/addresses@6.6.0
    - @solana/codecs-core@6.6.0
    - @solana/codecs-strings@6.6.0
    - @solana/keys@6.6.0
    - @solana/rpc-spec@6.6.0
    - @solana/rpc-transformers@6.6.0
    - @solana/rpc-types@6.6.0
    - @solana/rpc-parsed-types@6.6.0

## 6.5.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@6.5.0
    - @solana/codecs-core@6.5.0
    - @solana/codecs-strings@6.5.0
    - @solana/errors@6.5.0
    - @solana/keys@6.5.0
    - @solana/rpc-parsed-types@6.5.0
    - @solana/rpc-spec@6.5.0
    - @solana/rpc-transformers@6.5.0
    - @solana/rpc-types@6.5.0
    - @solana/transaction-messages@6.5.0
    - @solana/transactions@6.5.0

## 6.4.0

### Patch Changes

- Updated dependencies [[`27c3975`](https://github.com/anza-xyz/kit/commit/27c39755f5185e09a194c0b22eac4286f14c552c), [`084e92e`](https://github.com/anza-xyz/kit/commit/084e92e668d41041c6424d616441557560873888)]:
    - @solana/codecs-core@6.4.0
    - @solana/codecs-strings@6.4.0
    - @solana/transaction-messages@6.4.0
    - @solana/addresses@6.4.0
    - @solana/keys@6.4.0
    - @solana/rpc-types@6.4.0
    - @solana/transactions@6.4.0
    - @solana/rpc-parsed-types@6.4.0
    - @solana/rpc-transformers@6.4.0
    - @solana/errors@6.4.0
    - @solana/rpc-spec@6.4.0

## 6.3.1

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@6.3.1
    - @solana/codecs-core@6.3.1
    - @solana/codecs-strings@6.3.1
    - @solana/errors@6.3.1
    - @solana/keys@6.3.1
    - @solana/rpc-parsed-types@6.3.1
    - @solana/rpc-spec@6.3.1
    - @solana/rpc-transformers@6.3.1
    - @solana/rpc-types@6.3.1
    - @solana/transaction-messages@6.3.1
    - @solana/transactions@6.3.1

## 6.3.0

### Patch Changes

- Updated dependencies [[`f47d5cf`](https://github.com/anza-xyz/kit/commit/f47d5cf30512bbae3233f0ddccae45462af7f309)]:
    - @solana/errors@6.3.0
    - @solana/addresses@6.3.0
    - @solana/codecs-core@6.3.0
    - @solana/codecs-strings@6.3.0
    - @solana/keys@6.3.0
    - @solana/rpc-spec@6.3.0
    - @solana/rpc-transformers@6.3.0
    - @solana/rpc-types@6.3.0
    - @solana/transaction-messages@6.3.0
    - @solana/transactions@6.3.0
    - @solana/rpc-parsed-types@6.3.0

## 6.2.0

### Patch Changes

- Updated dependencies [[`0d0be3e`](https://github.com/anza-xyz/kit/commit/0d0be3e18bfbb053b92c4b2d338c5bb0ed414bcc), [`7568a12`](https://github.com/anza-xyz/kit/commit/7568a127e1d1197d2362be464117bc41c82b01ad), [`e33a65f`](https://github.com/anza-xyz/kit/commit/e33a65fd18d52bd2d7a0018ff9a152ff6f43a3b3), [`49c1195`](https://github.com/anza-xyz/kit/commit/49c1195637a8d550b864918e96d9f9681f658bfe)]:
    - @solana/errors@6.2.0
    - @solana/addresses@6.2.0
    - @solana/codecs-core@6.2.0
    - @solana/codecs-strings@6.2.0
    - @solana/keys@6.2.0
    - @solana/rpc-spec@6.2.0
    - @solana/rpc-transformers@6.2.0
    - @solana/rpc-types@6.2.0
    - @solana/transaction-messages@6.2.0
    - @solana/transactions@6.2.0
    - @solana/rpc-parsed-types@6.2.0

## 6.1.0

### Patch Changes

- Updated dependencies [[`3f711e1`](https://github.com/anza-xyz/kit/commit/3f711e16bc38657d5d1ff71cf98e73897ff19ea5), [`215027c`](https://github.com/anza-xyz/kit/commit/215027c49845bd5cbd86d3da396f0c3895283d75)]:
    - @solana/errors@6.1.0
    - @solana/transaction-messages@6.1.0
    - @solana/transactions@6.1.0
    - @solana/addresses@6.1.0
    - @solana/codecs-core@6.1.0
    - @solana/codecs-strings@6.1.0
    - @solana/keys@6.1.0
    - @solana/rpc-spec@6.1.0
    - @solana/rpc-transformers@6.1.0
    - @solana/rpc-types@6.1.0
    - @solana/rpc-parsed-types@6.1.0

## 6.0.1

### Patch Changes

- Updated dependencies [[`2d3296f`](https://github.com/anza-xyz/kit/commit/2d3296f1ea03184455197d0284be73ada999b492), [`a8a57ce`](https://github.com/anza-xyz/kit/commit/a8a57cebc47caa24f6d105c346427baa244fa462)]:
    - @solana/transaction-messages@6.0.1
    - @solana/transactions@6.0.1
    - @solana/addresses@6.0.1
    - @solana/codecs-core@6.0.1
    - @solana/codecs-strings@6.0.1
    - @solana/errors@6.0.1
    - @solana/keys@6.0.1
    - @solana/rpc-parsed-types@6.0.1
    - @solana/rpc-spec@6.0.1
    - @solana/rpc-transformers@6.0.1
    - @solana/rpc-types@6.0.1

## 6.0.0

### Patch Changes

- Updated dependencies [[`f80b6de`](https://github.com/anza-xyz/kit/commit/f80b6de0649ed2df3aa64fdd01215322bb8cc926), [`b82df4c`](https://github.com/anza-xyz/kit/commit/b82df4c98a9f157c030f62735f4427ba095bee6a), [`986a09c`](https://github.com/anza-xyz/kit/commit/986a09c56c38c2a91752972ec258fe790f8620db)]:
    - @solana/transaction-messages@6.0.0
    - @solana/transactions@6.0.0
    - @solana/addresses@6.0.0
    - @solana/codecs-core@6.0.0
    - @solana/codecs-strings@6.0.0
    - @solana/errors@6.0.0
    - @solana/keys@6.0.0
    - @solana/rpc-parsed-types@6.0.0
    - @solana/rpc-spec@6.0.0
    - @solana/rpc-transformers@6.0.0
    - @solana/rpc-types@6.0.0

## 5.5.1

### Patch Changes

- Updated dependencies [[`d957526`](https://github.com/anza-xyz/kit/commit/d9575263c3e563c6951cd35bbc6e65e70a0e6a10)]:
    - @solana/errors@5.5.1
    - @solana/addresses@5.5.1
    - @solana/codecs-core@5.5.1
    - @solana/codecs-strings@5.5.1
    - @solana/keys@5.5.1
    - @solana/rpc-spec@5.5.1
    - @solana/rpc-transformers@5.5.1
    - @solana/rpc-types@5.5.1
    - @solana/transaction-messages@5.5.1
    - @solana/transactions@5.5.1
    - @solana/rpc-parsed-types@5.5.1

## 5.5.0

### Patch Changes

- Updated dependencies [[`b4f5897`](https://github.com/anza-xyz/kit/commit/b4f5897cab50a92f50b6b390ae76d743173c26dd), [`08c9062`](https://github.com/anza-xyz/kit/commit/08c906299409e82a5941e1044fc6d47d633df784), [`ba3f186`](https://github.com/anza-xyz/kit/commit/ba3f1861a9cb53b4c0e7c6d1b92791d8983e001b), [`1cc0a31`](https://github.com/anza-xyz/kit/commit/1cc0a3163cf884a715aef5ba336adfd980dabfa6), [`6af7c15`](https://github.com/anza-xyz/kit/commit/6af7c156a9cd196d0d5ecb374fe696ec659756bf)]:
    - @solana/errors@5.5.0
    - @solana/addresses@5.5.0
    - @solana/codecs-core@5.5.0
    - @solana/codecs-strings@5.5.0
    - @solana/keys@5.5.0
    - @solana/rpc-spec@5.5.0
    - @solana/rpc-transformers@5.5.0
    - @solana/rpc-types@5.5.0
    - @solana/transaction-messages@5.5.0
    - @solana/transactions@5.5.0
    - @solana/rpc-parsed-types@5.5.0

## 5.4.0

### Patch Changes

- [#1187](https://github.com/anza-xyz/kit/pull/1187) [`f5f89eb`](https://github.com/anza-xyz/kit/commit/f5f89eb8e769d5b6056b2f686d51a7ef4a0d1d09) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Make Typescript peer dependency optional + reduce required version to ^5

- Updated dependencies [[`f5f89eb`](https://github.com/anza-xyz/kit/commit/f5f89eb8e769d5b6056b2f686d51a7ef4a0d1d09), [`189de37`](https://github.com/anza-xyz/kit/commit/189de37f76bcb273986d750fd6ed6541f711103b)]:
    - @solana/transaction-messages@5.4.0
    - @solana/rpc-parsed-types@5.4.0
    - @solana/rpc-transformers@5.4.0
    - @solana/codecs-strings@5.4.0
    - @solana/transactions@5.4.0
    - @solana/codecs-core@5.4.0
    - @solana/addresses@5.4.0
    - @solana/rpc-types@5.4.0
    - @solana/rpc-spec@5.4.0
    - @solana/errors@5.4.0
    - @solana/keys@5.4.0

## 5.3.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@5.3.0
    - @solana/codecs-core@5.3.0
    - @solana/codecs-strings@5.3.0
    - @solana/errors@5.3.0
    - @solana/keys@5.3.0
    - @solana/rpc-parsed-types@5.3.0
    - @solana/rpc-spec@5.3.0
    - @solana/rpc-transformers@5.3.0
    - @solana/rpc-types@5.3.0
    - @solana/transaction-messages@5.3.0
    - @solana/transactions@5.3.0

## 5.2.0

### Patch Changes

- Updated dependencies [[`b80b092`](https://github.com/anza-xyz/kit/commit/b80b09239762262116cb70b43271ad98a2f716b5), [`c391a44`](https://github.com/anza-xyz/kit/commit/c391a44eebd26707165991f8837f4d40fa988288), [`109c78e`](https://github.com/anza-xyz/kit/commit/109c78e8972857323558ca913706a95cdb70c549), [`6dbaf66`](https://github.com/anza-xyz/kit/commit/6dbaf66015198bd912ec0800c1db1fd63b68e7a2)]:
    - @solana/errors@5.2.0
    - @solana/codecs-core@5.2.0
    - @solana/codecs-strings@5.2.0
    - @solana/keys@5.2.0
    - @solana/transaction-messages@5.2.0
    - @solana/transactions@5.2.0
    - @solana/addresses@5.2.0
    - @solana/rpc-spec@5.2.0
    - @solana/rpc-transformers@5.2.0
    - @solana/rpc-types@5.2.0
    - @solana/rpc-parsed-types@5.2.0

## 5.1.0

### Patch Changes

- [#978](https://github.com/anza-xyz/kit/pull/978) [`c97df88`](https://github.com/anza-xyz/kit/commit/c97df8886948b281fff7d6b66429a59a9f7bdfa2) Thanks [@nonergodic](https://github.com/nonergodic)! - Expanded the type of several RPC inputs to accept readonly arrays of values

- Updated dependencies [[`becf5f6`](https://github.com/anza-xyz/kit/commit/becf5f63f1b97d43109b2488c7cd0806ce6329f4), [`d7f5a0c`](https://github.com/anza-xyz/kit/commit/d7f5a0c046f0a2f2836554fa671364de0b512e97), [`32214f5`](https://github.com/anza-xyz/kit/commit/32214f57cfb79fb2566e773acec71635bac641df), [`32b13a8`](https://github.com/anza-xyz/kit/commit/32b13a8973fe0645af1f87f0068c289730b4062c), [`2f7bda8`](https://github.com/anza-xyz/kit/commit/2f7bda81ca8248797957bdf693e812abc90b1951), [`81a0eec`](https://github.com/anza-xyz/kit/commit/81a0eec57d196d4ce6b86897640dcab85c5deafd)]:
    - @solana/errors@5.1.0
    - @solana/codecs-strings@5.1.0
    - @solana/addresses@5.1.0
    - @solana/codecs-core@5.1.0
    - @solana/transactions@5.1.0
    - @solana/transaction-messages@5.1.0
    - @solana/keys@5.1.0
    - @solana/rpc-spec@5.1.0
    - @solana/rpc-transformers@5.1.0
    - @solana/rpc-types@5.1.0
    - @solana/rpc-parsed-types@5.1.0

## 5.0.0

### Patch Changes

- Updated dependencies [[`0fed638`](https://github.com/anza-xyz/kit/commit/0fed6389886639a48b44a09e129ac1b264c44389)]:
    - @solana/rpc-types@5.0.0
    - @solana/errors@5.0.0
    - @solana/rpc-parsed-types@5.0.0
    - @solana/rpc-transformers@5.0.0
    - @solana/transaction-messages@5.0.0
    - @solana/transactions@5.0.0
    - @solana/addresses@5.0.0
    - @solana/codecs-core@5.0.0
    - @solana/codecs-strings@5.0.0
    - @solana/keys@5.0.0
    - @solana/rpc-spec@5.0.0

## 4.0.0

### Patch Changes

- Updated dependencies [[`5408f52`](https://github.com/anza-xyz/kit/commit/5408f524ae22293cb7b497310440019be5a98c55), [`f591dea`](https://github.com/anza-xyz/kit/commit/f591dead4a3d5871fd02460f6301bb4bdf6b508e), [`cb11699`](https://github.com/anza-xyz/kit/commit/cb11699d77536e5901c62d32e43c671b044e4aa1), [`9fa8465`](https://github.com/anza-xyz/kit/commit/9fa8465bf0f264f5a9181c805a0d85cb1ecc2768), [`ce7f91c`](https://github.com/anza-xyz/kit/commit/ce7f91c522118bd929f69f581d2d48e90d18c99a), [`af01f27`](https://github.com/anza-xyz/kit/commit/af01f2770e4b3a94f3ef3360677b27aa08175c1b), [`22f18d0`](https://github.com/anza-xyz/kit/commit/22f18d0ce8950b26eaa897b146bfe8c1a025b3bb), [`c87cada`](https://github.com/anza-xyz/kit/commit/c87cada3ddf0a8c5fa27ed7122b901b17392c2df), [`54d8445`](https://github.com/anza-xyz/kit/commit/54d8445bbef207b6d84da0ea91a1c091251ee013)]:
    - @solana/transactions@4.0.0
    - @solana/errors@4.0.0
    - @solana/keys@4.0.0
    - @solana/transaction-messages@4.0.0
    - @solana/rpc-types@4.0.0
    - @solana/codecs-core@4.0.0
    - @solana/addresses@4.0.0
    - @solana/codecs-strings@4.0.0
    - @solana/rpc-spec@4.0.0
    - @solana/rpc-transformers@4.0.0
    - @solana/rpc-parsed-types@4.0.0

## 3.0.0

### Patch Changes

- Updated dependencies [[`771f8ae`](https://github.com/anza-xyz/kit/commit/771f8aef1f8c096450c6e4ac05b8611150201485), [`6a183bf`](https://github.com/anza-xyz/kit/commit/6a183bf9e9d672e2d42f3aecc589a9e54d01cb1a), [`760fb83`](https://github.com/anza-xyz/kit/commit/760fb8319f6b53fa1baf05f9aa1246cb6c2caceb), [`23d2fa1`](https://github.com/anza-xyz/kit/commit/23d2fa14cbd5197473eca94a1ac6c5abf221b052), [`771f8ae`](https://github.com/anza-xyz/kit/commit/771f8aef1f8c096450c6e4ac05b8611150201485), [`a894d53`](https://github.com/anza-xyz/kit/commit/a894d53192d50b5d2217ada2cb715d71ef4f8f02), [`9feba85`](https://github.com/anza-xyz/kit/commit/9feba8557b64dd3199cd88af2c17b7ccd5d18fec), [`00d66fb`](https://github.com/anza-xyz/kit/commit/00d66fbec15288bb531f7459b6baa48aead1cdc6), [`733605d`](https://github.com/anza-xyz/kit/commit/733605df84ce5f5ffea1e83eea8df74e08789642), [`01f159a`](https://github.com/anza-xyz/kit/commit/01f159a436d7a29479aa1a1877c9b4c77da1170f), [`98eabac`](https://github.com/anza-xyz/kit/commit/98eabac905759fc6809eaabb412a5846e3a773f0), [`0bd053b`](https://github.com/anza-xyz/kit/commit/0bd053bfa40b095d37bea7b7cd695259ba5a9cdc), [`55d6b04`](https://github.com/anza-xyz/kit/commit/55d6b040764f5e32de9c94d1844529855233d845), [`a74ea02`](https://github.com/anza-xyz/kit/commit/a74ea0267bf589fba50bb2ebe72dc4f73da9adcf)]:
    - @solana/transaction-messages@3.0.0
    - @solana/errors@3.0.0
    - @solana/transactions@3.0.0
    - @solana/codecs-core@3.0.0
    - @solana/addresses@3.0.0
    - @solana/codecs-strings@3.0.0
    - @solana/keys@3.0.0
    - @solana/rpc-spec@3.0.0
    - @solana/rpc-transformers@3.0.0
    - @solana/rpc-types@3.0.0
    - @solana/rpc-parsed-types@3.0.0

## 2.3.0

### Patch Changes

- Updated dependencies [[`6ccbf01`](https://github.com/anza-xyz/kit/commit/6ccbf012703fce1cb40388b0f4e1ffaeffea838a), [`53e1336`](https://github.com/anza-xyz/kit/commit/53e1336149878c84048e0fde5c7e7ace6cc1e97f), [`363e3cc`](https://github.com/anza-xyz/kit/commit/363e3cc45db77a731bab1435b925fe0ad0af01df), [`eb61d94`](https://github.com/anza-xyz/kit/commit/eb61d94786e212fc23778d445a94b86d2b1b024f), [`eeac21d`](https://github.com/anza-xyz/kit/commit/eeac21d5fe4d8fb3ed3addee87872679ee37b4c4), [`bbcb913`](https://github.com/anza-xyz/kit/commit/bbcb913839d33abc746f38d6e65e7bfd30cd2ac6), [`93609aa`](https://github.com/anza-xyz/kit/commit/93609aa31dbd83086d0debd41aa2f8e9a0809761), [`304a44f`](https://github.com/anza-xyz/kit/commit/304a44fc68401001af45b1088eea825d8f437677), [`b7dfe03`](https://github.com/anza-xyz/kit/commit/b7dfe033a8e929d7a598d8bfea546e9ef4207639), [`e6c0568`](https://github.com/anza-xyz/kit/commit/e6c0568ef34fdc04075af27eb102851123a02be0), [`810d6ab`](https://github.com/anza-xyz/kit/commit/810d6abafe1b7ea46ed63c491db1f5d6c16397ab)]:
    - @solana/transaction-messages@2.3.0
    - @solana/transactions@2.3.0
    - @solana/errors@2.3.0
    - @solana/rpc-spec@2.3.0
    - @solana/addresses@2.3.0
    - @solana/codecs-core@2.3.0
    - @solana/codecs-strings@2.3.0
    - @solana/keys@2.3.0
    - @solana/rpc-transformers@2.3.0
    - @solana/rpc-types@2.3.0
    - @solana/rpc-parsed-types@2.3.0

## 2.2.1

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@2.2.1
    - @solana/codecs-core@2.2.1
    - @solana/codecs-strings@2.2.1
    - @solana/errors@2.2.1
    - @solana/keys@2.2.1
    - @solana/rpc-parsed-types@2.2.1
    - @solana/rpc-spec@2.2.1
    - @solana/rpc-transformers@2.2.1
    - @solana/rpc-types@2.2.1
    - @solana/transaction-messages@2.2.1
    - @solana/transactions@2.2.1

## 2.2.0

### Patch Changes

- Updated dependencies [[`85925d6`](https://github.com/anza-xyz/kit/commit/85925d64308e91b59fb748c75e4b414012eb4893)]:
    - @solana/addresses@2.2.0
    - @solana/keys@2.2.0
    - @solana/rpc-transformers@2.2.0
    - @solana/rpc-types@2.2.0
    - @solana/transaction-messages@2.2.0
    - @solana/transactions@2.2.0
    - @solana/rpc-parsed-types@2.2.0
    - @solana/codecs-core@2.2.0
    - @solana/codecs-strings@2.2.0
    - @solana/errors@2.2.0
    - @solana/rpc-spec@2.2.0

## 2.1.1

### Patch Changes

- [#236](https://github.com/anza-xyz/kit/pull/236) [`ca1d4ec`](https://github.com/anza-xyz/kit/commit/ca1d4ec7ddd641ca813f79f8ca06d225f29419e2) Thanks [@steveluscher](https://github.com/steveluscher)! - RPC methods that take no parameters no longer rely on having a placeholder `NO_CONFIG` argument. Removing it will save you from wondering why it exists.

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

- Updated dependencies [[`7e7b2ef`](https://github.com/anza-xyz/kit/commit/7e7b2efebfd8de431e4381cc3d3fa117d3228030), [`36a9dee`](https://github.com/anza-xyz/kit/commit/36a9dee4e6cbd72020dc74777fe394130b9a5f46), [`41b679c`](https://github.com/anza-xyz/kit/commit/41b679c2646029c9c7f005de55fba687e3c89e8a), [`41b679c`](https://github.com/anza-xyz/kit/commit/41b679c2646029c9c7f005de55fba687e3c89e8a), [`776e18d`](https://github.com/anza-xyz/kit/commit/776e18d75c759a839608069c61da3f70b775540b), [`ca1d4ec`](https://github.com/anza-xyz/kit/commit/ca1d4ec7ddd641ca813f79f8ca06d225f29419e2)]:
    - @solana/rpc-transformers@2.1.1
    - @solana/transaction-messages@2.1.1
    - @solana/rpc-parsed-types@2.1.1
    - @solana/codecs-strings@2.1.1
    - @solana/transactions@2.1.1
    - @solana/codecs-core@2.1.1
    - @solana/addresses@2.1.1
    - @solana/rpc-types@2.1.1
    - @solana/rpc-spec@2.1.1
    - @solana/errors@2.1.1
    - @solana/keys@2.1.1

## 2.1.0

### Patch Changes

- [#85](https://github.com/anza-xyz/kit/pull/85) [`3c25e7f`](https://github.com/anza-xyz/kit/commit/3c25e7f1a226ec92feaf1b21c702e65032059a42) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Fix accountKeys type in getTransaction JSON parsed

- Updated dependencies [[`1adf435`](https://github.com/anza-xyz/kit/commit/1adf435cfc724303f64e509a6fda144ec8f5019d), [`d1c787c`](https://github.com/anza-xyz/kit/commit/d1c787c447bd134e6a6da8be059c8353f92b2f9a), [`0c577eb`](https://github.com/anza-xyz/kit/commit/0c577eb03fa5db8b817f209d52a19a36976c7c12), [`c7b7dd9`](https://github.com/anza-xyz/kit/commit/c7b7dd99aca878d2450760c214dbea593ddbadc0), [`9b179dc`](https://github.com/anza-xyz/kit/commit/9b179dc6b7c7e6e4d51481a396567f17665abbc3), [`400f4d5`](https://github.com/anza-xyz/kit/commit/400f4d5673286a197561033bba63bac9a433cc6a), [`5af7f20`](https://github.com/anza-xyz/kit/commit/5af7f2013135a79893a0f190a905c6dd077ac38c), [`704d8a2`](https://github.com/anza-xyz/kit/commit/704d8a220592a5a472bd7726013814b50c991f5b)]:
    - @solana/addresses@2.1.0
    - @solana/codecs-core@2.1.0
    - @solana/codecs-strings@2.1.0
    - @solana/errors@2.1.0
    - @solana/keys@2.1.0
    - @solana/rpc-types@2.1.0
    - @solana/transaction-messages@2.1.0
    - @solana/rpc-parsed-types@2.1.0
    - @solana/transactions@2.1.0
    - @solana/rpc-spec@2.1.0
    - @solana/rpc-transformers@2.1.0

## 2.0.0

### Patch Changes

- [#2868](https://github.com/solana-labs/solana-web3.js/pull/2868) [`91fb1f3`](https://github.com/solana-labs/solana-web3.js/commit/91fb1f39bb174cf1e899a21365153a7b3bbf3571) Thanks [@steveluscher](https://github.com/steveluscher)! - The `simulateTransaction` RPC method now accepts an `innerInstructions` param. When `true`, the simulation result will include an array of inner instructions, if any.

- [#2865](https://github.com/solana-labs/solana-web3.js/pull/2865) [`daf9691`](https://github.com/solana-labs/solana-web3.js/commit/daf96918b2e875b60ab733acb0bd3f1b76a46c76) Thanks [@steveluscher](https://github.com/steveluscher)! - Fixed a TypeScript error where the return value of `simulateTransaction` claimed there was an `accounts` property at the top level when it is in fact `value.accounts`

- [#3145](https://github.com/solana-labs/solana-web3.js/pull/3145) [`1c25dd4`](https://github.com/solana-labs/solana-web3.js/commit/1c25dd4069a3a8f5599285c9b0eaeb71a2f897d1) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Rename `RpcResponse` type to `RpcResponseData` to make room for a new `RpcResponse` type

- [#3213](https://github.com/solana-labs/solana-web3.js/pull/3213) [`3fc388f`](https://github.com/solana-labs/solana-web3.js/commit/3fc388f0b40243436a3ecbcd2af27ea8efa683e4) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Clean up SolanaRpcApi: no longer extend RpcApiMethods + remove export

- [#3454](https://github.com/solana-labs/solana-web3.js/pull/3454) [`1fde4b1`](https://github.com/solana-labs/solana-web3.js/commit/1fde4b1d75c4af6d965ca26f6a7c649c6a517deb) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Correct type of replacementBlockhash in simulateTransaction

- [#3456](https://github.com/solana-labs/solana-web3.js/pull/3456) [`0245265`](https://github.com/solana-labs/solana-web3.js/commit/024526554fa0145e31e62a0d47f1eea556a30e71) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Remove `UnsafeBeyond2Pow53Minus1` type suffixes

- [#3150](https://github.com/solana-labs/solana-web3.js/pull/3150) [`a705413`](https://github.com/solana-labs/solana-web3.js/commit/a705413e357fb5c5907c5fc1df17d241bc5c0f76) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Make `RpcApi` use new `RpcRequestTransformer` and `RpcResponseTransformer`

- [#3541](https://github.com/solana-labs/solana-web3.js/pull/3541) [`135dc5a`](https://github.com/solana-labs/solana-web3.js/commit/135dc5ad43f286380a4c3a689668016f0d7945f4) Thanks [@steveluscher](https://github.com/steveluscher)! - Drop the Release Candidate label and publish `@solana/web3.js` at version 2.0.0

- [#3202](https://github.com/solana-labs/solana-web3.js/pull/3202) [`bf07a60`](https://github.com/solana-labs/solana-web3.js/commit/bf07a606768eef7cd37c1dd0e2c0a35fe3b12f24) Thanks [@disco-infinex](https://github.com/disco-infinex)! - PerformanceSample return type field numNonVoteTransaction corrected to numNonVoteTransactions

- [#3161](https://github.com/solana-labs/solana-web3.js/pull/3161) [`9dfca45`](https://github.com/solana-labs/solana-web3.js/commit/9dfca454355819444bad29e48602886428ba4cac) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `getIntegerOverflowRequestTransformer`, `getBigIntDowncastRequestTransformer` and `getTreeWalkerRequestTransformer` helpers

- [#3134](https://github.com/solana-labs/solana-web3.js/pull/3134) [`38faba0`](https://github.com/solana-labs/solana-web3.js/commit/38faba05fab479ddbd95d0e211744d203f8aa823) Thanks [@buffalojoec](https://github.com/buffalojoec)! - Change unix timestamp type to bigint with an unsafe label

- [#2866](https://github.com/solana-labs/solana-web3.js/pull/2866) [`73bd5a9`](https://github.com/solana-labs/solana-web3.js/commit/73bd5a9e0b32846cd5d76f2d2d1b21661eab0677) Thanks [@steveluscher](https://github.com/steveluscher)! - The `TransactionInstruction` RPC type now has `stackHeight`

- [#2411](https://github.com/solana-labs/solana-web3.js/pull/2411) [`2e5af9f`](https://github.com/solana-labs/solana-web3.js/commit/2e5af9f1a9410f15108863342b48225fdf9a0c83) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Renamed `fixCodec` to `fixCodecSize`

- [#3148](https://github.com/solana-labs/solana-web3.js/pull/3148) [`e1cb697`](https://github.com/solana-labs/solana-web3.js/commit/e1cb697d66dc906aa2433965452417e03cf86e13) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Make `RpcTransport` return new `RpcReponse` type instead of parsed JSON data

- [#3201](https://github.com/solana-labs/solana-web3.js/pull/3201) [`02cefa7`](https://github.com/solana-labs/solana-web3.js/commit/02cefa7cc98463e602f78a8acc10d85c37f03481) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Update the response type of the `getClusterNodes` RPC method

- [#2606](https://github.com/solana-labs/solana-web3.js/pull/2606) [`367b8ad`](https://github.com/solana-labs/solana-web3.js/commit/367b8ad0cce55a916abfb0125f36b6e844333b2b) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Use commonjs package type

- [#3137](https://github.com/solana-labs/solana-web3.js/pull/3137) [`fd72c2e`](https://github.com/solana-labs/solana-web3.js/commit/fd72c2ed1edad488318fa5d3e285f04852f4210a) Thanks [@mcintyre94](https://github.com/mcintyre94)! - The build is now compatible with the Vercel Edge runtime and Cloudflare Workers through the addition of `edge-light` and `workerd` to the package exports.

- Updated dependencies [[`9370133`](https://github.com/solana-labs/solana-web3.js/commit/9370133e414bfa863517248d97905449e9a867eb), [`6b43588`](https://github.com/solana-labs/solana-web3.js/commit/6b4358864cb328d1b83f11c94b29f75e1b3d635f), [`31916ae`](https://github.com/solana-labs/solana-web3.js/commit/31916ae5d4fb29f239c63252a59745e33a6979ea), [`a548de2`](https://github.com/solana-labs/solana-web3.js/commit/a548de2ebe3cf7289fd126933c4c395c885c3224), [`292487d`](https://github.com/solana-labs/solana-web3.js/commit/292487da00ee57350e8faf49ccf961203aed6403), [`10b08ac`](https://github.com/solana-labs/solana-web3.js/commit/10b08ac8cdb61aa1412475426cfcaf0eefe32722), [`7d310f6`](https://github.com/solana-labs/solana-web3.js/commit/7d310f6f9cd7d02fca4d6f8e311b857c9dd84e61), [`628177f`](https://github.com/solana-labs/solana-web3.js/commit/628177ffcc1be1c40e0c82d80743b07f695cfe69), [`3834d82`](https://github.com/solana-labs/solana-web3.js/commit/3834d82eb1dd150f261612d742c3105194689c13), [`06dcd86`](https://github.com/solana-labs/solana-web3.js/commit/06dcd86d830e866eb3ee7c47ea1bb99b8205bd1e), [`419c12e`](https://github.com/solana-labs/solana-web3.js/commit/419c12e617435570d0cded6ca6d35370d0060da7), [`45df702`](https://github.com/solana-labs/solana-web3.js/commit/45df7028d872e65759dad86b97cd9d4a9a3a545e), [`9dfca45`](https://github.com/solana-labs/solana-web3.js/commit/9dfca454355819444bad29e48602886428ba4cac), [`3c02c35`](https://github.com/solana-labs/solana-web3.js/commit/3c02c3582f5b87151b7ac1d9cd24b9d20f6945ea), [`1c25dd4`](https://github.com/solana-labs/solana-web3.js/commit/1c25dd4069a3a8f5599285c9b0eaeb71a2f897d1), [`89f399d`](https://github.com/solana-labs/solana-web3.js/commit/89f399d474abac463b1daaa864c88305d7b8c21f), [`3fc388f`](https://github.com/solana-labs/solana-web3.js/commit/3fc388f0b40243436a3ecbcd2af27ea8efa683e4), [`3bf31e7`](https://github.com/solana-labs/solana-web3.js/commit/3bf31e7b7918cb60cd9f5f4476909d81257cdfd7), [`ebb03cd`](https://github.com/solana-labs/solana-web3.js/commit/ebb03cd8270027db957d4cecc7d2374d468d4ccb), [`002cc38`](https://github.com/solana-labs/solana-web3.js/commit/002cc38a99cd4c91c7ce9023e1b4fb28f7e10832), [`4f87d12`](https://github.com/solana-labs/solana-web3.js/commit/4f87d12cf942fbd4f427005d5ac41671ce28a22c), [`29d5113`](https://github.com/solana-labs/solana-web3.js/commit/29d5113b2c6f8c7907127ad992bad1329edbd7e7), [`0245265`](https://github.com/solana-labs/solana-web3.js/commit/024526554fa0145e31e62a0d47f1eea556a30e71), [`ce1be3f`](https://github.com/solana-labs/solana-web3.js/commit/ce1be3fe37ea9b744fd836f3d6c2c8e5e31efd77), [`82cf07f`](https://github.com/solana-labs/solana-web3.js/commit/82cf07f4e905f6b056e70a0463a94222c3e7cadd), [`29821df`](https://github.com/solana-labs/solana-web3.js/commit/29821df246b14eb41dd4606913f44fac40183957), [`2d54650`](https://github.com/solana-labs/solana-web3.js/commit/2d5465018d8060eceb00efbf4f718df26d145199), [`a705413`](https://github.com/solana-labs/solana-web3.js/commit/a705413e357fb5c5907c5fc1df17d241bc5c0f76), [`135dc5a`](https://github.com/solana-labs/solana-web3.js/commit/135dc5ad43f286380a4c3a689668016f0d7945f4), [`bef9604`](https://github.com/solana-labs/solana-web3.js/commit/bef960435eb2303395bfa76e44f84d3348c5722d), [`91076ba`](https://github.com/solana-labs/solana-web3.js/commit/91076ba1884eb72880d1ee964b6800d90afb4460), [`7e86583`](https://github.com/solana-labs/solana-web3.js/commit/7e86583da68695076ec62033f3fe078b3890f026), [`9dfca45`](https://github.com/solana-labs/solana-web3.js/commit/9dfca454355819444bad29e48602886428ba4cac), [`747b9ab`](https://github.com/solana-labs/solana-web3.js/commit/747b9abb90c6baeec73a284d87a324bf3caeab03), [`4f19842`](https://github.com/solana-labs/solana-web3.js/commit/4f198423997d28d927f982333d268e19940656df), [`231a030`](https://github.com/solana-labs/solana-web3.js/commit/231a0303ae5960e783719a8ff1d17a50ff26ad78), [`677a9c4`](https://github.com/solana-labs/solana-web3.js/commit/677a9c4eb88a8ac6a9ede8d82f367c5ac8d69ff4), [`38faba0`](https://github.com/solana-labs/solana-web3.js/commit/38faba05fab479ddbd95d0e211744d203f8aa823), [`73bd5a9`](https://github.com/solana-labs/solana-web3.js/commit/73bd5a9e0b32846cd5d76f2d2d1b21661eab0677), [`2e5af9f`](https://github.com/solana-labs/solana-web3.js/commit/2e5af9f1a9410f15108863342b48225fdf9a0c83), [`e3e82d9`](https://github.com/solana-labs/solana-web3.js/commit/e3e82d909825e958ae234ed18500335a621773bd), [`2798061`](https://github.com/solana-labs/solana-web3.js/commit/27980617e4f8d34dbc7b6da4507e4bca68a68090), [`54d68c4`](https://github.com/solana-labs/solana-web3.js/commit/54d68c482feebf4e62a9896b3badd77dab615941), [`f5660d2`](https://github.com/solana-labs/solana-web3.js/commit/f5660d2eb4d2ee5be8c9cd8e8b58a11de1a799bf), [`be36bab`](https://github.com/solana-labs/solana-web3.js/commit/be36babd752b1c987a2f53b4ff83ac8c045a3418), [`cb49bfa`](https://github.com/solana-labs/solana-web3.js/commit/cb49bfa28f412376a41e758eeda59e7e90983147), [`e1cb697`](https://github.com/solana-labs/solana-web3.js/commit/e1cb697d66dc906aa2433965452417e03cf86e13), [`28ca5d1`](https://github.com/solana-labs/solana-web3.js/commit/28ca5d17d4c574a690a5bf29d4f1fe0ad8f5883c), [`288029a`](https://github.com/solana-labs/solana-web3.js/commit/288029a55a5eeb863b6df960027a59214ffc37f1), [`4ae78f5`](https://github.com/solana-labs/solana-web3.js/commit/4ae78f5cdddd6772b25351beb813483d4e52cea6), [`3d90241`](https://github.com/solana-labs/solana-web3.js/commit/3d902419c1b232fa7145757b9c95976de69790c7), [`478443f`](https://github.com/solana-labs/solana-web3.js/commit/478443fedac06678f12e8ac285aa7c7fcf503ee8), [`367b8ad`](https://github.com/solana-labs/solana-web3.js/commit/367b8ad0cce55a916abfb0125f36b6e844333b2b), [`c801637`](https://github.com/solana-labs/solana-web3.js/commit/c801637bcf94930be832c57817166da2d2fdb1a4), [`fd72c2e`](https://github.com/solana-labs/solana-web3.js/commit/fd72c2ed1edad488318fa5d3e285f04852f4210a), [`6340744`](https://github.com/solana-labs/solana-web3.js/commit/6340744e5cf0ea91ae677f381d5a187638a19597), [`d198638`](https://github.com/solana-labs/solana-web3.js/commit/d19863844cf28c252e6bedd7070e633692d9e46e), [`0158b31`](https://github.com/solana-labs/solana-web3.js/commit/0158b3181ed96996f269f3bff689f76411e460b3), [`db144da`](https://github.com/solana-labs/solana-web3.js/commit/db144da362e3389837b56f97abfb766cc8c847c2), [`f9a8446`](https://github.com/solana-labs/solana-web3.js/commit/f9a84460670a97d4ab6514b28fe0d29c6fac3302), [`125fc15`](https://github.com/solana-labs/solana-web3.js/commit/125fc1540cfbc0a4afdba5aabac0884c750e58c1)]:
    - @solana/errors@2.0.0
    - @solana/rpc-spec@2.0.0
    - @solana/codecs-strings@2.0.0
    - @solana/transactions@2.0.0
    - @solana/codecs-core@2.0.0
    - @solana/addresses@2.0.0
    - @solana/rpc-types@2.0.0
    - @solana/rpc-transformers@2.0.0
    - @solana/keys@2.0.0
    - @solana/transaction-messages@2.0.0
    - @solana/rpc-parsed-types@2.0.0

## 2.0.0-rc.4

### Patch Changes

- Updated dependencies [[`2798061`](https://github.com/solana-labs/solana-web3.js/commit/27980617e4f8d34dbc7b6da4507e4bca68a68090)]:
    - @solana/errors@2.0.0-rc.4
    - @solana/addresses@2.0.0-rc.4
    - @solana/codecs-core@2.0.0-rc.4
    - @solana/codecs-strings@2.0.0-rc.4
    - @solana/keys@2.0.0-rc.4
    - @solana/rpc-spec@2.0.0-rc.4
    - @solana/rpc-transformers@2.0.0-rc.4
    - @solana/rpc-types@2.0.0-rc.4
    - @solana/transaction-messages@2.0.0-rc.4
    - @solana/transactions@2.0.0-rc.4
    - @solana/rpc-parsed-types@2.0.0-rc.4

## 2.0.0-rc.3

### Patch Changes

- Updated dependencies [[`45df702`](https://github.com/solana-labs/solana-web3.js/commit/45df7028d872e65759dad86b97cd9d4a9a3a545e)]:
    - @solana/rpc-spec@2.0.0-rc.3
    - @solana/rpc-transformers@2.0.0-rc.3
    - @solana/addresses@2.0.0-rc.3
    - @solana/codecs-core@2.0.0-rc.3
    - @solana/codecs-strings@2.0.0-rc.3
    - @solana/errors@2.0.0-rc.3
    - @solana/keys@2.0.0-rc.3
    - @solana/rpc-parsed-types@2.0.0-rc.3
    - @solana/rpc-types@2.0.0-rc.3
    - @solana/transaction-messages@2.0.0-rc.3
    - @solana/transactions@2.0.0-rc.3

## 2.0.0-rc.2

### Patch Changes

- [#3145](https://github.com/solana-labs/solana-web3.js/pull/3145) [`1c25dd4`](https://github.com/solana-labs/solana-web3.js/commit/1c25dd4069a3a8f5599285c9b0eaeb71a2f897d1) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Rename `RpcResponse` type to `RpcResponseData` to make room for a new `RpcResponse` type

- [#3213](https://github.com/solana-labs/solana-web3.js/pull/3213) [`3fc388f`](https://github.com/solana-labs/solana-web3.js/commit/3fc388f0b40243436a3ecbcd2af27ea8efa683e4) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Clean up SolanaRpcApi: no longer extend RpcApiMethods + remove export

- [#3454](https://github.com/solana-labs/solana-web3.js/pull/3454) [`1fde4b1`](https://github.com/solana-labs/solana-web3.js/commit/1fde4b1d75c4af6d965ca26f6a7c649c6a517deb) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Correct type of replacementBlockhash in simulateTransaction

- [#3456](https://github.com/solana-labs/solana-web3.js/pull/3456) [`0245265`](https://github.com/solana-labs/solana-web3.js/commit/024526554fa0145e31e62a0d47f1eea556a30e71) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Remove `UnsafeBeyond2Pow53Minus1` type suffixes

- [#3150](https://github.com/solana-labs/solana-web3.js/pull/3150) [`a705413`](https://github.com/solana-labs/solana-web3.js/commit/a705413e357fb5c5907c5fc1df17d241bc5c0f76) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Make `RpcApi` use new `RpcRequestTransformer` and `RpcResponseTransformer`

- [#3202](https://github.com/solana-labs/solana-web3.js/pull/3202) [`bf07a60`](https://github.com/solana-labs/solana-web3.js/commit/bf07a606768eef7cd37c1dd0e2c0a35fe3b12f24) Thanks [@disco-infinex](https://github.com/disco-infinex)! - PerformanceSample return type field numNonVoteTransaction corrected to numNonVoteTransactions

- [#3161](https://github.com/solana-labs/solana-web3.js/pull/3161) [`9dfca45`](https://github.com/solana-labs/solana-web3.js/commit/9dfca454355819444bad29e48602886428ba4cac) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `getIntegerOverflowRequestTransformer`, `getBigIntDowncastRequestTransformer` and `getTreeWalkerRequestTransformer` helpers

- [#3134](https://github.com/solana-labs/solana-web3.js/pull/3134) [`38faba0`](https://github.com/solana-labs/solana-web3.js/commit/38faba05fab479ddbd95d0e211744d203f8aa823) Thanks [@buffalojoec](https://github.com/buffalojoec)! - Change unix timestamp type to bigint with an unsafe label

- [#3148](https://github.com/solana-labs/solana-web3.js/pull/3148) [`e1cb697`](https://github.com/solana-labs/solana-web3.js/commit/e1cb697d66dc906aa2433965452417e03cf86e13) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Make `RpcTransport` return new `RpcReponse` type instead of parsed JSON data

- [#3201](https://github.com/solana-labs/solana-web3.js/pull/3201) [`02cefa7`](https://github.com/solana-labs/solana-web3.js/commit/02cefa7cc98463e602f78a8acc10d85c37f03481) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Update the response type of the `getClusterNodes` RPC method

- [#3137](https://github.com/solana-labs/solana-web3.js/pull/3137) [`fd72c2e`](https://github.com/solana-labs/solana-web3.js/commit/fd72c2ed1edad488318fa5d3e285f04852f4210a) Thanks [@mcintyre94](https://github.com/mcintyre94)! - The build is now compatible with the Vercel Edge runtime and Cloudflare Workers through the addition of `edge-light` and `workerd` to the package exports.

- Updated dependencies [[`6b43588`](https://github.com/solana-labs/solana-web3.js/commit/6b4358864cb328d1b83f11c94b29f75e1b3d635f), [`292487d`](https://github.com/solana-labs/solana-web3.js/commit/292487da00ee57350e8faf49ccf961203aed6403), [`10b08ac`](https://github.com/solana-labs/solana-web3.js/commit/10b08ac8cdb61aa1412475426cfcaf0eefe32722), [`628177f`](https://github.com/solana-labs/solana-web3.js/commit/628177ffcc1be1c40e0c82d80743b07f695cfe69), [`3834d82`](https://github.com/solana-labs/solana-web3.js/commit/3834d82eb1dd150f261612d742c3105194689c13), [`06dcd86`](https://github.com/solana-labs/solana-web3.js/commit/06dcd86d830e866eb3ee7c47ea1bb99b8205bd1e), [`9dfca45`](https://github.com/solana-labs/solana-web3.js/commit/9dfca454355819444bad29e48602886428ba4cac), [`3c02c35`](https://github.com/solana-labs/solana-web3.js/commit/3c02c3582f5b87151b7ac1d9cd24b9d20f6945ea), [`1c25dd4`](https://github.com/solana-labs/solana-web3.js/commit/1c25dd4069a3a8f5599285c9b0eaeb71a2f897d1), [`3fc388f`](https://github.com/solana-labs/solana-web3.js/commit/3fc388f0b40243436a3ecbcd2af27ea8efa683e4), [`4f87d12`](https://github.com/solana-labs/solana-web3.js/commit/4f87d12cf942fbd4f427005d5ac41671ce28a22c), [`29d5113`](https://github.com/solana-labs/solana-web3.js/commit/29d5113b2c6f8c7907127ad992bad1329edbd7e7), [`0245265`](https://github.com/solana-labs/solana-web3.js/commit/024526554fa0145e31e62a0d47f1eea556a30e71), [`a705413`](https://github.com/solana-labs/solana-web3.js/commit/a705413e357fb5c5907c5fc1df17d241bc5c0f76), [`91076ba`](https://github.com/solana-labs/solana-web3.js/commit/91076ba1884eb72880d1ee964b6800d90afb4460), [`9dfca45`](https://github.com/solana-labs/solana-web3.js/commit/9dfca454355819444bad29e48602886428ba4cac), [`747b9ab`](https://github.com/solana-labs/solana-web3.js/commit/747b9abb90c6baeec73a284d87a324bf3caeab03), [`231a030`](https://github.com/solana-labs/solana-web3.js/commit/231a0303ae5960e783719a8ff1d17a50ff26ad78), [`38faba0`](https://github.com/solana-labs/solana-web3.js/commit/38faba05fab479ddbd95d0e211744d203f8aa823), [`f5660d2`](https://github.com/solana-labs/solana-web3.js/commit/f5660d2eb4d2ee5be8c9cd8e8b58a11de1a799bf), [`e1cb697`](https://github.com/solana-labs/solana-web3.js/commit/e1cb697d66dc906aa2433965452417e03cf86e13), [`28ca5d1`](https://github.com/solana-labs/solana-web3.js/commit/28ca5d17d4c574a690a5bf29d4f1fe0ad8f5883c), [`fd72c2e`](https://github.com/solana-labs/solana-web3.js/commit/fd72c2ed1edad488318fa5d3e285f04852f4210a), [`d198638`](https://github.com/solana-labs/solana-web3.js/commit/d19863844cf28c252e6bedd7070e633692d9e46e), [`0158b31`](https://github.com/solana-labs/solana-web3.js/commit/0158b3181ed96996f269f3bff689f76411e460b3), [`db144da`](https://github.com/solana-labs/solana-web3.js/commit/db144da362e3389837b56f97abfb766cc8c847c2)]:
    - @solana/rpc-spec@2.0.0-rc.2
    - @solana/addresses@2.0.0-rc.2
    - @solana/rpc-transformers@2.0.0-rc.2
    - @solana/rpc-types@2.0.0-rc.2
    - @solana/transaction-messages@2.0.0-rc.2
    - @solana/rpc-parsed-types@2.0.0-rc.2
    - @solana/errors@2.0.0-rc.2
    - @solana/codecs-strings@2.0.0-rc.2
    - @solana/transactions@2.0.0-rc.2
    - @solana/codecs-core@2.0.0-rc.2
    - @solana/keys@2.0.0-rc.2

## 2.0.0-rc.1

### Patch Changes

- Updated dependencies [[`7d310f6`](https://github.com/solana-labs/solana-web3.js/commit/7d310f6f9cd7d02fca4d6f8e311b857c9dd84e61), [`f9a8446`](https://github.com/solana-labs/solana-web3.js/commit/f9a84460670a97d4ab6514b28fe0d29c6fac3302)]:
    - @solana/keys@2.0.0-rc.1
    - @solana/transactions@2.0.0-rc.1
    - @solana/addresses@2.0.0-rc.1
    - @solana/codecs-core@2.0.0-rc.1
    - @solana/codecs-strings@2.0.0-rc.1
    - @solana/errors@2.0.0-rc.1
    - @solana/rpc-parsed-types@2.0.0-rc.1
    - @solana/rpc-spec@2.0.0-rc.1
    - @solana/rpc-transformers@2.0.0-rc.1
    - @solana/rpc-types@2.0.0-rc.1
    - @solana/transaction-messages@2.0.0-rc.1

## 2.0.0-rc.0

### Patch Changes

- Updated dependencies [[`419c12e`](https://github.com/solana-labs/solana-web3.js/commit/419c12e617435570d0cded6ca6d35370d0060da7), [`29821df`](https://github.com/solana-labs/solana-web3.js/commit/29821df246b14eb41dd4606913f44fac40183957), [`677a9c4`](https://github.com/solana-labs/solana-web3.js/commit/677a9c4eb88a8ac6a9ede8d82f367c5ac8d69ff4)]:
    - @solana/transaction-messages@2.0.0-rc.0
    - @solana/rpc-transformers@2.0.0-rc.0
    - @solana/rpc-spec@2.0.0-rc.0
    - @solana/errors@2.0.0-rc.0
    - @solana/transactions@2.0.0-rc.0
    - @solana/addresses@2.0.0-rc.0
    - @solana/codecs-core@2.0.0-rc.0
    - @solana/codecs-strings@2.0.0-rc.0
    - @solana/keys@2.0.0-rc.0
    - @solana/rpc-types@2.0.0-rc.0
    - @solana/rpc-parsed-types@2.0.0-rc.0

## 2.0.0-preview.4

### Patch Changes

- [#2868](https://github.com/solana-labs/solana-web3.js/pull/2868) [`91fb1f3`](https://github.com/solana-labs/solana-web3.js/commit/91fb1f39bb174cf1e899a21365153a7b3bbf3571) Thanks [@steveluscher](https://github.com/steveluscher)! - The `simulateTransaction` RPC method now accepts an `innerInstructions` param. When `true`, the simulation result will include an array of inner instructions, if any.

- [#2865](https://github.com/solana-labs/solana-web3.js/pull/2865) [`daf9691`](https://github.com/solana-labs/solana-web3.js/commit/daf96918b2e875b60ab733acb0bd3f1b76a46c76) Thanks [@steveluscher](https://github.com/steveluscher)! - Fixed a TypeScript error where the return value of `simulateTransaction` claimed there was an `accounts` property at the top level when it is in fact `value.accounts`

- [#2866](https://github.com/solana-labs/solana-web3.js/pull/2866) [`73bd5a9`](https://github.com/solana-labs/solana-web3.js/commit/73bd5a9e0b32846cd5d76f2d2d1b21661eab0677) Thanks [@steveluscher](https://github.com/steveluscher)! - The `TransactionInstruction` RPC type now has `stackHeight`

- [#2606](https://github.com/solana-labs/solana-web3.js/pull/2606) [`367b8ad`](https://github.com/solana-labs/solana-web3.js/commit/367b8ad0cce55a916abfb0125f36b6e844333b2b) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Use commonjs package type

- Updated dependencies [[`3bf31e7`](https://github.com/solana-labs/solana-web3.js/commit/3bf31e7b7918cb60cd9f5f4476909d81257cdfd7), [`4f19842`](https://github.com/solana-labs/solana-web3.js/commit/4f198423997d28d927f982333d268e19940656df), [`73bd5a9`](https://github.com/solana-labs/solana-web3.js/commit/73bd5a9e0b32846cd5d76f2d2d1b21661eab0677), [`be36bab`](https://github.com/solana-labs/solana-web3.js/commit/be36babd752b1c987a2f53b4ff83ac8c045a3418), [`cb49bfa`](https://github.com/solana-labs/solana-web3.js/commit/cb49bfa28f412376a41e758eeda59e7e90983147), [`3d90241`](https://github.com/solana-labs/solana-web3.js/commit/3d902419c1b232fa7145757b9c95976de69790c7), [`367b8ad`](https://github.com/solana-labs/solana-web3.js/commit/367b8ad0cce55a916abfb0125f36b6e844333b2b), [`6340744`](https://github.com/solana-labs/solana-web3.js/commit/6340744e5cf0ea91ae677f381d5a187638a19597)]:
    - @solana/codecs-strings@2.0.0-preview.4
    - @solana/errors@2.0.0-preview.4
    - @solana/rpc-types@2.0.0-preview.4
    - @solana/keys@2.0.0-preview.4
    - @solana/transaction-messages@2.0.0-preview.4
    - @solana/rpc-parsed-types@2.0.0-preview.4
    - @solana/rpc-transformers@2.0.0-preview.4
    - @solana/transactions@2.0.0-preview.4
    - @solana/codecs-core@2.0.0-preview.4
    - @solana/addresses@2.0.0-preview.4
    - @solana/rpc-spec@2.0.0-preview.4

## 2.0.0-preview.3

### Patch Changes

- [#2411](https://github.com/solana-labs/solana-web3.js/pull/2411) [`2e5af9f`](https://github.com/solana-labs/solana-web3.js/commit/2e5af9f1a9410f15108863342b48225fdf9a0c83) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Renamed `fixCodec` to `fixCodecSize`

- Updated dependencies [[`9370133`](https://github.com/solana-labs/solana-web3.js/commit/9370133e414bfa863517248d97905449e9a867eb), [`31916ae`](https://github.com/solana-labs/solana-web3.js/commit/31916ae5d4fb29f239c63252a59745e33a6979ea), [`a548de2`](https://github.com/solana-labs/solana-web3.js/commit/a548de2ebe3cf7289fd126933c4c395c885c3224), [`89f399d`](https://github.com/solana-labs/solana-web3.js/commit/89f399d474abac463b1daaa864c88305d7b8c21f), [`ebb03cd`](https://github.com/solana-labs/solana-web3.js/commit/ebb03cd8270027db957d4cecc7d2374d468d4ccb), [`002cc38`](https://github.com/solana-labs/solana-web3.js/commit/002cc38a99cd4c91c7ce9023e1b4fb28f7e10832), [`ce1be3f`](https://github.com/solana-labs/solana-web3.js/commit/ce1be3fe37ea9b744fd836f3d6c2c8e5e31efd77), [`82cf07f`](https://github.com/solana-labs/solana-web3.js/commit/82cf07f4e905f6b056e70a0463a94222c3e7cadd), [`2d54650`](https://github.com/solana-labs/solana-web3.js/commit/2d5465018d8060eceb00efbf4f718df26d145199), [`bef9604`](https://github.com/solana-labs/solana-web3.js/commit/bef960435eb2303395bfa76e44f84d3348c5722d), [`7e86583`](https://github.com/solana-labs/solana-web3.js/commit/7e86583da68695076ec62033f3fe078b3890f026), [`2e5af9f`](https://github.com/solana-labs/solana-web3.js/commit/2e5af9f1a9410f15108863342b48225fdf9a0c83), [`e3e82d9`](https://github.com/solana-labs/solana-web3.js/commit/e3e82d909825e958ae234ed18500335a621773bd), [`54d68c4`](https://github.com/solana-labs/solana-web3.js/commit/54d68c482feebf4e62a9896b3badd77dab615941), [`288029a`](https://github.com/solana-labs/solana-web3.js/commit/288029a55a5eeb863b6df960027a59214ffc37f1), [`4ae78f5`](https://github.com/solana-labs/solana-web3.js/commit/4ae78f5cdddd6772b25351beb813483d4e52cea6), [`478443f`](https://github.com/solana-labs/solana-web3.js/commit/478443fedac06678f12e8ac285aa7c7fcf503ee8), [`c801637`](https://github.com/solana-labs/solana-web3.js/commit/c801637bcf94930be832c57817166da2d2fdb1a4), [`125fc15`](https://github.com/solana-labs/solana-web3.js/commit/125fc1540cfbc0a4afdba5aabac0884c750e58c1)]:
    - @solana/errors@2.0.0-preview.3
    - @solana/codecs-strings@2.0.0-preview.3
    - @solana/transactions@2.0.0-preview.3
    - @solana/codecs-core@2.0.0-preview.3
    - @solana/addresses@2.0.0-preview.3
    - @solana/rpc-types@2.0.0-preview.3
    - @solana/transaction-messages@2.0.0-preview.3
    - @solana/keys@2.0.0-preview.3
    - @solana/rpc-transformers@2.0.0-preview.3
    - @solana/rpc-spec@2.0.0-preview.3
    - @solana/rpc-parsed-types@2.0.0-preview.3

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
    - @solana/codecs-core@2.0.0-preview.2
    - @solana/codecs-strings@2.0.0-preview.2
    - @solana/errors@2.0.0-preview.2
    - @solana/keys@2.0.0-preview.2
    - @solana/rpc-parsed-types@2.0.0-preview.2
    - @solana/rpc-spec@2.0.0-preview.2
    - @solana/rpc-transformers@2.0.0-preview.2
    - @solana/rpc-types@2.0.0-preview.2
    - @solana/transactions@2.0.0-preview.2
