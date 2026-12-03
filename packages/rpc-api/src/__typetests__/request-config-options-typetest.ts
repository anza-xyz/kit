import type { Address } from '@solana/addresses';
import type { Rpc } from '@solana/rpc-spec';
import type { Blockhash, Lamports } from '@solana/rpc-types';

import type {
    GetBlocksApi,
    GetBlocksWithLimitApi,
    GetLargestAccountsApi,
    GetStakeMinimumDelegationApi,
    RequestAirdropApi,
} from '../index';

const rpc = null as unknown as Rpc<
    GetBlocksApi & GetBlocksWithLimitApi & GetLargestAccountsApi & GetStakeMinimumDelegationApi & RequestAirdropApi
>;

// [DESCRIBE] `minContextSlot` on methods that gained it.
{
    // It is accepted by `getStakeMinimumDelegation`.
    {
        rpc.getStakeMinimumDelegation({ minContextSlot: 1n });
    }
    // It is accepted by `getBlocks`.
    {
        rpc.getBlocks(0n, undefined, { minContextSlot: 1n });
    }
    // It is accepted by `getBlocksWithLimit`.
    {
        rpc.getBlocksWithLimit(0n, 10, { minContextSlot: 1n });
    }
}

// [DESCRIBE] `sortResults` on `getLargestAccounts`.
{
    // It accepts `sortResults`.
    {
        rpc.getLargestAccounts({ sortResults: false });
    }
}

// [DESCRIBE] `recentBlockhash` on `requestAirdrop`.
{
    // It accepts a `Blockhash`.
    {
        rpc.requestAirdrop(null as unknown as Address, 1n as Lamports, {
            recentBlockhash: null as unknown as Blockhash,
        });
    }
    // It rejects a plain string.
    {
        rpc.requestAirdrop(null as unknown as Address, 1n as Lamports, {
            // @ts-expect-error `recentBlockhash` must be a `Blockhash`.
            recentBlockhash: 'not a blockhash',
        });
    }
}
