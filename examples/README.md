# Examples

## One-time setup

Start by installing all dependencies.

```shell
pnpm install
```

Most examples use a local test Solana validator. Install one by running the following command in the root of this monorepo.

```shell
pnpm test:setup
```

## Run an example

In the directory of a given example, run its start script.

```shell
pnpm start
```

The `v2-transactions` example needs a test validator that supports experimental v2 transactions instead. Build it by running the following command in the root of this monorepo. It compiles Agave from source, so the first run takes a while.

```shell
pnpm test:setup:tx-v2
```
