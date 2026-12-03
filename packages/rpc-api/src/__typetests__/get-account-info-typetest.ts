import type { Address } from '@solana/addresses';
import type { PendingRpcRequest, Rpc } from '@solana/rpc-spec';
import type { AccountInfoBase, AccountInfoWithBase58Bytes, SolanaRpcResponse } from '@solana/rpc-types';

import type { GetAccountInfoApi } from '../getAccountInfo';

const rpc = null as unknown as Rpc<GetAccountInfoApi>;
const address = null as unknown as Address;

// [DESCRIBE] `dataSlice` on `getAccountInfo`.
{
    // It accepts `dataSlice` with the default encoding, and returns base58 bytes.
    {
        rpc.getAccountInfo(address, { dataSlice: { length: 8, offset: 0 } }) satisfies PendingRpcRequest<
            SolanaRpcResponse<(AccountInfoBase & AccountInfoWithBase58Bytes) | null>
        >;
    }
    // It rejects `dataSlice` with `jsonParsed` encoding.
    {
        // @ts-expect-error Data slicing is not available for `jsonParsed`.
        rpc.getAccountInfo(address, { dataSlice: { length: 8, offset: 0 }, encoding: 'jsonParsed' });
    }
}
