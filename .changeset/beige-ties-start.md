---
'@solana/rpc-api': patch
'@solana/rpc-subscriptions-api': patch
'@solana/rpc-transformers': patch
---

The numbers inside a `TransactionError` returned by the RPC and RPC Subscriptions APIs, such as `err.InstructionError[0]` and `err.InstructionError[1].Custom`, are now `number`s as their types say, instead of `bigint`s. Code that compared them against `bigint` literals such as `6001n` needs to compare against numbers.
