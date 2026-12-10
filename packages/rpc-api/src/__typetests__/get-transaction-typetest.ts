import type { Signature } from '@solana/keys';
import type { Rpc } from '@solana/rpc-spec';

import type { GetTransactionApi } from '../getTransaction';

const rpc = null as unknown as Rpc<GetTransactionApi>;
const signature = null as unknown as Signature;

// [DESCRIBE] The `commitment` config of getTransaction.
{
    // Accepts `confirmed` and `finalized`.
    rpc.getTransaction(signature, { commitment: 'confirmed', encoding: 'json' });
    rpc.getTransaction(signature, { commitment: 'finalized', encoding: 'json' });
}
{
    // Rejects `processed`, which the server does not support for this method.
    // @ts-expect-error `processed` is not a supported commitment
    rpc.getTransaction(signature, { commitment: 'processed', encoding: 'json' });
}

// [DESCRIBE] The `maxSupportedTransactionVersion` config of getTransaction.
{
    // Accepts numeric transaction versions.
    rpc.getTransaction(signature, { encoding: 'json', maxSupportedTransactionVersion: 0 });
    rpc.getTransaction(signature, { encoding: 'json', maxSupportedTransactionVersion: 1 });
}
{
    // Rejects `legacy`, which the server does not accept.
    // @ts-expect-error `legacy` is not a supported value
    rpc.getTransaction(signature, { encoding: 'json', maxSupportedTransactionVersion: 'legacy' });
}
