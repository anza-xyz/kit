# @solana/rpc-subscriptions

## 8.8.0

### Patch Changes

- Updated dependencies [[`b827601`](https://github.com/anza-xyz/kit/commit/b827601e681b9dec316ec03c5b18eb5180bcfc4d), [`68a7650`](https://github.com/anza-xyz/kit/commit/68a76502621c7a18106eef1395e23440fef681d2), [`f905808`](https://github.com/anza-xyz/kit/commit/f905808ae3f546c877caf2b45e64d915356cba04)]:
  - @solana/errors@8.8.0
  - @solana/rpc-subscriptions-api@8.8.0
  - @solana/rpc-types@8.8.0
  - @solana/rpc-spec-types@8.8.0
  - @solana/rpc-subscriptions-channel-websocket@8.8.0
  - @solana/rpc-subscriptions-spec@8.8.0
  - @solana/rpc-transformers@8.8.0
  - @solana/subscribable@8.8.0
  - @solana/fast-stable-stringify@8.8.0
  - @solana/functional@8.8.0
  - @solana/promises@8.8.0

## 8.7.0

### Patch Changes

- [#2094](https://github.com/anza-xyz/kit/pull/2094) [`9705274`](https://github.com/anza-xyz/kit/commit/9705274046fe334601a71217f414c66fefd10cd0) Thanks [@vetclippy](https://github.com/vetclippy)! - Clear the subscription coalescer cache when the underlying transport rejects before creating a publisher, allowing subsequent subscriptions to retry the connection.
- Updated dependencies [[`8eb1cbb`](https://github.com/anza-xyz/kit/commit/8eb1cbbc9df3d91fc8960b10a5643c9779f20788), [`637dcb6`](https://github.com/anza-xyz/kit/commit/637dcb622b980d33bd19e496aa6e781ec0791b70), [`2bab931`](https://github.com/anza-xyz/kit/commit/2bab931b3de1cc2bf56f9b422d9c7f479cdbf123), [`05b2eb2`](https://github.com/anza-xyz/kit/commit/05b2eb2f10292a0ebec03a1227e7651b24196596), [`3591224`](https://github.com/anza-xyz/kit/commit/3591224073f145f9c4dc1ef72691f18b7724c3fd), [`7394ae1`](https://github.com/anza-xyz/kit/commit/7394ae152f5eea6a021dcd009aaa22b95a0645fd), [`8d2bf60`](https://github.com/anza-xyz/kit/commit/8d2bf603d7d93c405d8e7a09b20dc0368198059c), [`7afb7b7`](https://github.com/anza-xyz/kit/commit/7afb7b7e41ee1eb4adb58f5c4874da64240a6bab), [`a9cac22`](https://github.com/anza-xyz/kit/commit/a9cac22f49fb3ef6061db0696444f1a1c92c05db), [`4625b5a`](https://github.com/anza-xyz/kit/commit/4625b5a1a172a0b5f7a0d5424e866f545c208e42), [`1f03c3c`](https://github.com/anza-xyz/kit/commit/1f03c3cbaeae0ae1a6cc0f3fc915e290a7eff6c7), [`0c4e92c`](https://github.com/anza-xyz/kit/commit/0c4e92c5d1e0339521721809efe82fac2a40d330), [`b514a42`](https://github.com/anza-xyz/kit/commit/b514a420ca453e4a77fadf63882f9618420b6dbb), [`4ff74dc`](https://github.com/anza-xyz/kit/commit/4ff74dc94e000753ae784d76316207da29457bc0), [`1cd198a`](https://github.com/anza-xyz/kit/commit/1cd198a7d72cd27b95ad0bd74072e666569458b8), [`494caaf`](https://github.com/anza-xyz/kit/commit/494caafc122bf2bb1c363182551f7b9107f3e0f4), [`f255414`](https://github.com/anza-xyz/kit/commit/f2554140a89b54f9a193209382a1bb6c0168b75b), [`7f85a72`](https://github.com/anza-xyz/kit/commit/7f85a729f7b8737658ab0040bd0c07cbee4d8a76)]:
  - @solana/rpc-subscriptions-api@8.7.0
  - @solana/errors@8.7.0
  - @solana/rpc-types@8.7.0
  - @solana/rpc-spec-types@8.7.0
  - @solana/rpc-transformers@8.7.0
  - @solana/promises@8.7.0
  - @solana/rpc-subscriptions-channel-websocket@8.7.0
  - @solana/rpc-subscriptions-spec@8.7.0
  - @solana/subscribable@8.7.0
  - @solana/fast-stable-stringify@8.7.0
  - @solana/functional@8.7.0

## 8.6.0

### Patch Changes

- [#2121](https://github.com/anza-xyz/kit/pull/2121) [`5c8effc`](https://github.com/anza-xyz/kit/commit/5c8effc468d4f118eaa289408efead9e222eb846) Thanks [@amilz](https://github.com/amilz)! - Fix the channel pool removing an unrelated, healthy channel when the last subscriber of a channel that already errored or failed to construct aborts. The removed channel stayed open for its existing subscribers but was never vended to new subscriptions, and its own eventual teardown removed yet another healthy channel from the pool.
- Updated dependencies [[`f7e4ad2`](https://github.com/anza-xyz/kit/commit/f7e4ad2ecab6f385f5da06b4c1c89aabc9887947)]:
  - @solana/errors@8.6.0
  - @solana/rpc-subscriptions-api@8.6.0
  - @solana/rpc-types@8.6.0
  - @solana/rpc-spec-types@8.6.0
  - @solana/rpc-subscriptions-channel-websocket@8.6.0
  - @solana/rpc-subscriptions-spec@8.6.0
  - @solana/rpc-transformers@8.6.0
  - @solana/subscribable@8.6.0
  - @solana/fast-stable-stringify@8.6.0
  - @solana/functional@8.6.0
  - @solana/promises@8.6.0

## 8.5.0

### Patch Changes

- Updated dependencies [[`0be380e`](https://github.com/anza-xyz/kit/commit/0be380e33ff5af9c072810124c79a052f7ad30ed), [`cfe1d62`](https://github.com/anza-xyz/kit/commit/cfe1d62742842b0838408b8ee3c8d5f8748d6ba9), [`de1c63f`](https://github.com/anza-xyz/kit/commit/de1c63fb02528ed75428713c8f608a8133883afd), [`f47f025`](https://github.com/anza-xyz/kit/commit/f47f02596549058e2c23b077a2e981157dba4297)]:
  - @solana/errors@8.5.0
  - @solana/rpc-types@8.5.0
  - @solana/rpc-spec-types@8.5.0
  - @solana/rpc-subscriptions-channel-websocket@8.5.0
  - @solana/rpc-subscriptions-spec@8.5.0
  - @solana/rpc-transformers@8.5.0
  - @solana/subscribable@8.5.0
  - @solana/rpc-subscriptions-api@8.5.0
  - @solana/fast-stable-stringify@8.5.0
  - @solana/functional@8.5.0
  - @solana/promises@8.5.0

## 8.4.0

### Patch Changes

- Updated dependencies [[`0e76741`](https://github.com/anza-xyz/kit/commit/0e7674140a424560fef7422f085756a570ab93ac), [`5be269c`](https://github.com/anza-xyz/kit/commit/5be269c6ca9de0ab065665d1696bbb097b76c104)]:
  - @solana/errors@8.4.0
  - @solana/rpc-spec-types@8.4.0
  - @solana/rpc-subscriptions-channel-websocket@8.4.0
  - @solana/rpc-subscriptions-spec@8.4.0
  - @solana/rpc-transformers@8.4.0
  - @solana/rpc-types@8.4.0
  - @solana/subscribable@8.4.0
  - @solana/rpc-subscriptions-api@8.4.0
  - @solana/fast-stable-stringify@8.4.0
  - @solana/functional@8.4.0
  - @solana/promises@8.4.0

## 8.3.0

### Patch Changes

- Updated dependencies [[`7a14614`](https://github.com/anza-xyz/kit/commit/7a1461472722620c8da8e6c6abc1dc748b4bf1f2), [`cae725c`](https://github.com/anza-xyz/kit/commit/cae725c3c606e39f521e1f4511607cb2fb3a4888)]:
    - @solana/errors@8.3.0
    - @solana/rpc-types@8.3.0
    - @solana/rpc-spec-types@8.3.0
    - @solana/rpc-subscriptions-channel-websocket@8.3.0
    - @solana/rpc-subscriptions-spec@8.3.0
    - @solana/rpc-transformers@8.3.0
    - @solana/subscribable@8.3.0
    - @solana/rpc-subscriptions-api@8.3.0
    - @solana/fast-stable-stringify@8.3.0
    - @solana/functional@8.3.0
    - @solana/promises@8.3.0

## 8.2.0

### Patch Changes

- Updated dependencies []:
    - @solana/errors@8.2.0
    - @solana/fast-stable-stringify@8.2.0
    - @solana/functional@8.2.0
    - @solana/promises@8.2.0
    - @solana/rpc-spec-types@8.2.0
    - @solana/rpc-subscriptions-api@8.2.0
    - @solana/rpc-subscriptions-channel-websocket@8.2.0
    - @solana/rpc-subscriptions-spec@8.2.0
    - @solana/rpc-transformers@8.2.0
    - @solana/rpc-types@8.2.0
    - @solana/subscribable@8.2.0

## 8.1.0

### Patch Changes

- Updated dependencies [[`7d56e29`](https://github.com/anza-xyz/kit/commit/7d56e29bcd5f38fb53300e03e039d4d329a9e04f)]:
    - @solana/errors@8.1.0
    - @solana/rpc-types@8.1.0
    - @solana/rpc-subscriptions-api@8.1.0
    - @solana/rpc-spec-types@8.1.0
    - @solana/rpc-subscriptions-channel-websocket@8.1.0
    - @solana/rpc-subscriptions-spec@8.1.0
    - @solana/rpc-transformers@8.1.0
    - @solana/subscribable@8.1.0
    - @solana/fast-stable-stringify@8.1.0
    - @solana/functional@8.1.0
    - @solana/promises@8.1.0

## 8.0.0

### Patch Changes

- Updated dependencies [[`34568a9`](https://github.com/anza-xyz/kit/commit/34568a9f70933017284f2203c6aa7d024fe492e6), [`94adb60`](https://github.com/anza-xyz/kit/commit/94adb60d0c67dc06f67b27bd11d77ed66302c9cb), [`cb09af6`](https://github.com/anza-xyz/kit/commit/cb09af68d23207d3b75974d2f971dacb7f72c0cb)]:
    - @solana/rpc-transformers@8.0.0
    - @solana/rpc-types@8.0.0
    - @solana/errors@8.0.0
    - @solana/rpc-subscriptions-api@8.0.0
    - @solana/rpc-spec-types@8.0.0
    - @solana/rpc-subscriptions-channel-websocket@8.0.0
    - @solana/rpc-subscriptions-spec@8.0.0
    - @solana/subscribable@8.0.0
    - @solana/fast-stable-stringify@8.0.0
    - @solana/functional@8.0.0
    - @solana/promises@8.0.0

## 7.1.1

### Patch Changes

- Updated dependencies [[`90e371b`](https://github.com/anza-xyz/kit/commit/90e371b1058e53e50b2afb2d64c3a565c6a305a0), [`9f8e4d0`](https://github.com/anza-xyz/kit/commit/9f8e4d0660ab2d7aa889cc3dc8efe6039dafcc77)]:
    - @solana/rpc-subscriptions-spec@7.1.1
    - @solana/rpc-subscriptions-api@7.1.1
    - @solana/rpc-transformers@7.1.1
    - @solana/rpc-spec-types@7.1.1
    - @solana/rpc-subscriptions-channel-websocket@7.1.1
    - @solana/rpc-types@7.1.1
    - @solana/errors@7.1.1
    - @solana/fast-stable-stringify@7.1.1
    - @solana/functional@7.1.1
    - @solana/promises@7.1.1
    - @solana/subscribable@7.1.1

## 7.1.0

### Patch Changes

- Updated dependencies [[`7022c26`](https://github.com/anza-xyz/kit/commit/7022c262ba75bdd243c148c4f0759c2546159b6f), [`80b3756`](https://github.com/anza-xyz/kit/commit/80b37562478a7f11f49e99a131b3c35b2a7fbf41), [`14a3e5b`](https://github.com/anza-xyz/kit/commit/14a3e5b600e6a034749616fb25f762aed01a7a43)]:
    - @solana/subscribable@7.1.0
    - @solana/errors@7.1.0
    - @solana/rpc-transformers@7.1.0
    - @solana/rpc-subscriptions-channel-websocket@7.1.0
    - @solana/rpc-subscriptions-spec@7.1.0
    - @solana/rpc-spec-types@7.1.0
    - @solana/rpc-types@7.1.0
    - @solana/rpc-subscriptions-api@7.1.0
    - @solana/fast-stable-stringify@7.1.0
    - @solana/functional@7.1.0
    - @solana/promises@7.1.0

## 7.0.0

### Patch Changes

- Updated dependencies [[`3014977`](https://github.com/anza-xyz/kit/commit/30149771475d45b6cfff1c4aacd16c8f7256e256), [`d09718d`](https://github.com/anza-xyz/kit/commit/d09718de4e2644c8d2a29d4e2d8992bc06177510), [`fa04323`](https://github.com/anza-xyz/kit/commit/fa043235a58d928a30b7a66a56643dec5327dd6a), [`3de3dda`](https://github.com/anza-xyz/kit/commit/3de3dda437c18be882cd6378bebda7a82a54e5b0), [`772b82c`](https://github.com/anza-xyz/kit/commit/772b82c4f18c418100560a5010b17e6b40dd7ab3), [`4a22021`](https://github.com/anza-xyz/kit/commit/4a2202157e489cb7c0215deea89e8cab40a4762a), [`660bd74`](https://github.com/anza-xyz/kit/commit/660bd7447348d6669d48f6f45fc627b002bc16aa), [`e193711`](https://github.com/anza-xyz/kit/commit/e1937110a3eb300e184b10732f82ccfefe9c2a3f), [`069d56d`](https://github.com/anza-xyz/kit/commit/069d56d69226f755412b282c22818cbc90f2db4f), [`a198b5c`](https://github.com/anza-xyz/kit/commit/a198b5c6c9681b3f9c37d9d458cbc6b87b7667e7), [`8d3bbf1`](https://github.com/anza-xyz/kit/commit/8d3bbf1b471aa153e1d51a995981224778fa2937), [`1c8d215`](https://github.com/anza-xyz/kit/commit/1c8d215afaa795f981999a5d8c6f21e9effb1db6), [`2c47363`](https://github.com/anza-xyz/kit/commit/2c47363f8add9d16aa3a7e6181344e167d27997c), [`acec0be`](https://github.com/anza-xyz/kit/commit/acec0be468340a7367f78fe8a8ed61ed8a16e553)]:
    - @solana/errors@7.0.0
    - @solana/subscribable@7.0.0
    - @solana/rpc-subscriptions-spec@7.0.0
    - @solana/rpc-transformers@7.0.0
    - @solana/rpc-spec-types@7.0.0
    - @solana/rpc-types@7.0.0
    - @solana/rpc-subscriptions-channel-websocket@7.0.0
    - @solana/rpc-subscriptions-api@7.0.0
    - @solana/fast-stable-stringify@7.0.0
    - @solana/functional@7.0.0
    - @solana/promises@7.0.0

## 6.10.0

### Patch Changes

- Updated dependencies [[`15b610d`](https://github.com/anza-xyz/kit/commit/15b610deb88ba0a49b8fdab7dec7085ad3f4cb6e), [`c318d7f`](https://github.com/anza-xyz/kit/commit/c318d7f2e16fec92859503af41102792be01cece), [`da868aa`](https://github.com/anza-xyz/kit/commit/da868aafa3aec49dc5984d768c65adb471fb71de), [`460557b`](https://github.com/anza-xyz/kit/commit/460557b9f706f22aa384cb175deeb45c30081166), [`93191af`](https://github.com/anza-xyz/kit/commit/93191af2fd088cd1c56cbed65b2ba1acd2a49ff6), [`40e0848`](https://github.com/anza-xyz/kit/commit/40e084878ca49f37f38065c8b2f64f1b62454f36), [`47a785b`](https://github.com/anza-xyz/kit/commit/47a785bdb47f89443cccb69151650974d0f57f65), [`6b499ee`](https://github.com/anza-xyz/kit/commit/6b499ee38a3f695951a8505f23964839fd308b3d), [`82a1ac5`](https://github.com/anza-xyz/kit/commit/82a1ac56131ebc2ad43f948feb862172418f8b3d), [`74b8d3d`](https://github.com/anza-xyz/kit/commit/74b8d3d5166b4857ab722eae0ec5e2843e480a4b)]:
    - @solana/rpc-subscriptions-spec@6.10.0
    - @solana/subscribable@6.10.0
    - @solana/errors@6.10.0
    - @solana/rpc-types@6.10.0
    - @solana/rpc-subscriptions-api@6.10.0
    - @solana/rpc-subscriptions-channel-websocket@6.10.0
    - @solana/rpc-transformers@6.10.0
    - @solana/fast-stable-stringify@6.10.0
    - @solana/functional@6.10.0
    - @solana/promises@6.10.0
    - @solana/rpc-spec-types@6.10.0

## 6.9.0

### Minor Changes

- [#1562](https://github.com/anza-xyz/kit/pull/1562) [`096c48e`](https://github.com/anza-xyz/kit/commit/096c48e6771ad7ea833cb4ca51206b7cc827a3d7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Bump the TypeScript peer dependency floor from `>=5.0.0` to `>=5.4.0`.

### Patch Changes

- Updated dependencies [[`8d73de5`](https://github.com/anza-xyz/kit/commit/8d73de5241d709946431f2fdda74f2a0df5e9529), [`92126f4`](https://github.com/anza-xyz/kit/commit/92126f438afff8b7521f827cf0e92b1d2cd69c55), [`a5ef97b`](https://github.com/anza-xyz/kit/commit/a5ef97b17fe747de1e2bee0189ed44e20c0f6c40), [`e82e03e`](https://github.com/anza-xyz/kit/commit/e82e03eb0e982db74f96d11b9aa8fefb4f0038c3), [`096c48e`](https://github.com/anza-xyz/kit/commit/096c48e6771ad7ea833cb4ca51206b7cc827a3d7), [`0e8fd3f`](https://github.com/anza-xyz/kit/commit/0e8fd3f62b2cdb8e5082700096ce011883a60578)]:
    - @solana/promises@6.9.0
    - @solana/errors@6.9.0
    - @solana/fast-stable-stringify@6.9.0
    - @solana/functional@6.9.0
    - @solana/rpc-spec-types@6.9.0
    - @solana/rpc-subscriptions-api@6.9.0
    - @solana/rpc-subscriptions-channel-websocket@6.9.0
    - @solana/rpc-subscriptions-spec@6.9.0
    - @solana/rpc-transformers@6.9.0
    - @solana/rpc-types@6.9.0
    - @solana/subscribable@6.9.0

## 6.8.0

### Patch Changes

- [#1532](https://github.com/anza-xyz/kit/pull/1532) [`667a0f0`](https://github.com/anza-xyz/kit/commit/667a0f059f5432244ab2cf8a23a22f53c7a36b4b) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Update the TypeScript peer dependency from `^5.0.0` to `>=5.0.0` to allow TypeScript 6 and above.

- Updated dependencies [[`667a0f0`](https://github.com/anza-xyz/kit/commit/667a0f059f5432244ab2cf8a23a22f53c7a36b4b), [`f53ce07`](https://github.com/anza-xyz/kit/commit/f53ce0796c782e79490e1cf11a55e28fb62b8c8f), [`43bc570`](https://github.com/anza-xyz/kit/commit/43bc570a5b51a9fda75abc1f0f818728ca3cd439), [`ffb7665`](https://github.com/anza-xyz/kit/commit/ffb76652f6b887eb5020c3584f1d827a1098dccc)]:
    - @solana/errors@6.8.0
    - @solana/fast-stable-stringify@6.8.0
    - @solana/functional@6.8.0
    - @solana/promises@6.8.0
    - @solana/rpc-spec-types@6.8.0
    - @solana/rpc-subscriptions-api@6.8.0
    - @solana/rpc-subscriptions-channel-websocket@6.8.0
    - @solana/rpc-subscriptions-spec@6.8.0
    - @solana/rpc-transformers@6.8.0
    - @solana/rpc-types@6.8.0
    - @solana/subscribable@6.8.0

## 6.7.0

### Patch Changes

- Updated dependencies []:
    - @solana/errors@6.7.0
    - @solana/fast-stable-stringify@6.7.0
    - @solana/functional@6.7.0
    - @solana/promises@6.7.0
    - @solana/rpc-spec-types@6.7.0
    - @solana/rpc-subscriptions-api@6.7.0
    - @solana/rpc-subscriptions-channel-websocket@6.7.0
    - @solana/rpc-subscriptions-spec@6.7.0
    - @solana/rpc-transformers@6.7.0
    - @solana/rpc-types@6.7.0
    - @solana/subscribable@6.7.0

## 6.6.0

### Patch Changes

- Updated dependencies [[`7f02d23`](https://github.com/anza-xyz/kit/commit/7f02d23948cc09e3f0bc70931d845569f1cb38ad)]:
    - @solana/errors@6.6.0
    - @solana/rpc-subscriptions-api@6.6.0
    - @solana/rpc-subscriptions-channel-websocket@6.6.0
    - @solana/rpc-subscriptions-spec@6.6.0
    - @solana/rpc-transformers@6.6.0
    - @solana/rpc-types@6.6.0
    - @solana/subscribable@6.6.0
    - @solana/fast-stable-stringify@6.6.0
    - @solana/functional@6.6.0
    - @solana/promises@6.6.0
    - @solana/rpc-spec-types@6.6.0

## 6.5.0

### Patch Changes

- Updated dependencies []:
    - @solana/errors@6.5.0
    - @solana/fast-stable-stringify@6.5.0
    - @solana/functional@6.5.0
    - @solana/promises@6.5.0
    - @solana/rpc-spec-types@6.5.0
    - @solana/rpc-subscriptions-api@6.5.0
    - @solana/rpc-subscriptions-channel-websocket@6.5.0
    - @solana/rpc-subscriptions-spec@6.5.0
    - @solana/rpc-transformers@6.5.0
    - @solana/rpc-types@6.5.0
    - @solana/subscribable@6.5.0

## 6.4.0

### Patch Changes

- Updated dependencies []:
    - @solana/rpc-types@6.4.0
    - @solana/rpc-subscriptions-api@6.4.0
    - @solana/rpc-transformers@6.4.0
    - @solana/errors@6.4.0
    - @solana/fast-stable-stringify@6.4.0
    - @solana/functional@6.4.0
    - @solana/promises@6.4.0
    - @solana/rpc-spec-types@6.4.0
    - @solana/rpc-subscriptions-channel-websocket@6.4.0
    - @solana/rpc-subscriptions-spec@6.4.0
    - @solana/subscribable@6.4.0

## 6.3.1

### Patch Changes

- Updated dependencies []:
    - @solana/errors@6.3.1
    - @solana/fast-stable-stringify@6.3.1
    - @solana/functional@6.3.1
    - @solana/promises@6.3.1
    - @solana/rpc-spec-types@6.3.1
    - @solana/rpc-subscriptions-api@6.3.1
    - @solana/rpc-subscriptions-channel-websocket@6.3.1
    - @solana/rpc-subscriptions-spec@6.3.1
    - @solana/rpc-transformers@6.3.1
    - @solana/rpc-types@6.3.1
    - @solana/subscribable@6.3.1

## 6.3.0

### Patch Changes

- Updated dependencies [[`f47d5cf`](https://github.com/anza-xyz/kit/commit/f47d5cf30512bbae3233f0ddccae45462af7f309)]:
    - @solana/errors@6.3.0
    - @solana/rpc-subscriptions-channel-websocket@6.3.0
    - @solana/rpc-subscriptions-spec@6.3.0
    - @solana/rpc-transformers@6.3.0
    - @solana/rpc-types@6.3.0
    - @solana/subscribable@6.3.0
    - @solana/rpc-subscriptions-api@6.3.0
    - @solana/fast-stable-stringify@6.3.0
    - @solana/functional@6.3.0
    - @solana/promises@6.3.0
    - @solana/rpc-spec-types@6.3.0

## 6.2.0

### Patch Changes

- Updated dependencies [[`0d0be3e`](https://github.com/anza-xyz/kit/commit/0d0be3e18bfbb053b92c4b2d338c5bb0ed414bcc), [`7568a12`](https://github.com/anza-xyz/kit/commit/7568a127e1d1197d2362be464117bc41c82b01ad), [`e33a65f`](https://github.com/anza-xyz/kit/commit/e33a65fd18d52bd2d7a0018ff9a152ff6f43a3b3), [`49c1195`](https://github.com/anza-xyz/kit/commit/49c1195637a8d550b864918e96d9f9681f658bfe)]:
    - @solana/errors@6.2.0
    - @solana/rpc-subscriptions-channel-websocket@6.2.0
    - @solana/rpc-subscriptions-spec@6.2.0
    - @solana/rpc-transformers@6.2.0
    - @solana/rpc-types@6.2.0
    - @solana/subscribable@6.2.0
    - @solana/rpc-subscriptions-api@6.2.0
    - @solana/fast-stable-stringify@6.2.0
    - @solana/functional@6.2.0
    - @solana/promises@6.2.0
    - @solana/rpc-spec-types@6.2.0

## 6.1.0

### Patch Changes

- Updated dependencies [[`3f711e1`](https://github.com/anza-xyz/kit/commit/3f711e16bc38657d5d1ff71cf98e73897ff19ea5), [`215027c`](https://github.com/anza-xyz/kit/commit/215027c49845bd5cbd86d3da396f0c3895283d75)]:
    - @solana/errors@6.1.0
    - @solana/rpc-subscriptions-channel-websocket@6.1.0
    - @solana/rpc-subscriptions-spec@6.1.0
    - @solana/rpc-transformers@6.1.0
    - @solana/rpc-types@6.1.0
    - @solana/subscribable@6.1.0
    - @solana/rpc-subscriptions-api@6.1.0
    - @solana/fast-stable-stringify@6.1.0
    - @solana/functional@6.1.0
    - @solana/promises@6.1.0
    - @solana/rpc-spec-types@6.1.0

## 6.0.1

### Patch Changes

- Updated dependencies []:
    - @solana/rpc-subscriptions-api@6.0.1
    - @solana/errors@6.0.1
    - @solana/fast-stable-stringify@6.0.1
    - @solana/functional@6.0.1
    - @solana/promises@6.0.1
    - @solana/rpc-spec-types@6.0.1
    - @solana/rpc-subscriptions-channel-websocket@6.0.1
    - @solana/rpc-subscriptions-spec@6.0.1
    - @solana/rpc-transformers@6.0.1
    - @solana/rpc-types@6.0.1
    - @solana/subscribable@6.0.1

## 6.0.0

### Patch Changes

- Updated dependencies []:
    - @solana/rpc-subscriptions-api@6.0.0
    - @solana/errors@6.0.0
    - @solana/fast-stable-stringify@6.0.0
    - @solana/functional@6.0.0
    - @solana/promises@6.0.0
    - @solana/rpc-spec-types@6.0.0
    - @solana/rpc-subscriptions-channel-websocket@6.0.0
    - @solana/rpc-subscriptions-spec@6.0.0
    - @solana/rpc-transformers@6.0.0
    - @solana/rpc-types@6.0.0
    - @solana/subscribable@6.0.0

## 5.5.1

### Patch Changes

- Updated dependencies [[`d957526`](https://github.com/anza-xyz/kit/commit/d9575263c3e563c6951cd35bbc6e65e70a0e6a10)]:
    - @solana/errors@5.5.1
    - @solana/rpc-subscriptions-channel-websocket@5.5.1
    - @solana/rpc-subscriptions-spec@5.5.1
    - @solana/rpc-transformers@5.5.1
    - @solana/rpc-types@5.5.1
    - @solana/subscribable@5.5.1
    - @solana/rpc-subscriptions-api@5.5.1
    - @solana/fast-stable-stringify@5.5.1
    - @solana/functional@5.5.1
    - @solana/promises@5.5.1
    - @solana/rpc-spec-types@5.5.1

## 5.5.0

### Patch Changes

- Updated dependencies [[`b4f5897`](https://github.com/anza-xyz/kit/commit/b4f5897cab50a92f50b6b390ae76d743173c26dd), [`08c9062`](https://github.com/anza-xyz/kit/commit/08c906299409e82a5941e1044fc6d47d633df784), [`ba3f186`](https://github.com/anza-xyz/kit/commit/ba3f1861a9cb53b4c0e7c6d1b92791d8983e001b), [`1cc0a31`](https://github.com/anza-xyz/kit/commit/1cc0a3163cf884a715aef5ba336adfd980dabfa6), [`6af7c15`](https://github.com/anza-xyz/kit/commit/6af7c156a9cd196d0d5ecb374fe696ec659756bf)]:
    - @solana/errors@5.5.0
    - @solana/rpc-subscriptions-channel-websocket@5.5.0
    - @solana/rpc-subscriptions-spec@5.5.0
    - @solana/rpc-transformers@5.5.0
    - @solana/rpc-types@5.5.0
    - @solana/subscribable@5.5.0
    - @solana/rpc-subscriptions-api@5.5.0
    - @solana/fast-stable-stringify@5.5.0
    - @solana/functional@5.5.0
    - @solana/promises@5.5.0
    - @solana/rpc-spec-types@5.5.0

## 5.4.0

### Patch Changes

- [#1187](https://github.com/anza-xyz/kit/pull/1187) [`f5f89eb`](https://github.com/anza-xyz/kit/commit/f5f89eb8e769d5b6056b2f686d51a7ef4a0d1d09) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Make Typescript peer dependency optional + reduce required version to ^5

- Updated dependencies [[`f5f89eb`](https://github.com/anza-xyz/kit/commit/f5f89eb8e769d5b6056b2f686d51a7ef4a0d1d09), [`189de37`](https://github.com/anza-xyz/kit/commit/189de37f76bcb273986d750fd6ed6541f711103b)]:
    - @solana/rpc-subscriptions-channel-websocket@5.4.0
    - @solana/rpc-subscriptions-spec@5.4.0
    - @solana/fast-stable-stringify@5.4.0
    - @solana/rpc-subscriptions-api@5.4.0
    - @solana/rpc-transformers@5.4.0
    - @solana/rpc-spec-types@5.4.0
    - @solana/subscribable@5.4.0
    - @solana/functional@5.4.0
    - @solana/rpc-types@5.4.0
    - @solana/promises@5.4.0
    - @solana/errors@5.4.0

## 5.3.0

### Patch Changes

- Updated dependencies []:
    - @solana/errors@5.3.0
    - @solana/fast-stable-stringify@5.3.0
    - @solana/functional@5.3.0
    - @solana/promises@5.3.0
    - @solana/rpc-spec-types@5.3.0
    - @solana/rpc-subscriptions-api@5.3.0
    - @solana/rpc-subscriptions-channel-websocket@5.3.0
    - @solana/rpc-subscriptions-spec@5.3.0
    - @solana/rpc-transformers@5.3.0
    - @solana/rpc-types@5.3.0
    - @solana/subscribable@5.3.0

## 5.2.0

### Patch Changes

- Updated dependencies [[`b80b092`](https://github.com/anza-xyz/kit/commit/b80b09239762262116cb70b43271ad98a2f716b5), [`7d5a57c`](https://github.com/anza-xyz/kit/commit/7d5a57c209140fd7cd4721a2dc9a4ab10b8ac907)]:
    - @solana/errors@5.2.0
    - @solana/rpc-subscriptions-channel-websocket@5.2.0
    - @solana/rpc-subscriptions-spec@5.2.0
    - @solana/rpc-transformers@5.2.0
    - @solana/rpc-types@5.2.0
    - @solana/subscribable@5.2.0
    - @solana/rpc-subscriptions-api@5.2.0
    - @solana/fast-stable-stringify@5.2.0
    - @solana/functional@5.2.0
    - @solana/promises@5.2.0
    - @solana/rpc-spec-types@5.2.0

## 5.1.0

### Patch Changes

- Updated dependencies [[`becf5f6`](https://github.com/anza-xyz/kit/commit/becf5f63f1b97d43109b2488c7cd0806ce6329f4), [`32214f5`](https://github.com/anza-xyz/kit/commit/32214f57cfb79fb2566e773acec71635bac641df)]:
    - @solana/errors@5.1.0
    - @solana/rpc-subscriptions-channel-websocket@5.1.0
    - @solana/rpc-subscriptions-spec@5.1.0
    - @solana/rpc-transformers@5.1.0
    - @solana/rpc-types@5.1.0
    - @solana/subscribable@5.1.0
    - @solana/rpc-subscriptions-api@5.1.0
    - @solana/fast-stable-stringify@5.1.0
    - @solana/functional@5.1.0
    - @solana/promises@5.1.0
    - @solana/rpc-spec-types@5.1.0

## 5.0.0

### Patch Changes

- Updated dependencies [[`0fed638`](https://github.com/anza-xyz/kit/commit/0fed6389886639a48b44a09e129ac1b264c44389)]:
    - @solana/rpc-types@5.0.0
    - @solana/errors@5.0.0
    - @solana/rpc-subscriptions-api@5.0.0
    - @solana/rpc-transformers@5.0.0
    - @solana/rpc-subscriptions-channel-websocket@5.0.0
    - @solana/rpc-subscriptions-spec@5.0.0
    - @solana/subscribable@5.0.0
    - @solana/fast-stable-stringify@5.0.0
    - @solana/functional@5.0.0
    - @solana/promises@5.0.0
    - @solana/rpc-spec-types@5.0.0

## 4.0.0

### Patch Changes

- [#904](https://github.com/anza-xyz/kit/pull/904) [`9e8bfe4`](https://github.com/anza-xyz/kit/commit/9e8bfe460886124d1d12e444e7452db631c0ac6f) Thanks [@steveluscher](https://github.com/steveluscher)! - yExported all of the channel creators that form part of `createDefaultSolanaRpcSubscriptionsChannelCreator()` so that developers can configure their own custom channels

- Updated dependencies [[`5408f52`](https://github.com/anza-xyz/kit/commit/5408f524ae22293cb7b497310440019be5a98c55), [`cb11699`](https://github.com/anza-xyz/kit/commit/cb11699d77536e5901c62d32e43c671b044e4aa1), [`9fa8465`](https://github.com/anza-xyz/kit/commit/9fa8465bf0f264f5a9181c805a0d85cb1ecc2768), [`ce7f91c`](https://github.com/anza-xyz/kit/commit/ce7f91c522118bd929f69f581d2d48e90d18c99a), [`22f18d0`](https://github.com/anza-xyz/kit/commit/22f18d0ce8950b26eaa897b146bfe8c1a025b3bb), [`c87cada`](https://github.com/anza-xyz/kit/commit/c87cada3ddf0a8c5fa27ed7122b901b17392c2df)]:
    - @solana/errors@4.0.0
    - @solana/rpc-subscriptions-api@4.0.0
    - @solana/rpc-types@4.0.0
    - @solana/rpc-subscriptions-channel-websocket@4.0.0
    - @solana/rpc-subscriptions-spec@4.0.0
    - @solana/rpc-transformers@4.0.0
    - @solana/subscribable@4.0.0
    - @solana/fast-stable-stringify@4.0.0
    - @solana/functional@4.0.0
    - @solana/promises@4.0.0
    - @solana/rpc-spec-types@4.0.0

## 3.0.0

### Patch Changes

- Updated dependencies [[`6a183bf`](https://github.com/anza-xyz/kit/commit/6a183bf9e9d672e2d42f3aecc589a9e54d01cb1a), [`23d2fa1`](https://github.com/anza-xyz/kit/commit/23d2fa14cbd5197473eca94a1ac6c5abf221b052), [`9feba85`](https://github.com/anza-xyz/kit/commit/9feba8557b64dd3199cd88af2c17b7ccd5d18fec), [`01f159a`](https://github.com/anza-xyz/kit/commit/01f159a436d7a29479aa1a1877c9b4c77da1170f), [`81c83b1`](https://github.com/anza-xyz/kit/commit/81c83b12dd0e145bf7d08182e01824f2f14e5ee5)]:
    - @solana/errors@3.0.0
    - @solana/rpc-spec-types@3.0.0
    - @solana/rpc-subscriptions-api@3.0.0
    - @solana/rpc-subscriptions-channel-websocket@3.0.0
    - @solana/rpc-subscriptions-spec@3.0.0
    - @solana/rpc-transformers@3.0.0
    - @solana/rpc-types@3.0.0
    - @solana/subscribable@3.0.0
    - @solana/fast-stable-stringify@3.0.0
    - @solana/functional@3.0.0
    - @solana/promises@3.0.0

## 2.3.0

### Patch Changes

- Updated dependencies [[`363e3cc`](https://github.com/anza-xyz/kit/commit/363e3cc45db77a731bab1435b925fe0ad0af01df), [`eeac21d`](https://github.com/anza-xyz/kit/commit/eeac21d5fe4d8fb3ed3addee87872679ee37b4c4), [`304a44f`](https://github.com/anza-xyz/kit/commit/304a44fc68401001af45b1088eea825d8f437677), [`93609aa`](https://github.com/anza-xyz/kit/commit/93609aa31dbd83086d0debd41aa2f8e9a0809761), [`b7dfe03`](https://github.com/anza-xyz/kit/commit/b7dfe033a8e929d7a598d8bfea546e9ef4207639)]:
    - @solana/errors@2.3.0
    - @solana/rpc-subscriptions-spec@2.3.0
    - @solana/rpc-subscriptions-api@2.3.0
    - @solana/rpc-subscriptions-channel-websocket@2.3.0
    - @solana/rpc-transformers@2.3.0
    - @solana/rpc-types@2.3.0
    - @solana/subscribable@2.3.0
    - @solana/fast-stable-stringify@2.3.0
    - @solana/functional@2.3.0
    - @solana/promises@2.3.0
    - @solana/rpc-spec-types@2.3.0

## 2.2.1

### Patch Changes

- Updated dependencies [[`e881fca`](https://github.com/anza-xyz/kit/commit/e881fca9ea0154d0eeaec682697042f86502b86d)]:
    - @solana/rpc-subscriptions-spec@2.2.1
    - @solana/rpc-subscriptions-api@2.2.1
    - @solana/rpc-subscriptions-channel-websocket@2.2.1
    - @solana/errors@2.2.1
    - @solana/fast-stable-stringify@2.2.1
    - @solana/functional@2.2.1
    - @solana/promises@2.2.1
    - @solana/rpc-spec-types@2.2.1
    - @solana/rpc-transformers@2.2.1
    - @solana/rpc-types@2.2.1
    - @solana/subscribable@2.2.1

## 2.2.0

### Patch Changes

- Updated dependencies []:
    - @solana/rpc-transformers@2.2.0
    - @solana/rpc-types@2.2.0
    - @solana/rpc-subscriptions-api@2.2.0
    - @solana/errors@2.2.0
    - @solana/fast-stable-stringify@2.2.0
    - @solana/functional@2.2.0
    - @solana/promises@2.2.0
    - @solana/rpc-spec-types@2.2.0
    - @solana/rpc-subscriptions-channel-websocket@2.2.0
    - @solana/rpc-subscriptions-spec@2.2.0
    - @solana/subscribable@2.2.0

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

- [#236](https://github.com/anza-xyz/kit/pull/236) [`ca1d4ec`](https://github.com/anza-xyz/kit/commit/ca1d4ec7ddd641ca813f79f8ca06d225f29419e2) Thanks [@steveluscher](https://github.com/steveluscher)! - The minimum TypeScript version is now 5.3.3

- Updated dependencies [[`7e7b2ef`](https://github.com/anza-xyz/kit/commit/7e7b2efebfd8de431e4381cc3d3fa117d3228030), [`36a9dee`](https://github.com/anza-xyz/kit/commit/36a9dee4e6cbd72020dc74777fe394130b9a5f46), [`41b679c`](https://github.com/anza-xyz/kit/commit/41b679c2646029c9c7f005de55fba687e3c89e8a), [`ca1d4ec`](https://github.com/anza-xyz/kit/commit/ca1d4ec7ddd641ca813f79f8ca06d225f29419e2)]:
    - @solana/rpc-transformers@2.1.1
    - @solana/rpc-subscriptions-channel-websocket@2.1.1
    - @solana/rpc-subscriptions-spec@2.1.1
    - @solana/fast-stable-stringify@2.1.1
    - @solana/rpc-subscriptions-api@2.1.1
    - @solana/rpc-spec-types@2.1.1
    - @solana/subscribable@2.1.1
    - @solana/functional@2.1.1
    - @solana/rpc-types@2.1.1
    - @solana/promises@2.1.1
    - @solana/errors@2.1.1

## 2.1.0

### Patch Changes

- [`29d1e28`](https://github.com/anza-xyz/kit/commit/29d1e282f7ae53db008515980f13d54c40760065) Thanks [@steveluscher](https://github.com/steveluscher)! - Disabled the `MaxListenersExceededWarning` in Node when creating event targets for internal use

- [`70eb596`](https://github.com/anza-xyz/kit/commit/70eb596bdff9d95d607a937615190a0d8111ad3c) Thanks [@steveluscher](https://github.com/steveluscher)! - The online/offline checker in the subscriptions implementation no longer throws an error when hosted in the Content Scripts environment of a browser extension

- Updated dependencies [[`1adf435`](https://github.com/anza-xyz/kit/commit/1adf435cfc724303f64e509a6fda144ec8f5019d), [`c7b7dd9`](https://github.com/anza-xyz/kit/commit/c7b7dd99aca878d2450760c214dbea593ddbadc0), [`9b179dc`](https://github.com/anza-xyz/kit/commit/9b179dc6b7c7e6e4d51481a396567f17665abbc3), [`29d1e28`](https://github.com/anza-xyz/kit/commit/29d1e282f7ae53db008515980f13d54c40760065), [`400f4d5`](https://github.com/anza-xyz/kit/commit/400f4d5673286a197561033bba63bac9a433cc6a), [`5af7f20`](https://github.com/anza-xyz/kit/commit/5af7f2013135a79893a0f190a905c6dd077ac38c), [`704d8a2`](https://github.com/anza-xyz/kit/commit/704d8a220592a5a472bd7726013814b50c991f5b)]:
    - @solana/errors@2.1.0
    - @solana/subscribable@2.1.0
    - @solana/rpc-types@2.1.0
    - @solana/rpc-subscriptions-channel-websocket@2.1.0
    - @solana/rpc-subscriptions-spec@2.1.0
    - @solana/rpc-subscriptions-api@2.1.0
    - @solana/rpc-transformers@2.1.0
    - @solana/fast-stable-stringify@2.1.0
    - @solana/functional@2.1.0
    - @solana/promises@2.1.0
    - @solana/rpc-spec-types@2.1.0

## 2.0.0

### Patch Changes

- [#3407](https://github.com/solana-labs/solana-web3.js/pull/3407) [`10b08ac`](https://github.com/solana-labs/solana-web3.js/commit/10b08ac8cdb61aa1412475426cfcaf0eefe32722) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Use `RpcRequest`, `RpcResponse` and their transformers in RPC Subscriptions packages

    This change makes the RPC and RPC Subscriptions architecture more consistent by using the same `RpcRequest` and `RpcResponse` types and transformers as the basis for handling user requests (RPC calls or subscriptions) and returning responses to them.

    See the following PRs for more details:
    - [PR #3393](https://github.com/solana-labs/solana-web3.js/pull/3393)
    - [PR #3394](https://github.com/solana-labs/solana-web3.js/pull/3394)
    - [PR #3403](https://github.com/solana-labs/solana-web3.js/pull/3403)
    - [PR #3404](https://github.com/solana-labs/solana-web3.js/pull/3404)
    - [PR #3405](https://github.com/solana-labs/solana-web3.js/pull/3405)

- [#3507](https://github.com/solana-labs/solana-web3.js/pull/3507) [`45df702`](https://github.com/solana-labs/solana-web3.js/commit/45df7028d872e65759dad86b97cd9d4a9a3a545e) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Fixed a bug where the subcription server's response would not be detected, because of a mismatch in the format of the `id`. Now all RPC message ids are strings, for avoidance of doubt.

- [#3161](https://github.com/solana-labs/solana-web3.js/pull/3161) [`9dfca45`](https://github.com/solana-labs/solana-web3.js/commit/9dfca454355819444bad29e48602886428ba4cac) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Change first argument of `onIntegerOverflow` handler from `methodName: string` to `request: RpcRequest`

- [#3541](https://github.com/solana-labs/solana-web3.js/pull/3541) [`135dc5a`](https://github.com/solana-labs/solana-web3.js/commit/135dc5ad43f286380a4c3a689668016f0d7945f4) Thanks [@steveluscher](https://github.com/steveluscher)! - Drop the Release Candidate label and publish `@solana/web3.js` at version 2.0.0

- [#3455](https://github.com/solana-labs/solana-web3.js/pull/3455) [`500a991`](https://github.com/solana-labs/solana-web3.js/commit/500a991d292638eaee1fa48a7b94acfe2ff83cb7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Adds a channel creator function called `createDefaultSolanaRpcSubscriptionsChannelCreator`. This function works similarly to `createDefaultRpcSubscriptionsChannelCreator` but with some Solana-specific defaults. For instance, it safely handles `BigInt` values in JSON messages since Solana RPC servers accept and return integers larger than `Number.MAX_SAFE_INTEGER`.

- [#3072](https://github.com/solana-labs/solana-web3.js/pull/3072) [`c122c75`](https://github.com/solana-labs/solana-web3.js/commit/c122c75936e8fa5364edf114a5182cf119b26922) Thanks [@steveluscher](https://github.com/steveluscher)! - Fixed a memory leak with transaction confirmation and subscriptions

- [#2907](https://github.com/solana-labs/solana-web3.js/pull/2907) [`677a9c4`](https://github.com/solana-labs/solana-web3.js/commit/677a9c4eb88a8ac6a9ede8d82f367c5ac8d69ff4) Thanks [@steveluscher](https://github.com/steveluscher)! - `__DEV__` mode will now be the default if you don't set `process.env.NODE_ENV` at all. This means fewer people ‘accidentally’ finding themselves in production mode with minified error messages.

- [#3451](https://github.com/solana-labs/solana-web3.js/pull/3451) [`8f94a9e`](https://github.com/solana-labs/solana-web3.js/commit/8f94a9ede71b32662bff991e6def68bc9e8bc921) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add a \`getRpcSubscriptionsChannelWithBigIntJSONSerialization\` helper function that parses and stringifies JSON messages with support for \`BigInt\` values. Any integer value is parsed as a \`BigInt\` in order to safely handle numbers that exceed the JavaScript \`Number.MAX_SAFE_INTEGER\` value.

- [#3406](https://github.com/solana-labs/solana-web3.js/pull/3406) [`4c7224d`](https://github.com/solana-labs/solana-web3.js/commit/4c7224d0a884b0dc91ea536ce5fbdcd0a0d7e011) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Replace subscriptionConfigurationHash with RpcRequest in RpcSubscriptionPlan

- [#2504](https://github.com/solana-labs/solana-web3.js/pull/2504) [`18d6b56`](https://github.com/solana-labs/solana-web3.js/commit/18d6b56a69509e4c98de8f3de51abe2623b46763) Thanks [@steveluscher](https://github.com/steveluscher)! - Replaced `fast-stable-stringify` with our fork

- [#2606](https://github.com/solana-labs/solana-web3.js/pull/2606) [`367b8ad`](https://github.com/solana-labs/solana-web3.js/commit/367b8ad0cce55a916abfb0125f36b6e844333b2b) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Use commonjs package type

- [#3137](https://github.com/solana-labs/solana-web3.js/pull/3137) [`fd72c2e`](https://github.com/solana-labs/solana-web3.js/commit/fd72c2ed1edad488318fa5d3e285f04852f4210a) Thanks [@mcintyre94](https://github.com/mcintyre94)! - The build is now compatible with the Vercel Edge runtime and Cloudflare Workers through the addition of `edge-light` and `workerd` to the package exports.

- [`c8e6e71`](https://github.com/solana-labs/solana-web3.js/commit/c8e6e71529f219caf83ed444e53f5a1e757129dc) Thanks [@steveluscher](https://github.com/steveluscher)! - We refactored the lower levels of the subscriptions API entirely.

    Previously, all layers of the subscriptions implementation, from the `WebSocket` transport to the API that developers use, dealt in `AsyncIterables`. These are notoriously difficult to code in such a way that expresses all of the ways in which a subscription might be cancelled or error out. Very slight omissions of care could open memory leaks that would bring down the simplest of apps. The new subscriptions infra in Release Candidate 2 deals with event-based subscriptions all the way up to the highest level API, at which point the subscription is vended to the application as an `AsyncIterable`.

    This has eliminated several classes of memory leak and has made it easier to implement higher-level transports (like the autopinger and the subscription coalescer). Additionally, this update introduces a new channel pool implementation that opens new `WebSocket` connections when existing ones become ‘full.’ Lastly, performance in the new implementation has been improved through a new demultiplexing utility that can separate `message` events into several channels based on arbitrary criteria, meaning you can apply transforms to the message right at the source, and vend subscriptions to downstream consumers that care only about one particular kind of message.

- Updated dependencies [[`1d87b3c`](https://github.com/solana-labs/solana-web3.js/commit/1d87b3c9fb5637cdceb31c5675e876d8fe088677), [`5ed19c6`](https://github.com/solana-labs/solana-web3.js/commit/5ed19c6c3c6e7a1bacde8c23c438ecb85454b126), [`9370133`](https://github.com/solana-labs/solana-web3.js/commit/9370133e414bfa863517248d97905449e9a867eb), [`31916ae`](https://github.com/solana-labs/solana-web3.js/commit/31916ae5d4fb29f239c63252a59745e33a6979ea), [`10b08ac`](https://github.com/solana-labs/solana-web3.js/commit/10b08ac8cdb61aa1412475426cfcaf0eefe32722), [`3834d82`](https://github.com/solana-labs/solana-web3.js/commit/3834d82eb1dd150f261612d742c3105194689c13), [`45df702`](https://github.com/solana-labs/solana-web3.js/commit/45df7028d872e65759dad86b97cd9d4a9a3a545e), [`9dfca45`](https://github.com/solana-labs/solana-web3.js/commit/9dfca454355819444bad29e48602886428ba4cac), [`3c02c35`](https://github.com/solana-labs/solana-web3.js/commit/3c02c3582f5b87151b7ac1d9cd24b9d20f6945ea), [`1c25dd4`](https://github.com/solana-labs/solana-web3.js/commit/1c25dd4069a3a8f5599285c9b0eaeb71a2f897d1), [`89f399d`](https://github.com/solana-labs/solana-web3.js/commit/89f399d474abac463b1daaa864c88305d7b8c21f), [`ebb03cd`](https://github.com/solana-labs/solana-web3.js/commit/ebb03cd8270027db957d4cecc7d2374d468d4ccb), [`002cc38`](https://github.com/solana-labs/solana-web3.js/commit/002cc38a99cd4c91c7ce9023e1b4fb28f7e10832), [`17c373d`](https://github.com/solana-labs/solana-web3.js/commit/17c373dec6dd167ea5b4e37e213067aa05fa4e14), [`29d5113`](https://github.com/solana-labs/solana-web3.js/commit/29d5113b2c6f8c7907127ad992bad1329edbd7e7), [`0245265`](https://github.com/solana-labs/solana-web3.js/commit/024526554fa0145e31e62a0d47f1eea556a30e71), [`ce1be3f`](https://github.com/solana-labs/solana-web3.js/commit/ce1be3fe37ea9b744fd836f3d6c2c8e5e31efd77), [`82cf07f`](https://github.com/solana-labs/solana-web3.js/commit/82cf07f4e905f6b056e70a0463a94222c3e7cadd), [`29821df`](https://github.com/solana-labs/solana-web3.js/commit/29821df246b14eb41dd4606913f44fac40183957), [`2d54650`](https://github.com/solana-labs/solana-web3.js/commit/2d5465018d8060eceb00efbf4f718df26d145199), [`a705413`](https://github.com/solana-labs/solana-web3.js/commit/a705413e357fb5c5907c5fc1df17d241bc5c0f76), [`135dc5a`](https://github.com/solana-labs/solana-web3.js/commit/135dc5ad43f286380a4c3a689668016f0d7945f4), [`8c2cb9f`](https://github.com/solana-labs/solana-web3.js/commit/8c2cb9f44a52b3c27bc15c2c972bea1aae1622e7), [`bef9604`](https://github.com/solana-labs/solana-web3.js/commit/bef960435eb2303395bfa76e44f84d3348c5722d), [`7e86583`](https://github.com/solana-labs/solana-web3.js/commit/7e86583da68695076ec62033f3fe078b3890f026), [`9dfca45`](https://github.com/solana-labs/solana-web3.js/commit/9dfca454355819444bad29e48602886428ba4cac), [`747b9ab`](https://github.com/solana-labs/solana-web3.js/commit/747b9abb90c6baeec73a284d87a324bf3caeab03), [`4f19842`](https://github.com/solana-labs/solana-web3.js/commit/4f198423997d28d927f982333d268e19940656df), [`677a9c4`](https://github.com/solana-labs/solana-web3.js/commit/677a9c4eb88a8ac6a9ede8d82f367c5ac8d69ff4), [`38faba0`](https://github.com/solana-labs/solana-web3.js/commit/38faba05fab479ddbd95d0e211744d203f8aa823), [`73bd5a9`](https://github.com/solana-labs/solana-web3.js/commit/73bd5a9e0b32846cd5d76f2d2d1b21661eab0677), [`2e5af9f`](https://github.com/solana-labs/solana-web3.js/commit/2e5af9f1a9410f15108863342b48225fdf9a0c83), [`b4bf318`](https://github.com/solana-labs/solana-web3.js/commit/b4bf318d7d4bdd639e4c126c70350993a8540fe8), [`4c7224d`](https://github.com/solana-labs/solana-web3.js/commit/4c7224d0a884b0dc91ea536ce5fbdcd0a0d7e011), [`2798061`](https://github.com/solana-labs/solana-web3.js/commit/27980617e4f8d34dbc7b6da4507e4bca68a68090), [`be36bab`](https://github.com/solana-labs/solana-web3.js/commit/be36babd752b1c987a2f53b4ff83ac8c045a3418), [`f2bb4e8`](https://github.com/solana-labs/solana-web3.js/commit/f2bb4e8c7f7efd049cb1c3810291c99e9293c25d), [`28ca5d1`](https://github.com/solana-labs/solana-web3.js/commit/28ca5d17d4c574a690a5bf29d4f1fe0ad8f5883c), [`288029a`](https://github.com/solana-labs/solana-web3.js/commit/288029a55a5eeb863b6df960027a59214ffc37f1), [`4ae78f5`](https://github.com/solana-labs/solana-web3.js/commit/4ae78f5cdddd6772b25351beb813483d4e52cea6), [`478443f`](https://github.com/solana-labs/solana-web3.js/commit/478443fedac06678f12e8ac285aa7c7fcf503ee8), [`367b8ad`](https://github.com/solana-labs/solana-web3.js/commit/367b8ad0cce55a916abfb0125f36b6e844333b2b), [`c801637`](https://github.com/solana-labs/solana-web3.js/commit/c801637bcf94930be832c57817166da2d2fdb1a4), [`92655fd`](https://github.com/solana-labs/solana-web3.js/commit/92655fda6631339f07c6cd7097ed9e2518f86853), [`fd72c2e`](https://github.com/solana-labs/solana-web3.js/commit/fd72c2ed1edad488318fa5d3e285f04852f4210a), [`db144da`](https://github.com/solana-labs/solana-web3.js/commit/db144da362e3389837b56f97abfb766cc8c847c2), [`c8e6e71`](https://github.com/solana-labs/solana-web3.js/commit/c8e6e71529f219caf83ed444e53f5a1e757129dc)]:
    - @solana/rpc-subscriptions-spec@2.0.0
    - @solana/rpc-subscriptions-api@2.0.0
    - @solana/fast-stable-stringify@2.0.0
    - @solana/errors@2.0.0
    - @solana/rpc-types@2.0.0
    - @solana/rpc-transformers@2.0.0
    - @solana/rpc-spec-types@2.0.0
    - @solana/rpc-subscriptions-channel-websocket@2.0.0
    - @solana/subscribable@2.0.0
    - @solana/functional@2.0.0
    - @solana/promises@2.0.0

## 2.0.0-rc.4

### Patch Changes

- Updated dependencies [[`2798061`](https://github.com/solana-labs/solana-web3.js/commit/27980617e4f8d34dbc7b6da4507e4bca68a68090)]:
    - @solana/errors@2.0.0-rc.4
    - @solana/rpc-subscriptions-channel-websocket@2.0.0-rc.4
    - @solana/rpc-subscriptions-spec@2.0.0-rc.4
    - @solana/rpc-transformers@2.0.0-rc.4
    - @solana/rpc-types@2.0.0-rc.4
    - @solana/subscribable@2.0.0-rc.4
    - @solana/rpc-subscriptions-api@2.0.0-rc.4
    - @solana/fast-stable-stringify@2.0.0-rc.4
    - @solana/functional@2.0.0-rc.4
    - @solana/promises@2.0.0-rc.4
    - @solana/rpc-spec-types@2.0.0-rc.4

## 2.0.0-rc.3

### Patch Changes

- [#3507](https://github.com/solana-labs/solana-web3.js/pull/3507) [`45df702`](https://github.com/solana-labs/solana-web3.js/commit/45df7028d872e65759dad86b97cd9d4a9a3a545e) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Fixed a bug where the subcription server's response would not be detected, because of a mismatch in the format of the `id`. Now all RPC message ids are strings, for avoidance of doubt.

- Updated dependencies [[`45df702`](https://github.com/solana-labs/solana-web3.js/commit/45df7028d872e65759dad86b97cd9d4a9a3a545e)]:
    - @solana/rpc-spec-types@2.0.0-rc.3
    - @solana/rpc-subscriptions-spec@2.0.0-rc.3
    - @solana/rpc-transformers@2.0.0-rc.3
    - @solana/rpc-subscriptions-api@2.0.0-rc.3
    - @solana/rpc-subscriptions-channel-websocket@2.0.0-rc.3
    - @solana/errors@2.0.0-rc.3
    - @solana/fast-stable-stringify@2.0.0-rc.3
    - @solana/functional@2.0.0-rc.3
    - @solana/promises@2.0.0-rc.3
    - @solana/rpc-types@2.0.0-rc.3
    - @solana/subscribable@2.0.0-rc.3

## 2.0.0-rc.2

### Patch Changes

- [#3407](https://github.com/solana-labs/solana-web3.js/pull/3407) [`10b08ac`](https://github.com/solana-labs/solana-web3.js/commit/10b08ac8cdb61aa1412475426cfcaf0eefe32722) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Use `RpcRequest`, `RpcResponse` and their transformers in RPC Subscriptions packages

    This change makes the RPC and RPC Subscriptions architecture more consistent by using the same `RpcRequest` and `RpcResponse` types and transformers as the basis for handling user requests (RPC calls or subscriptions) and returning responses to them.

    See the following PRs for more details:
    - [PR #3393](https://github.com/solana-labs/solana-web3.js/pull/3393)
    - [PR #3394](https://github.com/solana-labs/solana-web3.js/pull/3394)
    - [PR #3403](https://github.com/solana-labs/solana-web3.js/pull/3403)
    - [PR #3404](https://github.com/solana-labs/solana-web3.js/pull/3404)
    - [PR #3405](https://github.com/solana-labs/solana-web3.js/pull/3405)

- [#3161](https://github.com/solana-labs/solana-web3.js/pull/3161) [`9dfca45`](https://github.com/solana-labs/solana-web3.js/commit/9dfca454355819444bad29e48602886428ba4cac) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Change first argument of `onIntegerOverflow` handler from `methodName: string` to `request: RpcRequest`

- [#3455](https://github.com/solana-labs/solana-web3.js/pull/3455) [`500a991`](https://github.com/solana-labs/solana-web3.js/commit/500a991d292638eaee1fa48a7b94acfe2ff83cb7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Adds a channel creator function called `createDefaultSolanaRpcSubscriptionsChannelCreator`. This function works similarly to `createDefaultRpcSubscriptionsChannelCreator` but with some Solana-specific defaults. For instance, it safely handles `BigInt` values in JSON messages since Solana RPC servers accept and return integers larger than `Number.MAX_SAFE_INTEGER`.

- [#3451](https://github.com/solana-labs/solana-web3.js/pull/3451) [`8f94a9e`](https://github.com/solana-labs/solana-web3.js/commit/8f94a9ede71b32662bff991e6def68bc9e8bc921) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add a \`getRpcSubscriptionsChannelWithBigIntJSONSerialization\` helper function that parses and stringifies JSON messages with support for \`BigInt\` values. Any integer value is parsed as a \`BigInt\` in order to safely handle numbers that exceed the JavaScript \`Number.MAX_SAFE_INTEGER\` value.

- [#3406](https://github.com/solana-labs/solana-web3.js/pull/3406) [`4c7224d`](https://github.com/solana-labs/solana-web3.js/commit/4c7224d0a884b0dc91ea536ce5fbdcd0a0d7e011) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Replace subscriptionConfigurationHash with RpcRequest in RpcSubscriptionPlan

- [#3137](https://github.com/solana-labs/solana-web3.js/pull/3137) [`fd72c2e`](https://github.com/solana-labs/solana-web3.js/commit/fd72c2ed1edad488318fa5d3e285f04852f4210a) Thanks [@mcintyre94](https://github.com/mcintyre94)! - The build is now compatible with the Vercel Edge runtime and Cloudflare Workers through the addition of `edge-light` and `workerd` to the package exports.

- [`c8e6e71`](https://github.com/solana-labs/solana-web3.js/commit/c8e6e71529f219caf83ed444e53f5a1e757129dc) Thanks [@steveluscher](https://github.com/steveluscher)! - We refactored the lower levels of the subscriptions API entirely.

    Previously, all layers of the subscriptions implementation, from the `WebSocket` transport to the API that developers use, dealt in `AsyncIterables`. These are notoriously difficult to code in such a way that expresses all of the ways in which a subscription might be cancelled or error out. Very slight omissions of care could open memory leaks that would bring down the simplest of apps. The new subscriptions infra in Release Candidate 2 deals with event-based subscriptions all the way up to the highest level API, at which point the subscription is vended to the application as an `AsyncIterable`.

    This has eliminated several classes of memory leak and has made it easier to implement higher-level transports (like the autopinger and the subscription coalescer). Additionally, this update introduces a new channel pool implementation that opens new `WebSocket` connections when existing ones become ‘full.’ Lastly, performance in the new implementation has been improved through a new demultiplexing utility that can separate `message` events into several channels based on arbitrary criteria, meaning you can apply transforms to the message right at the source, and vend subscriptions to downstream consumers that care only about one particular kind of message.

- Updated dependencies [[`1d87b3c`](https://github.com/solana-labs/solana-web3.js/commit/1d87b3c9fb5637cdceb31c5675e876d8fe088677), [`10b08ac`](https://github.com/solana-labs/solana-web3.js/commit/10b08ac8cdb61aa1412475426cfcaf0eefe32722), [`3834d82`](https://github.com/solana-labs/solana-web3.js/commit/3834d82eb1dd150f261612d742c3105194689c13), [`9dfca45`](https://github.com/solana-labs/solana-web3.js/commit/9dfca454355819444bad29e48602886428ba4cac), [`3c02c35`](https://github.com/solana-labs/solana-web3.js/commit/3c02c3582f5b87151b7ac1d9cd24b9d20f6945ea), [`1c25dd4`](https://github.com/solana-labs/solana-web3.js/commit/1c25dd4069a3a8f5599285c9b0eaeb71a2f897d1), [`17c373d`](https://github.com/solana-labs/solana-web3.js/commit/17c373dec6dd167ea5b4e37e213067aa05fa4e14), [`29d5113`](https://github.com/solana-labs/solana-web3.js/commit/29d5113b2c6f8c7907127ad992bad1329edbd7e7), [`0245265`](https://github.com/solana-labs/solana-web3.js/commit/024526554fa0145e31e62a0d47f1eea556a30e71), [`a705413`](https://github.com/solana-labs/solana-web3.js/commit/a705413e357fb5c5907c5fc1df17d241bc5c0f76), [`8c2cb9f`](https://github.com/solana-labs/solana-web3.js/commit/8c2cb9f44a52b3c27bc15c2c972bea1aae1622e7), [`9dfca45`](https://github.com/solana-labs/solana-web3.js/commit/9dfca454355819444bad29e48602886428ba4cac), [`747b9ab`](https://github.com/solana-labs/solana-web3.js/commit/747b9abb90c6baeec73a284d87a324bf3caeab03), [`38faba0`](https://github.com/solana-labs/solana-web3.js/commit/38faba05fab479ddbd95d0e211744d203f8aa823), [`4c7224d`](https://github.com/solana-labs/solana-web3.js/commit/4c7224d0a884b0dc91ea536ce5fbdcd0a0d7e011), [`28ca5d1`](https://github.com/solana-labs/solana-web3.js/commit/28ca5d17d4c574a690a5bf29d4f1fe0ad8f5883c), [`92655fd`](https://github.com/solana-labs/solana-web3.js/commit/92655fda6631339f07c6cd7097ed9e2518f86853), [`fd72c2e`](https://github.com/solana-labs/solana-web3.js/commit/fd72c2ed1edad488318fa5d3e285f04852f4210a), [`db144da`](https://github.com/solana-labs/solana-web3.js/commit/db144da362e3389837b56f97abfb766cc8c847c2), [`c8e6e71`](https://github.com/solana-labs/solana-web3.js/commit/c8e6e71529f219caf83ed444e53f5a1e757129dc)]:
    - @solana/rpc-subscriptions-spec@2.0.0-rc.2
    - @solana/rpc-subscriptions-api@2.0.0-rc.2
    - @solana/rpc-transformers@2.0.0-rc.2
    - @solana/rpc-spec-types@2.0.0-rc.2
    - @solana/rpc-types@2.0.0-rc.2
    - @solana/subscribable@2.0.0-rc.2
    - @solana/errors@2.0.0-rc.2
    - @solana/rpc-subscriptions-channel-websocket@2.0.0-rc.2
    - @solana/fast-stable-stringify@2.0.0-rc.2
    - @solana/functional@2.0.0-rc.2
    - @solana/promises@2.0.0-rc.2

## 2.0.0-rc.1

### Patch Changes

- [#3072](https://github.com/solana-labs/solana-web3.js/pull/3072) [`c122c75`](https://github.com/solana-labs/solana-web3.js/commit/c122c75936e8fa5364edf114a5182cf119b26922) Thanks [@steveluscher](https://github.com/steveluscher)! - Fixed a memory leak with transaction confirmation and subscriptions

- Updated dependencies [[`b4bf318`](https://github.com/solana-labs/solana-web3.js/commit/b4bf318d7d4bdd639e4c126c70350993a8540fe8), [`f2bb4e8`](https://github.com/solana-labs/solana-web3.js/commit/f2bb4e8c7f7efd049cb1c3810291c99e9293c25d)]:
    - @solana/promises@2.0.0-rc.1
    - @solana/rpc-subscriptions-api@2.0.0-rc.1
    - @solana/errors@2.0.0-rc.1
    - @solana/fast-stable-stringify@2.0.0-rc.1
    - @solana/functional@2.0.0-rc.1
    - @solana/rpc-subscriptions-spec@2.0.0-rc.1
    - @solana/rpc-subscriptions-channel-websocket@2.0.0-rc.1
    - @solana/rpc-transformers@2.0.0-rc.1
    - @solana/rpc-types@2.0.0-rc.1

## 2.0.0-rc.0

### Patch Changes

- [#2907](https://github.com/solana-labs/solana-web3.js/pull/2907) [`677a9c4`](https://github.com/solana-labs/solana-web3.js/commit/677a9c4eb88a8ac6a9ede8d82f367c5ac8d69ff4) Thanks [@steveluscher](https://github.com/steveluscher)! - `__DEV__` mode will now be the default if you don't set `process.env.NODE_ENV` at all. This means fewer people ‘accidentally’ finding themselves in production mode with minified error messages.

- Updated dependencies [[`29821df`](https://github.com/solana-labs/solana-web3.js/commit/29821df246b14eb41dd4606913f44fac40183957), [`677a9c4`](https://github.com/solana-labs/solana-web3.js/commit/677a9c4eb88a8ac6a9ede8d82f367c5ac8d69ff4)]:
    - @solana/rpc-transformers@2.0.0-rc.0
    - @solana/errors@2.0.0-rc.0
    - @solana/rpc-subscriptions-channel-websocket@2.0.0-rc.0
    - @solana/rpc-subscriptions-api@2.0.0-rc.0
    - @solana/rpc-subscriptions-spec@2.0.0-rc.0
    - @solana/rpc-types@2.0.0-rc.0
    - @solana/fast-stable-stringify@2.0.0-rc.0
    - @solana/functional@2.0.0-rc.0

## 2.0.0-preview.4

### Patch Changes

- [#2606](https://github.com/solana-labs/solana-web3.js/pull/2606) [`367b8ad`](https://github.com/solana-labs/solana-web3.js/commit/367b8ad0cce55a916abfb0125f36b6e844333b2b) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Use commonjs package type

- Updated dependencies [[`4f19842`](https://github.com/solana-labs/solana-web3.js/commit/4f198423997d28d927f982333d268e19940656df), [`73bd5a9`](https://github.com/solana-labs/solana-web3.js/commit/73bd5a9e0b32846cd5d76f2d2d1b21661eab0677), [`be36bab`](https://github.com/solana-labs/solana-web3.js/commit/be36babd752b1c987a2f53b4ff83ac8c045a3418), [`367b8ad`](https://github.com/solana-labs/solana-web3.js/commit/367b8ad0cce55a916abfb0125f36b6e844333b2b)]:
    - @solana/errors@2.0.0-preview.4
    - @solana/rpc-types@2.0.0-preview.4
    - @solana/rpc-subscriptions-channel-websocket@2.0.0-preview.4
    - @solana/rpc-subscriptions-spec@2.0.0-preview.4
    - @solana/fast-stable-stringify@2.0.0-preview.4
    - @solana/rpc-subscriptions-api@2.0.0-preview.4
    - @solana/rpc-transformers@2.0.0-preview.4
    - @solana/functional@2.0.0-preview.4

## 2.0.0-preview.3

### Patch Changes

- [#2504](https://github.com/solana-labs/solana-web3.js/pull/2504) [`18d6b56`](https://github.com/solana-labs/solana-web3.js/commit/18d6b56a69509e4c98de8f3de51abe2623b46763) Thanks [@steveluscher](https://github.com/steveluscher)! - Replaced `fast-stable-stringify` with our fork

- Updated dependencies [[`5ed19c6`](https://github.com/solana-labs/solana-web3.js/commit/5ed19c6c3c6e7a1bacde8c23c438ecb85454b126), [`9370133`](https://github.com/solana-labs/solana-web3.js/commit/9370133e414bfa863517248d97905449e9a867eb), [`31916ae`](https://github.com/solana-labs/solana-web3.js/commit/31916ae5d4fb29f239c63252a59745e33a6979ea), [`89f399d`](https://github.com/solana-labs/solana-web3.js/commit/89f399d474abac463b1daaa864c88305d7b8c21f), [`ebb03cd`](https://github.com/solana-labs/solana-web3.js/commit/ebb03cd8270027db957d4cecc7d2374d468d4ccb), [`002cc38`](https://github.com/solana-labs/solana-web3.js/commit/002cc38a99cd4c91c7ce9023e1b4fb28f7e10832), [`ce1be3f`](https://github.com/solana-labs/solana-web3.js/commit/ce1be3fe37ea9b744fd836f3d6c2c8e5e31efd77), [`82cf07f`](https://github.com/solana-labs/solana-web3.js/commit/82cf07f4e905f6b056e70a0463a94222c3e7cadd), [`2d54650`](https://github.com/solana-labs/solana-web3.js/commit/2d5465018d8060eceb00efbf4f718df26d145199), [`bef9604`](https://github.com/solana-labs/solana-web3.js/commit/bef960435eb2303395bfa76e44f84d3348c5722d), [`7e86583`](https://github.com/solana-labs/solana-web3.js/commit/7e86583da68695076ec62033f3fe078b3890f026), [`2e5af9f`](https://github.com/solana-labs/solana-web3.js/commit/2e5af9f1a9410f15108863342b48225fdf9a0c83), [`288029a`](https://github.com/solana-labs/solana-web3.js/commit/288029a55a5eeb863b6df960027a59214ffc37f1), [`4ae78f5`](https://github.com/solana-labs/solana-web3.js/commit/4ae78f5cdddd6772b25351beb813483d4e52cea6), [`478443f`](https://github.com/solana-labs/solana-web3.js/commit/478443fedac06678f12e8ac285aa7c7fcf503ee8), [`c801637`](https://github.com/solana-labs/solana-web3.js/commit/c801637bcf94930be832c57817166da2d2fdb1a4)]:
    - @solana/fast-stable-stringify@2.0.0-preview.3
    - @solana/errors@2.0.0-preview.3
    - @solana/rpc-types@2.0.0-preview.3
    - @solana/rpc-transformers@2.0.0-preview.3
    - @solana/rpc-subscriptions-spec@2.0.0-preview.3
    - @solana/rpc-subscriptions-channel-websocket@2.0.0-preview.3
    - @solana/rpc-subscriptions-api@2.0.0-preview.3
    - @solana/functional@2.0.0-preview.3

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
    - @solana/errors@2.0.0-preview.2
    - @solana/functional@2.0.0-preview.2
    - @solana/rpc-subscriptions-api@2.0.0-preview.2
    - @solana/rpc-subscriptions-spec@2.0.0-preview.2
    - @solana/rpc-subscriptions-channel-websocket@2.0.0-preview.2
    - @solana/rpc-transformers@2.0.0-preview.2
    - @solana/rpc-types@2.0.0-preview.2
