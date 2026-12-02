import type { Address } from '@solana/addresses';
import type { PendingRpcRequest, Rpc } from '@solana/rpc-spec';
import type { AccountInfoBase, AccountInfoWithBase64EncodedData, SolanaRpcResponse } from '@solana/rpc-types';

import type { GetMultipleAccountsApi } from '../getMultipleAccounts';

const rpc = null as unknown as Rpc<GetMultipleAccountsApi>;
const addresses = null as unknown as Address[];

// [DESCRIBE] `dataSlice` on `getMultipleAccounts`.
{
    // It accepts `dataSlice` with the default encoding, and returns base64 data.
    {
        rpc.getMultipleAccounts(addresses, { dataSlice: { length: 8, offset: 0 } }) satisfies PendingRpcRequest<
            SolanaRpcResponse<readonly ((AccountInfoBase & AccountInfoWithBase64EncodedData) | null)[]>
        >;
    }
    // It rejects `dataSlice` with `jsonParsed` encoding.
    {
        // @ts-expect-error Data slicing is not available for `jsonParsed`.
        rpc.getMultipleAccounts(addresses, { dataSlice: { length: 8, offset: 0 }, encoding: 'jsonParsed' });
    }
}
