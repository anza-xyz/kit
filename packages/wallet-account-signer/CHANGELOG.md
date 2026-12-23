# @solana/wallet-account-signer

## 8.8.0

### Patch Changes

- Updated dependencies [[`b827601`](https://github.com/anza-xyz/kit/commit/b827601e681b9dec316ec03c5b18eb5180bcfc4d), [`eebc608`](https://github.com/anza-xyz/kit/commit/eebc60887f8531c53d9e4016eeb99661e5939e61)]:
  - @solana/errors@8.8.0
  - @solana/transaction-messages@8.8.0
  - @solana/transactions@8.8.0
  - @solana/codecs-core@8.8.0
  - @solana/addresses@8.8.0
  - @solana/keys@8.8.0
  - @solana/signers@8.8.0
  - @solana/promises@8.8.0

## 8.7.0

### Patch Changes

- Updated dependencies [[`637dcb6`](https://github.com/anza-xyz/kit/commit/637dcb622b980d33bd19e496aa6e781ec0791b70), [`a175a26`](https://github.com/anza-xyz/kit/commit/a175a266268823c2363c3d17fc8b87fc1499e772), [`05b2eb2`](https://github.com/anza-xyz/kit/commit/05b2eb2f10292a0ebec03a1227e7651b24196596), [`7afb7b7`](https://github.com/anza-xyz/kit/commit/7afb7b7e41ee1eb4adb58f5c4874da64240a6bab), [`a9cac22`](https://github.com/anza-xyz/kit/commit/a9cac22f49fb3ef6061db0696444f1a1c92c05db), [`0c4e92c`](https://github.com/anza-xyz/kit/commit/0c4e92c5d1e0339521721809efe82fac2a40d330), [`ba1d993`](https://github.com/anza-xyz/kit/commit/ba1d9937430aace66f341d3bb13253d2200bcd5b), [`494caaf`](https://github.com/anza-xyz/kit/commit/494caafc122bf2bb1c363182551f7b9107f3e0f4), [`f255414`](https://github.com/anza-xyz/kit/commit/f2554140a89b54f9a193209382a1bb6c0168b75b)]:
  - @solana/errors@8.7.0
  - @solana/transactions@8.7.0
  - @solana/promises@8.7.0
  - @solana/codecs-core@8.7.0
  - @solana/signers@8.7.0
  - @solana/addresses@8.7.0
  - @solana/keys@8.7.0
  - @solana/transaction-messages@8.7.0

## 8.6.0

### Patch Changes

- Updated dependencies [[`905b19a`](https://github.com/anza-xyz/kit/commit/905b19aaf26796ed8fc646e1a58fb17bd957ebf9), [`94d20bc`](https://github.com/anza-xyz/kit/commit/94d20bc815a54e7578fc2f0a7ba95acf104f37cd), [`c1d1fc8`](https://github.com/anza-xyz/kit/commit/c1d1fc82b427fbc70a103f1e1d09251a4b15fcee), [`22ef182`](https://github.com/anza-xyz/kit/commit/22ef1823c6f2d6569504204835e45b619aa636d5), [`f7e4ad2`](https://github.com/anza-xyz/kit/commit/f7e4ad2ecab6f385f5da06b4c1c89aabc9887947), [`84ab269`](https://github.com/anza-xyz/kit/commit/84ab269da6a5d14038d914d2af23709e4bc6d3b2)]:
  - @solana/transaction-messages@8.6.0
  - @solana/signers@8.6.0
  - @solana/codecs-core@8.6.0
  - @solana/errors@8.6.0
  - @solana/transactions@8.6.0
  - @solana/addresses@8.6.0
  - @solana/keys@8.6.0
  - @solana/promises@8.6.0

## 8.5.0

### Minor Changes

- [#2112](https://github.com/anza-xyz/kit/pull/2112) [`9021e99`](https://github.com/anza-xyz/kit/commit/9021e9925f15eb9b42f168388e2351ca870836b1) Thanks [@mcintyre94](https://github.com/mcintyre94)! - `createMessageSignerFromWalletAccount` now verifies each signature returned by the wallet against the account's address and the message the wallet signed, and `modifyAndSignMessages` rejects with `SOLANA_ERROR__WALLET__INVALID_MESSAGE_SIGNATURE` if any of them is invalid. It also rejects with `SOLANA_ERROR__WALLET__INVALID_NUMBER_OF_OUTPUTS` if the wallet returns a different number of signed messages than it was asked to sign. The returned message content and signatures are copies of the wallet's output, so the wallet cannot change them after they are verified. Verifying signatures requires Ed25519 support in the WebCrypto API; in environments without it, install `@solana/webcrypto-ed25519-polyfill`.

### Patch Changes

- Updated dependencies [[`0be380e`](https://github.com/anza-xyz/kit/commit/0be380e33ff5af9c072810124c79a052f7ad30ed), [`e59ed8b`](https://github.com/anza-xyz/kit/commit/e59ed8b9f4a397ee3b353978b2ff71f1e6cea7ea), [`cfe1d62`](https://github.com/anza-xyz/kit/commit/cfe1d62742842b0838408b8ee3c8d5f8748d6ba9), [`de1c63f`](https://github.com/anza-xyz/kit/commit/de1c63fb02528ed75428713c8f608a8133883afd), [`f47f025`](https://github.com/anza-xyz/kit/commit/f47f02596549058e2c23b077a2e981157dba4297)]:
  - @solana/errors@8.5.0
  - @solana/addresses@8.5.0
  - @solana/keys@8.5.0
  - @solana/transaction-messages@8.5.0
  - @solana/codecs-core@8.5.0
  - @solana/signers@8.5.0
  - @solana/transactions@8.5.0
  - @solana/promises@8.5.0

## 8.4.0

### Patch Changes

- Updated dependencies []:
  - @solana/transaction-messages@8.4.0
  - @solana/transactions@8.4.0
  - @solana/addresses@8.4.0
  - @solana/codecs-core@8.4.0
  - @solana/keys@8.4.0
  - @solana/signers@8.4.0
  - @solana/promises@8.4.0

## 8.3.0

### Patch Changes

- Updated dependencies [[`a5267b3`](https://github.com/anza-xyz/kit/commit/a5267b3df1ddf7a04cb603f68365b097c0bc8b8a), [`7a14614`](https://github.com/anza-xyz/kit/commit/7a1461472722620c8da8e6c6abc1dc748b4bf1f2), [`8af3229`](https://github.com/anza-xyz/kit/commit/8af32293419645fcf27aea4cb9c7119fa9b349f2)]:
    - @solana/codecs-core@8.3.0
    - @solana/transaction-messages@8.3.0
    - @solana/addresses@8.3.0
    - @solana/signers@8.3.0
    - @solana/keys@8.3.0
    - @solana/transactions@8.3.0
    - @solana/promises@8.3.0

## 8.2.0

### Patch Changes

- Updated dependencies [[`d385ce3`](https://github.com/anza-xyz/kit/commit/d385ce3921fbdd32bc59365bb7897b0ce10e7925)]:
    - @solana/signers@8.2.0
    - @solana/addresses@8.2.0
    - @solana/codecs-core@8.2.0
    - @solana/keys@8.2.0
    - @solana/promises@8.2.0
    - @solana/transaction-messages@8.2.0
    - @solana/transactions@8.2.0

## 8.1.0

### Patch Changes

- Updated dependencies [[`be30e32`](https://github.com/anza-xyz/kit/commit/be30e328304ed055817572fb67712d79454ca12e), [`7d56e29`](https://github.com/anza-xyz/kit/commit/7d56e29bcd5f38fb53300e03e039d4d329a9e04f)]:
    - @solana/codecs-core@8.1.0
    - @solana/transaction-messages@8.1.0
    - @solana/addresses@8.1.0
    - @solana/keys@8.1.0
    - @solana/signers@8.1.0
    - @solana/transactions@8.1.0
    - @solana/promises@8.1.0

## 8.0.0

### Patch Changes

- Updated dependencies [[`5d526f7`](https://github.com/anza-xyz/kit/commit/5d526f713789068a93e265da70a9bfafb14b6036), [`34568a9`](https://github.com/anza-xyz/kit/commit/34568a9f70933017284f2203c6aa7d024fe492e6), [`ca01807`](https://github.com/anza-xyz/kit/commit/ca018075c9d33764f9d7760af0147fb83786e9a8), [`94adb60`](https://github.com/anza-xyz/kit/commit/94adb60d0c67dc06f67b27bd11d77ed66302c9cb), [`1b30374`](https://github.com/anza-xyz/kit/commit/1b303745dac8ba87e84dfb8d120ba8642ac66e4b)]:
    - @solana/transactions@8.0.0
    - @solana/transaction-messages@8.0.0
    - @solana/codecs-core@8.0.0
    - @solana/signers@8.0.0
    - @solana/addresses@8.0.0
    - @solana/keys@8.0.0
    - @solana/promises@8.0.0

## 7.1.1

### Patch Changes

- Updated dependencies [[`0a989a4`](https://github.com/anza-xyz/kit/commit/0a989a4f29bf9706f3086c3b16797cb18170f6f3)]:
    - @solana/signers@7.1.1
    - @solana/addresses@7.1.1
    - @solana/keys@7.1.1
    - @solana/transaction-messages@7.1.1
    - @solana/transactions@7.1.1
    - @solana/codecs-core@7.1.1
    - @solana/promises@7.1.1

## 7.1.0

### Patch Changes

- Updated dependencies [[`327760c`](https://github.com/anza-xyz/kit/commit/327760c101bf4bebd8602581ad4894aa6ff9c731)]:
    - @solana/transaction-messages@7.1.0
    - @solana/addresses@7.1.0
    - @solana/codecs-core@7.1.0
    - @solana/keys@7.1.0
    - @solana/signers@7.1.0
    - @solana/transactions@7.1.0
    - @solana/promises@7.1.0

## 7.0.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@7.0.0
    - @solana/codecs-core@7.0.0
    - @solana/keys@7.0.0
    - @solana/signers@7.0.0
    - @solana/transaction-messages@7.0.0
    - @solana/transactions@7.0.0
    - @solana/promises@7.0.0

## 6.10.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@6.10.0
    - @solana/codecs-core@6.10.0
    - @solana/keys@6.10.0
    - @solana/signers@6.10.0
    - @solana/transaction-messages@6.10.0
    - @solana/transactions@6.10.0
    - @solana/promises@6.10.0

## 6.9.0

### Minor Changes

- [#1562](https://github.com/anza-xyz/kit/pull/1562) [`096c48e`](https://github.com/anza-xyz/kit/commit/096c48e6771ad7ea833cb4ca51206b7cc827a3d7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Bump the TypeScript peer dependency floor from `>=5.0.0` to `>=5.4.0`.

### Patch Changes

- [#1548](https://github.com/anza-xyz/kit/pull/1548) [`f9bf4ef`](https://github.com/anza-xyz/kit/commit/f9bf4ef8cfaeff5be0d792c0d7245904cb838361) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Widen the `chain` parameter on `createSignerFromWalletAccount`, `createTransactionSignerFromWalletAccount`, and `createTransactionSendingSignerFromWalletAccount` from `SolanaChain` to `SolanaChain | (IdentifierString & {})`. The known Solana chain identifiers continue to autocomplete, but any Wallet Standard `${namespace}:${reference}` value is now also accepted, matching the underlying `solana:signTransaction` and `solana:signAndSendTransaction` feature inputs.

- Updated dependencies [[`8d73de5`](https://github.com/anza-xyz/kit/commit/8d73de5241d709946431f2fdda74f2a0df5e9529), [`096c48e`](https://github.com/anza-xyz/kit/commit/096c48e6771ad7ea833cb4ca51206b7cc827a3d7)]:
    - @solana/promises@6.9.0
    - @solana/addresses@6.9.0
    - @solana/codecs-core@6.9.0
    - @solana/keys@6.9.0
    - @solana/signers@6.9.0
    - @solana/transaction-messages@6.9.0
    - @solana/transactions@6.9.0

## 6.8.0

### Patch Changes

- [#1532](https://github.com/anza-xyz/kit/pull/1532) [`667a0f0`](https://github.com/anza-xyz/kit/commit/667a0f059f5432244ab2cf8a23a22f53c7a36b4b) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Update the TypeScript peer dependency from `^5.0.0` to `>=5.0.0` to allow TypeScript 6 and above.

- Updated dependencies [[`d79f8d1`](https://github.com/anza-xyz/kit/commit/d79f8d115065557194db9604f3a0bfef7d37a2b6), [`667a0f0`](https://github.com/anza-xyz/kit/commit/667a0f059f5432244ab2cf8a23a22f53c7a36b4b), [`fdfcb6c`](https://github.com/anza-xyz/kit/commit/fdfcb6cbf439eb55e07ad7d59372347bd816d6d3), [`43bc570`](https://github.com/anza-xyz/kit/commit/43bc570a5b51a9fda75abc1f0f818728ca3cd439)]:
    - @solana/signers@6.8.0
    - @solana/keys@6.8.0
    - @solana/addresses@6.8.0
    - @solana/codecs-core@6.8.0
    - @solana/promises@6.8.0
    - @solana/transaction-messages@6.8.0
    - @solana/transactions@6.8.0

## 6.7.0

### Patch Changes

- Updated dependencies []:
    - @solana/addresses@6.7.0
    - @solana/codecs-core@6.7.0
    - @solana/keys@6.7.0
    - @solana/promises@6.7.0
    - @solana/signers@6.7.0
    - @solana/transaction-messages@6.7.0
    - @solana/transactions@6.7.0

## 6.6.0

### Patch Changes

- Updated dependencies [[`742ffca`](https://github.com/anza-xyz/kit/commit/742ffcaf5304f702334e1f0b2a14cf208ae0ee5f), [`7f02d23`](https://github.com/anza-xyz/kit/commit/7f02d23948cc09e3f0bc70931d845569f1cb38ad), [`0fa54a4`](https://github.com/anza-xyz/kit/commit/0fa54a469937db3989f42afc4248882736f719f5)]:
    - @solana/transactions@6.6.0
    - @solana/transaction-messages@6.6.0
    - @solana/signers@6.6.0
    - @solana/addresses@6.6.0
    - @solana/codecs-core@6.6.0
    - @solana/keys@6.6.0
    - @solana/promises@6.6.0

## 6.5.0

### Patch Changes

- Updated dependencies [[`9e05736`](https://github.com/anza-xyz/kit/commit/9e057365a1a4e350f8a0ccc233b262e09b0134fa)]:
    - @solana/signers@6.5.0
    - @solana/addresses@6.5.0
    - @solana/codecs-core@6.5.0
    - @solana/keys@6.5.0
    - @solana/promises@6.5.0
    - @solana/transaction-messages@6.5.0
    - @solana/transactions@6.5.0

## 6.4.0

### Minor Changes

- [#1368](https://github.com/anza-xyz/kit/pull/1368) [`938ca94`](https://github.com/anza-xyz/kit/commit/938ca9442db414ee6fe736b89288c6d14c97cf5a) Thanks [@dpsi9](https://github.com/dpsi9)! - Add functions to create Kit signers from [Wallet Standard](https://github.com/wallet-standard/wallet-standard) `UiWalletAccount` objects.

    `createSignerFromWalletAccount` returns a `TransactionSigner` that can sign transactions using the `solana:signTransaction` and the `solana:signAndSendTransaction` features. At least one of these must be present in the wallet account. If the `solana:signMessage` feature is available, then this signer is also a `MessageSigner`.

    There are also more specific helpers:
    - `createTransactionSignerFromWalletAccount(account, chain)` returns a `TransactionModifyingSigner` that uses the wallet's `solana:signTransaction` feature.
    - `createTransactionSendingSignerFromWalletAccount(account, chain)` returns a `TransactionSendingSigner` that uses the wallet's `solana:signAndSendTransaction` feature.
    - `createMessageSignerFromWalletAccount(account)` returns a `MessageModifyingSigner` that uses the wallet's `solana:signMessage` feature.

    These enable any wallet-standard wallet to be used as a Kit signer.

### Patch Changes

- Updated dependencies [[`27c3975`](https://github.com/anza-xyz/kit/commit/27c39755f5185e09a194c0b22eac4286f14c552c), [`084e92e`](https://github.com/anza-xyz/kit/commit/084e92e668d41041c6424d616441557560873888)]:
    - @solana/codecs-core@6.4.0
    - @solana/transaction-messages@6.4.0
    - @solana/addresses@6.4.0
    - @solana/keys@6.4.0
    - @solana/signers@6.4.0
    - @solana/transactions@6.4.0
    - @solana/promises@6.4.0

## 6.3.1

## 6.3.0

## 6.2.0

### Minor Changes

- [#1415](https://github.com/anza-xyz/kit/pull/1415) [`587ede3`](https://github.com/anza-xyz/kit/commit/587ede3915eea9b14a1150c71e509b7d0d4b4a6c) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add new `@solana/wallet-account-signer` package that will contain functions for converting from [Wallet Standard](https://github.com/wallet-standard/wallet-standard) accounts on Solana chains, to Kit Signer objects.
