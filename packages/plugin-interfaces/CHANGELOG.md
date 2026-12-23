# @solana/plugin-interfaces

## 8.8.0

### Patch Changes

- Updated dependencies [[`b827601`](https://github.com/anza-xyz/kit/commit/b827601e681b9dec316ec03c5b18eb5180bcfc4d), [`68a7650`](https://github.com/anza-xyz/kit/commit/68a76502621c7a18106eef1395e23440fef681d2), [`f905808`](https://github.com/anza-xyz/kit/commit/f905808ae3f546c877caf2b45e64d915356cba04)]:
  - @solana/transactions@8.8.0
  - @solana/rpc-types@8.8.0
  - @solana/accounts@8.8.0
  - @solana/addresses@8.8.0
  - @solana/instruction-plans@8.8.0
  - @solana/keys@8.8.0
  - @solana/rpc-spec@8.8.0
  - @solana/rpc-subscriptions-spec@8.8.0
  - @solana/signers@8.8.0

## 8.7.0

### Patch Changes

- Updated dependencies [[`0c4e92c`](https://github.com/anza-xyz/kit/commit/0c4e92c5d1e0339521721809efe82fac2a40d330), [`2bab931`](https://github.com/anza-xyz/kit/commit/2bab931b3de1cc2bf56f9b422d9c7f479cdbf123), [`a175a26`](https://github.com/anza-xyz/kit/commit/a175a266268823c2363c3d17fc8b87fc1499e772), [`3591224`](https://github.com/anza-xyz/kit/commit/3591224073f145f9c4dc1ef72691f18b7724c3fd), [`4625b5a`](https://github.com/anza-xyz/kit/commit/4625b5a1a172a0b5f7a0d5424e866f545c208e42), [`1f03c3c`](https://github.com/anza-xyz/kit/commit/1f03c3cbaeae0ae1a6cc0f3fc915e290a7eff6c7), [`b1d1e47`](https://github.com/anza-xyz/kit/commit/b1d1e47a90de9765abc460bd585cc0e545cdb835), [`b514a42`](https://github.com/anza-xyz/kit/commit/b514a420ca453e4a77fadf63882f9618420b6dbb), [`1cd198a`](https://github.com/anza-xyz/kit/commit/1cd198a7d72cd27b95ad0bd74072e666569458b8)]:
  - @solana/instruction-plans@8.7.0
  - @solana/rpc-types@8.7.0
  - @solana/transactions@8.7.0
  - @solana/signers@8.7.0
  - @solana/accounts@8.7.0
  - @solana/addresses@8.7.0
  - @solana/keys@8.7.0
  - @solana/rpc-spec@8.7.0
  - @solana/rpc-subscriptions-spec@8.7.0

## 8.6.0

### Patch Changes

- Updated dependencies [[`94d20bc`](https://github.com/anza-xyz/kit/commit/94d20bc815a54e7578fc2f0a7ba95acf104f37cd), [`84ab269`](https://github.com/anza-xyz/kit/commit/84ab269da6a5d14038d914d2af23709e4bc6d3b2)]:
  - @solana/signers@8.6.0
  - @solana/transactions@8.6.0
  - @solana/instruction-plans@8.6.0
  - @solana/accounts@8.6.0
  - @solana/addresses@8.6.0
  - @solana/keys@8.6.0
  - @solana/rpc-types@8.6.0
  - @solana/rpc-spec@8.6.0
  - @solana/rpc-subscriptions-spec@8.6.0

## 8.5.0

### Patch Changes

- [#2104](https://github.com/anza-xyz/kit/pull/2104) [`41896b7`](https://github.com/anza-xyz/kit/commit/41896b72f2aac6e2f8a212dd4ee994706bdd0653) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Fix `ClientWithTransactionPlanning`, `ClientWithTransactionSending` and `ClientWithTransactionSigning` rejecting the `maxInstructionsPerTransaction` option that transaction planners support per call. Their planning, sending and signing functions now accept it, making it possible to override the maximum number of instructions per transaction for a single request. Sending and signing functions only use it when their input needs to be planned first.
  
  ```ts
  await client.planTransactions(instructions, { maxInstructionsPerTransaction: 8 });
  await client.sendTransactions(instructions, { maxInstructionsPerTransaction: 8 });
  await client.signTransactions(instructions, { maxInstructionsPerTransaction: 8 });
  ```
- Updated dependencies [[`e59ed8b`](https://github.com/anza-xyz/kit/commit/e59ed8b9f4a397ee3b353978b2ff71f1e6cea7ea), [`cfe1d62`](https://github.com/anza-xyz/kit/commit/cfe1d62742842b0838408b8ee3c8d5f8748d6ba9)]:
  - @solana/addresses@8.5.0
  - @solana/keys@8.5.0
  - @solana/rpc-types@8.5.0
  - @solana/accounts@8.5.0
  - @solana/instruction-plans@8.5.0
  - @solana/rpc-spec@8.5.0
  - @solana/rpc-subscriptions-spec@8.5.0
  - @solana/signers@8.5.0
  - @solana/transactions@8.5.0

## 8.4.0

### Patch Changes

- Updated dependencies [[`75653e9`](https://github.com/anza-xyz/kit/commit/75653e9be514dbc454f35ff75529e10e57b3eaab), [`5be269c`](https://github.com/anza-xyz/kit/commit/5be269c6ca9de0ab065665d1696bbb097b76c104)]:
  - @solana/instruction-plans@8.4.0
  - @solana/transactions@8.4.0
  - @solana/accounts@8.4.0
  - @solana/addresses@8.4.0
  - @solana/keys@8.4.0
  - @solana/rpc-spec@8.4.0
  - @solana/rpc-subscriptions-spec@8.4.0
  - @solana/rpc-types@8.4.0
  - @solana/signers@8.4.0

## 8.3.0

### Patch Changes

- Updated dependencies [[`7a14614`](https://github.com/anza-xyz/kit/commit/7a1461472722620c8da8e6c6abc1dc748b4bf1f2), [`8af3229`](https://github.com/anza-xyz/kit/commit/8af32293419645fcf27aea4cb9c7119fa9b349f2)]:
    - @solana/addresses@8.3.0
    - @solana/signers@8.3.0
    - @solana/accounts@8.3.0
    - @solana/keys@8.3.0
    - @solana/rpc-types@8.3.0
    - @solana/transactions@8.3.0
    - @solana/instruction-plans@8.3.0
    - @solana/rpc-spec@8.3.0
    - @solana/rpc-subscriptions-spec@8.3.0

## 8.2.0

### Patch Changes

- Updated dependencies [[`26edd3b`](https://github.com/anza-xyz/kit/commit/26edd3ba41f8ca7375670d9777768249254e06fd), [`d385ce3`](https://github.com/anza-xyz/kit/commit/d385ce3921fbdd32bc59365bb7897b0ce10e7925)]:
    - @solana/instruction-plans@8.2.0
    - @solana/signers@8.2.0
    - @solana/accounts@8.2.0
    - @solana/addresses@8.2.0
    - @solana/keys@8.2.0
    - @solana/rpc-spec@8.2.0
    - @solana/rpc-subscriptions-spec@8.2.0
    - @solana/rpc-types@8.2.0
    - @solana/transactions@8.2.0

## 8.1.0

### Patch Changes

- Updated dependencies [[`95a2788`](https://github.com/anza-xyz/kit/commit/95a2788032731c62238508a73468b355b7fa13da)]:
    - @solana/instruction-plans@8.1.0
    - @solana/accounts@8.1.0
    - @solana/addresses@8.1.0
    - @solana/keys@8.1.0
    - @solana/rpc-types@8.1.0
    - @solana/signers@8.1.0
    - @solana/transactions@8.1.0
    - @solana/rpc-spec@8.1.0
    - @solana/rpc-subscriptions-spec@8.1.0

## 8.0.0

### Minor Changes

- [#1899](https://github.com/anza-xyz/kit/pull/1899) [`82a88d8`](https://github.com/anza-xyz/kit/commit/82a88d8fb0deec9e88b3c38aaee207a876e6a433) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add a `ClientWithTransactionSigning` interface providing `signTransaction` and `signTransactions`. These accept the same flexible inputs as their `ClientWithTransactionSending` counterparts, but hand back the signed transactions instead of submitting them. The interface is parameterised over the context attached to its results and makes no default guarantees about that context: what it contains is entirely decided by the plugin providing the capability — typically a `context.transaction` on successful results.

    `ClientWithTransactionSending` now also accepts an optional `TContext` type parameter that flows through to the results of `sendTransaction` and `sendTransactions`. Unlike the signing interface, it defaults to `TransactionPlanResultContextWithSignature` for backward compatibility, so existing usage keeps the required `context.signature` on successful results.

### Patch Changes

- Updated dependencies [[`5d526f7`](https://github.com/anza-xyz/kit/commit/5d526f713789068a93e265da70a9bfafb14b6036), [`80368eb`](https://github.com/anza-xyz/kit/commit/80368eb97c21fb42f3914fc2bfc8a2d75ad81c01), [`34568a9`](https://github.com/anza-xyz/kit/commit/34568a9f70933017284f2203c6aa7d024fe492e6), [`94adb60`](https://github.com/anza-xyz/kit/commit/94adb60d0c67dc06f67b27bd11d77ed66302c9cb), [`cb09af6`](https://github.com/anza-xyz/kit/commit/cb09af68d23207d3b75974d2f971dacb7f72c0cb), [`7b983ba`](https://github.com/anza-xyz/kit/commit/7b983ba1f160c9436018badf7c5a7ca6be91f406)]:
    - @solana/transactions@8.0.0
    - @solana/instruction-plans@8.0.0
    - @solana/rpc-types@8.0.0
    - @solana/signers@8.0.0
    - @solana/accounts@8.0.0
    - @solana/addresses@8.0.0
    - @solana/keys@8.0.0
    - @solana/rpc-spec@8.0.0
    - @solana/rpc-subscriptions-spec@8.0.0

## 7.1.1

### Patch Changes

- Updated dependencies [[`90e371b`](https://github.com/anza-xyz/kit/commit/90e371b1058e53e50b2afb2d64c3a565c6a305a0), [`9f8e4d0`](https://github.com/anza-xyz/kit/commit/9f8e4d0660ab2d7aa889cc3dc8efe6039dafcc77), [`0a989a4`](https://github.com/anza-xyz/kit/commit/0a989a4f29bf9706f3086c3b16797cb18170f6f3), [`769da66`](https://github.com/anza-xyz/kit/commit/769da66f2aeba1eb043da05d1a639ee6deb92b50)]:
    - @solana/rpc-subscriptions-spec@7.1.1
    - @solana/rpc-spec@7.1.1
    - @solana/signers@7.1.1
    - @solana/instruction-plans@7.1.1
    - @solana/accounts@7.1.1
    - @solana/addresses@7.1.1
    - @solana/keys@7.1.1
    - @solana/rpc-types@7.1.1

## 7.1.0

### Minor Changes

- [#1897](https://github.com/anza-xyz/kit/pull/1897) [`aa0b625`](https://github.com/anza-xyz/kit/commit/aa0b625e04884ea17a0f06c59168e8b14169cad1) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add a `ClientWithFetchAccounts` interface

    This new plugin interface represents a client that can fetch the encoded content of accounts from their addresses via a `fetchAccounts(addresses, config?)` method. Like the other `@solana/plugin-interfaces` capabilities, it lets plugins provide or require account-fetching without coupling to a concrete RPC. The returned array matches the provided addresses in length and order, using `MaybeEncodedAccount` to represent accounts that may not exist.

### Patch Changes

- Updated dependencies [[`9e7daea`](https://github.com/anza-xyz/kit/commit/9e7daeae57e49efa7624aeb6daa74a78654a7d9a)]:
    - @solana/instruction-plans@7.1.0
    - @solana/rpc-spec@7.1.0
    - @solana/rpc-subscriptions-spec@7.1.0
    - @solana/accounts@7.1.0
    - @solana/addresses@7.1.0
    - @solana/keys@7.1.0
    - @solana/rpc-types@7.1.0
    - @solana/signers@7.1.0

## 7.0.0

### Patch Changes

- Updated dependencies [[`d09718d`](https://github.com/anza-xyz/kit/commit/d09718de4e2644c8d2a29d4e2d8992bc06177510), [`fa04323`](https://github.com/anza-xyz/kit/commit/fa043235a58d928a30b7a66a56643dec5327dd6a), [`a6783e0`](https://github.com/anza-xyz/kit/commit/a6783e00efea2c4af27eaced9fa4af6996e5bc2d), [`069d56d`](https://github.com/anza-xyz/kit/commit/069d56d69226f755412b282c22818cbc90f2db4f), [`2c47363`](https://github.com/anza-xyz/kit/commit/2c47363f8add9d16aa3a7e6181344e167d27997c)]:
    - @solana/rpc-subscriptions-spec@7.0.0
    - @solana/rpc-spec@7.0.0
    - @solana/instruction-plans@7.0.0
    - @solana/rpc-types@7.0.0
    - @solana/addresses@7.0.0
    - @solana/keys@7.0.0
    - @solana/signers@7.0.0

## 6.10.0

### Patch Changes

- Updated dependencies [[`5e1644d`](https://github.com/anza-xyz/kit/commit/5e1644db15cfe6828d382041e10bf7e58bd7f825), [`15b610d`](https://github.com/anza-xyz/kit/commit/15b610deb88ba0a49b8fdab7dec7085ad3f4cb6e), [`93191af`](https://github.com/anza-xyz/kit/commit/93191af2fd088cd1c56cbed65b2ba1acd2a49ff6), [`47a785b`](https://github.com/anza-xyz/kit/commit/47a785bdb47f89443cccb69151650974d0f57f65)]:
    - @solana/rpc-spec@6.10.0
    - @solana/rpc-subscriptions-spec@6.10.0
    - @solana/rpc-types@6.10.0
    - @solana/addresses@6.10.0
    - @solana/instruction-plans@6.10.0
    - @solana/keys@6.10.0
    - @solana/signers@6.10.0

## 6.9.0

### Minor Changes

- [#1551](https://github.com/anza-xyz/kit/pull/1551) [`d24f908`](https://github.com/anza-xyz/kit/commit/d24f908a4fbbddddd9e8bacc57485de6d8e022b4) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add `ClientWithSubscribeToPayer` and `ClientWithSubscribeToIdentity` interfaces. These are a framework-agnostic convention for plugins that mutate `client.payer` / `client.identity` reactively — they install a sibling `subscribeToPayer` / `subscribeToIdentity` function so consumers can observe changes without naming the specific plugin that provides them.

- [#1562](https://github.com/anza-xyz/kit/pull/1562) [`096c48e`](https://github.com/anza-xyz/kit/commit/096c48e6771ad7ea833cb4ca51206b7cc827a3d7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Bump the TypeScript peer dependency floor from `>=5.0.0` to `>=5.4.0`.

### Patch Changes

- Updated dependencies [[`096c48e`](https://github.com/anza-xyz/kit/commit/096c48e6771ad7ea833cb4ca51206b7cc827a3d7), [`0e8fd3f`](https://github.com/anza-xyz/kit/commit/0e8fd3f62b2cdb8e5082700096ce011883a60578)]:
    - @solana/addresses@6.9.0
    - @solana/instruction-plans@6.9.0
    - @solana/keys@6.9.0
    - @solana/rpc-spec@6.9.0
    - @solana/rpc-subscriptions-spec@6.9.0
    - @solana/rpc-types@6.9.0
    - @solana/signers@6.9.0

## 6.8.0

### Minor Changes

- [#1530](https://github.com/anza-xyz/kit/pull/1530) [`f8d6131`](https://github.com/anza-xyz/kit/commit/f8d61310a0ca7dfeb86f7e7d3f5975b8a140370a) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `ClientWithIdentity` interface for clients that provide a default identity signer. Whereas `ClientWithPayer` describes the signer responsible for paying transaction fees and storage costs, `ClientWithIdentity` describes the signer whose assets the application is acting upon — such as the authority over accounts, tokens, or other on-chain assets owned by the current user. In many apps the payer and identity refer to the same signer, but they can differ when a service pays fees on behalf of a user.

### Patch Changes

- [#1532](https://github.com/anza-xyz/kit/pull/1532) [`667a0f0`](https://github.com/anza-xyz/kit/commit/667a0f059f5432244ab2cf8a23a22f53c7a36b4b) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Update the TypeScript peer dependency from `^5.0.0` to `>=5.0.0` to allow TypeScript 6 and above.

- Updated dependencies [[`d79f8d1`](https://github.com/anza-xyz/kit/commit/d79f8d115065557194db9604f3a0bfef7d37a2b6), [`667a0f0`](https://github.com/anza-xyz/kit/commit/667a0f059f5432244ab2cf8a23a22f53c7a36b4b), [`fdfcb6c`](https://github.com/anza-xyz/kit/commit/fdfcb6cbf439eb55e07ad7d59372347bd816d6d3), [`f53ce07`](https://github.com/anza-xyz/kit/commit/f53ce0796c782e79490e1cf11a55e28fb62b8c8f), [`43bc570`](https://github.com/anza-xyz/kit/commit/43bc570a5b51a9fda75abc1f0f818728ca3cd439)]:
    - @solana/signers@6.8.0
    - @solana/keys@6.8.0
    - @solana/addresses@6.8.0
    - @solana/instruction-plans@6.8.0
    - @solana/rpc-spec@6.8.0
    - @solana/rpc-subscriptions-spec@6.8.0
    - @solana/rpc-types@6.8.0

## 6.7.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@6.7.0
    - @solana/instruction-plans@6.7.0
    - @solana/keys@6.7.0
    - @solana/rpc-spec@6.7.0
    - @solana/rpc-subscriptions-spec@6.7.0
    - @solana/rpc-types@6.7.0
    - @solana/signers@6.7.0

## 6.6.0

### Patch Changes

- Updated dependencies [[`742ffca`](https://github.com/anza-xyz/kit/commit/742ffcaf5304f702334e1f0b2a14cf208ae0ee5f), [`0fa54a4`](https://github.com/anza-xyz/kit/commit/0fa54a469937db3989f42afc4248882736f719f5), [`f055201`](https://github.com/anza-xyz/kit/commit/f055201c2dd3a4a69b9894d66b622ae81c13b8cd)]:
    - @solana/instruction-plans@6.6.0
    - @solana/signers@6.6.0
    - @solana/addresses@6.6.0
    - @solana/keys@6.6.0
    - @solana/rpc-spec@6.6.0
    - @solana/rpc-subscriptions-spec@6.6.0
    - @solana/rpc-types@6.6.0

## 6.5.0

### Minor Changes

- [#1486](https://github.com/anza-xyz/kit/pull/1486) [`10cb920`](https://github.com/anza-xyz/kit/commit/10cb92045bba4710a6c6157a3963d9e3a61f755e) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `ClientWithGetMinimumBalance` plugin interface for computing the minimum balance required for an account. Implementations can use any strategy (e.g., RPC call, cached value) to provide this value through a uniform API.

### Patch Changes

- Updated dependencies [[`9e05736`](https://github.com/anza-xyz/kit/commit/9e057365a1a4e350f8a0ccc233b262e09b0134fa)]:
    - @solana/signers@6.5.0
    - @solana/addresses@6.5.0
    - @solana/instruction-plans@6.5.0
    - @solana/keys@6.5.0
    - @solana/rpc-spec@6.5.0
    - @solana/rpc-subscriptions-spec@6.5.0
    - @solana/rpc-types@6.5.0

## 6.4.0

### Patch Changes

- Updated dependencies [[`896412d`](https://github.com/anza-xyz/kit/commit/896412da20ced2b81f9f529e9b5feef16b7e790f)]:
    - @solana/instruction-plans@6.4.0
    - @solana/addresses@6.4.0
    - @solana/keys@6.4.0
    - @solana/rpc-types@6.4.0
    - @solana/signers@6.4.0
    - @solana/rpc-spec@6.4.0
    - @solana/rpc-subscriptions-spec@6.4.0

## 6.3.1

### Patch Changes

- Updated dependencies [[`a557a62`](https://github.com/anza-xyz/kit/commit/a557a62e0f42d2d526f0b8fbdd0a9fcc08ac9ef7)]:
    - @solana/instruction-plans@6.3.1
    - @solana/addresses@6.3.1
    - @solana/keys@6.3.1
    - @solana/rpc-spec@6.3.1
    - @solana/rpc-subscriptions-spec@6.3.1
    - @solana/rpc-types@6.3.1
    - @solana/signers@6.3.1

## 6.3.0

### Patch Changes

- Updated dependencies [[`f47d5cf`](https://github.com/anza-xyz/kit/commit/f47d5cf30512bbae3233f0ddccae45462af7f309)]:
    - @solana/instruction-plans@6.3.0
    - @solana/addresses@6.3.0
    - @solana/keys@6.3.0
    - @solana/rpc-spec@6.3.0
    - @solana/rpc-subscriptions-spec@6.3.0
    - @solana/rpc-types@6.3.0
    - @solana/signers@6.3.0

## 6.2.0

### Patch Changes

- Updated dependencies [[`98a8869`](https://github.com/anza-xyz/kit/commit/98a8869d5a728a65b7a525d87ed481616112503c), [`79db829`](https://github.com/anza-xyz/kit/commit/79db8292b2064145f615576589d8ecbf32196dc1), [`49c1195`](https://github.com/anza-xyz/kit/commit/49c1195637a8d550b864918e96d9f9681f658bfe)]:
    - @solana/instruction-plans@6.2.0
    - @solana/addresses@6.2.0
    - @solana/keys@6.2.0
    - @solana/rpc-spec@6.2.0
    - @solana/rpc-subscriptions-spec@6.2.0
    - @solana/rpc-types@6.2.0
    - @solana/signers@6.2.0

## 6.1.0

### Minor Changes

- [#1339](https://github.com/anza-xyz/kit/pull/1339) [`ee558a1`](https://github.com/anza-xyz/kit/commit/ee558a1ea8a95295db0e7b0751b32ac9d6342911) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `@solana/plugin-interfaces` package with TypeScript interfaces for building pluggable Solana clients. Includes `ClientWithPayer`, `ClientWithAirdrop`, `ClientWithRpc`, `ClientWithRpcSubscriptions`, `ClientWithTransactionPlanning`, and `ClientWithTransactionSending` interfaces.

### Patch Changes

- Updated dependencies [[`1f6cd4b`](https://github.com/anza-xyz/kit/commit/1f6cd4bc7f41e865ff81ecd819dd9f728c27af77), [`50010b5`](https://github.com/anza-xyz/kit/commit/50010b5b791ff0e6d8636ded3af33158f2380e4e), [`33234f5`](https://github.com/anza-xyz/kit/commit/33234f50760e34a21072304e6aaf1a31b7a410f1)]:
    - @solana/instruction-plans@6.1.0
    - @solana/addresses@6.1.0
    - @solana/keys@6.1.0
    - @solana/rpc-spec@6.1.0
    - @solana/rpc-subscriptions-spec@6.1.0
    - @solana/rpc-types@6.1.0
    - @solana/signers@6.1.0
