import type { Signature } from '@solana/keys';
import type { Rpc } from '@solana/rpc-spec';
import type { Reward, SolanaRpcResponse } from '@solana/rpc-types';

import type { GetBlockApi, GetTransactionApi } from '../index';

const rpc = null as unknown as Rpc<GetBlockApi & GetTransactionApi>;

void (async () => {
    // [DESCRIBE] `apiVersion` on the RPC response context.
    {
        // It is an optional string.
        const context = null as unknown as SolanaRpcResponse<null>['context'];
        context.apiVersion satisfies string | undefined;
    }

    // [DESCRIBE] `transactionIndex` on `getTransaction`.
    {
        // It is an optional number.
        const result = await rpc.getTransaction(null as unknown as Signature, { encoding: 'json' }).send();
        result?.transactionIndex satisfies number | undefined;
    }

    // [DESCRIBE] New fields on `getBlock`.
    {
        // `numRewardPartitions` is an optional bigint.
        const block = await rpc.getBlock(1n).send();
        block?.numRewardPartitions satisfies bigint | undefined;
    }
    {
        // `costUnits` is an optional bigint on full transaction meta.
        const block = await rpc.getBlock(1n, { encoding: 'json', transactionDetails: 'full' }).send();
        block?.transactions[0].meta?.costUnits satisfies bigint | undefined;
    }
    {
        // `rewards` is available on accounts-mode transaction meta.
        const block = await rpc.getBlock(1n, { transactionDetails: 'accounts' }).send();
        block?.transactions[0].meta?.rewards satisfies readonly Reward[] | null | undefined;
    }
    {
        // `addressTableLookups` is available on versioned jsonParsed messages.
        const block = await rpc
            .getBlock(1n, { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0, transactionDetails: 'full' })
            .send();
        block?.transactions[0].transaction.message.addressTableLookups satisfies readonly unknown[] | null | undefined;
    }
    {
        // `addressTableLookups` is not available on legacy jsonParsed messages.
        const block = await rpc.getBlock(1n, { encoding: 'jsonParsed', transactionDetails: 'full' }).send();
        // @ts-expect-error `addressTableLookups` only exists on versioned messages.
        void block?.transactions[0].transaction.message.addressTableLookups;
    }

    // [DESCRIBE] `commission` on fee and rent rewards.
    {
        // It is readable on any reward without narrowing.
        const reward = null as unknown as Reward;
        reward.commission satisfies number | null | undefined;
    }
});
