[![npm][npm-image]][npm-url]
[![npm-downloads][npm-downloads-image]][npm-url]
<br />
[![code-style-prettier][code-style-prettier-image]][code-style-prettier-url]

[code-style-prettier-image]: https://img.shields.io/badge/code_style-prettier-ff69b4.svg?style=flat-square
[code-style-prettier-url]: https://github.com/prettier/prettier
[npm-downloads-image]: https://img.shields.io/npm/dm/@solana/rpc-api?style=flat
[npm-image]: https://img.shields.io/npm/v/@solana/rpc-api?style=flat
[npm-url]: https://www.npmjs.com/package/@solana/rpc-api

# @solana/rpc-api

This package contains types that describe the [methods](https://solana.com/docs/rpc/http) of the Solana JSON RPC API, and utilities for creating a `RpcApi` implementation with sensible defaults. It can be used standalone, but it is also exported as part of Kit [`@solana/kit`](https://github.com/anza-xyz/kit/tree/main/packages/kit).

Each RPC method is described in terms of a TypeScript type of the following form:

```ts
type ExampleApi = {
    getSomething(address: Address): Something;
};
```

A `RpcApi` that implements `ExampleApi` will ultimately expose its defined methods on any `Rpc` that uses it.

```ts
const rpc: Rpc<ExampleApi> = createExampleRpc(/* ... */);
const something: Something = await rpc.getSomething(address('95DpK3y3GF7U8s1k4EvZ7xqyeCkhsHeZaE97iZpHUGMN')).send();
```

## Types

### `SolanaRpcApi{Devnet|Testnet|Mainnet}`

These types represent the RPC methods available on a specific Solana cluster.

For instance, the test clusters support the `RequestAirdropApi` while mainnet does not.

### `GetBlockApi` and `GetTransactionApi`

Use `instructionDataEncoding: 'base64'` to request raw instruction bytes as `[data, 'base64']` while keeping the transaction in JSON. Omitting the option or passing `'base58'` keeps the existing string format.

```ts
const block = await rpc.getBlock(slot, { instructionDataEncoding: 'base64', maxSupportedTransactionVersion: 0 }).send();
const tx = await rpc.getTransaction(signature, { encoding: 'jsonParsed', instructionDataEncoding: 'base64' }).send();
for (const instruction of tx?.transaction.message.instructions ?? []) {
    if ('data' in instruction) {
        if (!Array.isArray(instruction.data) || instruction.data[1] !== 'base64') {
            throw new Error('Expected base64 instruction data from the RPC endpoint.');
        }
        const [base64] = instruction.data;
        console.log(base64);
    }
}
```

The option applies to compiled and partially decoded instructions, including inner instructions. Fully parsed instructions keep their existing fields. Servers ignore the option for binary transactions and for `getBlock` requests with `transactionDetails` other than `'full'`.

Check that your endpoint supports the option before using it. Some older servers reject the request or silently return base58 strings. Kit passes the response through without checking the encoding.

### `GetLeaderScheduleApi`

On RPC nodes that support `keyByVoteAccount` (Agave 4.4 and later), pass `true` to key the leader schedule by vote account address instead of validator identity:

```ts
const schedule = await rpc.getLeaderSchedule(null, { keyByVoteAccount: true }).send();
```

The option defaults to `false`. The optional `identity` filter always takes a validator identity, including when `keyByVoteAccount` is `true`.

## Functions

### `createSolanaRpcApi(config)`

Creates a `RpcApi` implementation of the Solana JSON RPC API with some default behaviours.

The default behaviours include:

- A transform that converts `bigint` inputs to `number` for compatibility with version 1.0 of the Solana JSON RPC.
- A transform that calls the config's `onIntegerOverflow` handler whenever a `bigint` input would overflow a JavaScript IEEE 754 number. See [this](https://github.com/solana-labs/solana-web3.js/issues/1116) GitHub issue for more information.
- A transform that applies a default commitment wherever not specified

#### Arguments

A config object with the following properties:

- `defaultCommitment`: An optional default `Commitment` value. Given an RPC method that takes `commitment` as a parameter, this value will be used when the caller does not supply one.
- `onIntegerOverflow(request, keyPath, value): void`: An optional function that will be called whenever a `bigint` input exceeds that which can be expressed using JavaScript numbers. This is used in the default `SolanaRpcApi` to throw an exception rather than to allow truncated values to propagate through a program.
