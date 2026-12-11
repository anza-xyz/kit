import type { Address } from '@solana/addresses';
import type { PendingRpcRequest, Rpc } from '@solana/rpc-spec';
import type { Base58EncodedBytes, Base64EncodedBytes, GetProgramAccountsMemcmpFilter } from '@solana/rpc-types';

import type { GetProgramAccountsApi } from '../getProgramAccounts';

const rpc = null as unknown as Rpc<GetProgramAccountsApi>;
const programAddress = null as unknown as Address;
const filterAddress = null as unknown as Address;

// [DESCRIBE] The `memcmp` filter on `getProgramAccounts`.
{
    // It accepts an `Address` as the base58 filter bytes.
    {
        rpc.getProgramAccounts(programAddress, {
            encoding: 'base64',
            filters: [
                {
                    memcmp: {
                        bytes: filterAddress,
                        encoding: 'base58',
                        offset: 0n,
                    },
                },
            ],
        }) satisfies PendingRpcRequest<unknown>;
    }
    // It accepts a `Base58EncodedBytes` value as the base58 filter bytes.
    {
        const base58Bytes = null as unknown as Base58EncodedBytes;
        rpc.getProgramAccounts(programAddress, {
            encoding: 'base64',
            filters: [
                {
                    memcmp: {
                        bytes: base58Bytes,
                        encoding: 'base58',
                        offset: 0n,
                    },
                },
            ],
        }) satisfies PendingRpcRequest<unknown>;
    }
    // It accepts a `Base64EncodedBytes` value as the base64 filter bytes.
    {
        const base64Bytes = null as unknown as Base64EncodedBytes;
        rpc.getProgramAccounts(programAddress, {
            encoding: 'base64',
            filters: [
                {
                    memcmp: {
                        bytes: base64Bytes,
                        encoding: 'base64',
                        offset: 0n,
                    },
                },
            ],
        }) satisfies PendingRpcRequest<unknown>;
    }
    // It rejects an `Address` as the bytes of a base64 memcmp filter.
    {
        const filter = {
            memcmp: {
                bytes: filterAddress,
                encoding: 'base64' as const,
                offset: 0n,
            },
        };
        // @ts-expect-error An `Address` is base-58 encoded, so it cannot serve as the bytes of a base-64 filter.
        filter satisfies GetProgramAccountsMemcmpFilter;
    }
}

// [DESCRIBE] Optional `memcmp` encoding on `getProgramAccounts`.
{
    // It accepts base58 filter bytes with no `encoding`, which defaults to base58.
    {
        rpc.getProgramAccounts(programAddress, {
            filters: [{ memcmp: { bytes: filterAddress, offset: 0n } }],
        }) satisfies PendingRpcRequest<unknown>;
    }
    // It rejects base64 filter bytes with no `encoding`.
    {
        const filter = {
            memcmp: {
                bytes: null as unknown as Base64EncodedBytes,
                offset: 0n,
            },
        };
        // @ts-expect-error Without an `encoding`, the bytes are decoded as base58.
        filter satisfies GetProgramAccountsMemcmpFilter;
    }
}

// [DESCRIBE] Raw byte arrays as `memcmp` bytes on `getProgramAccounts`.
{
    // It accepts an array of byte values with no `encoding`.
    {
        rpc.getProgramAccounts(programAddress, {
            filters: [{ memcmp: { bytes: [1, 2, 3], offset: 0n } }],
        }) satisfies PendingRpcRequest<unknown>;
    }
    // It rejects an `encoding` alongside an array of byte values.
    {
        const filter = {
            memcmp: {
                bytes: [1, 2, 3],
                encoding: 'base58' as const,
                offset: 0n,
            },
        };
        // @ts-expect-error `encoding` only applies to string bytes.
        filter satisfies GetProgramAccountsMemcmpFilter;
    }
    // It rejects a `Uint8Array` as the bytes, since it would not serialize as a JSON array.
    {
        const filter = {
            memcmp: {
                bytes: new Uint8Array([1, 2, 3]),
                offset: 0n,
            },
        };
        // @ts-expect-error `Uint8Array` serializes to an object, not an array; use `Array.from()`.
        filter satisfies GetProgramAccountsMemcmpFilter;
    }
}

// [DESCRIBE] The `tokenAccountState` filter on `getProgramAccounts`.
{
    // It accepts the `tokenAccountState` filter alongside other filters.
    {
        rpc.getProgramAccounts(programAddress, {
            filters: ['tokenAccountState', { dataSize: 165n }],
        }) satisfies PendingRpcRequest<unknown>;
    }
    // It rejects other bare-string filters.
    {
        rpc.getProgramAccounts(programAddress, {
            // @ts-expect-error Only `tokenAccountState` can be given as a bare string.
            filters: ['notAFilter'],
        });
    }
}

// [DESCRIBE] `sortResults` on `getProgramAccounts`.
{
    // It accepts `sortResults`.
    {
        rpc.getProgramAccounts(programAddress, { sortResults: false }) satisfies PendingRpcRequest<unknown>;
    }
}
