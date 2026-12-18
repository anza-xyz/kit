import type { Signature } from '@solana/keys';
import type { Rpc } from '@solana/rpc-spec';
import type { TransactionId } from '@solana/transactions';

import type { GetSignatureStatusesApi } from '../getSignatureStatuses';

const rpc = null as unknown as Rpc<GetSignatureStatusesApi>;
const signatures = null as unknown as Signature[];

// [DESCRIBE] The config of `getSignatureStatuses`.
{
    // It accepts `commitment` and `minContextSlot`.
    {
        rpc.getSignatureStatuses(signatures, { commitment: 'confirmed', minContextSlot: 1n });
    }
    // It rejects a non-bigint `minContextSlot`.
    {
        // @ts-expect-error `minContextSlot` is a bigint.
        rpc.getSignatureStatuses(signatures, { minContextSlot: 1 });
    }
}

// [DESCRIBE] The signatures of `getSignatureStatuses`.
{
    // It accepts v2 transaction IDs alongside signatures.
    {
        rpc.getSignatureStatuses([...signatures, null as unknown as TransactionId]);
    }
}
