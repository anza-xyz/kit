---
'@solana/rpc-spec-types': patch
---

Stop mistaking `{"$n": …}` objects in RPC responses for bigints

`parseJsonWithBigInts` wraps every integer in a `{"$n":"<integer>"}` value object before parsing and turns those objects back into bigints afterwards, but it could not tell its own value objects apart from identical objects already present in the JSON. Arbitrary JSON published on chain, such as a validator's info in a `jsonParsed` Config account, could therefore be silently turned into a bigint (`{"$n":"5"}` became `5n`) or make parsing throw (`{"$n":"1e5000"}`), which crashes Node processes that receive it through a subscription. Strings and keys in the input that start with `$` are now escaped before parsing and unescaped afterwards, so such objects are parsed exactly as `JSON.parse` would parse them.
