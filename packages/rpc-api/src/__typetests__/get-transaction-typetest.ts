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
{
    // Accepts numeric transaction versions alongside base64 instruction data.
    rpc.getTransaction(signature, {
        encoding: 'jsonParsed',
        instructionDataEncoding: 'base64',
        maxSupportedTransactionVersion: 0,
    });
    rpc.getTransaction(signature, {
        encoding: 'json',
        instructionDataEncoding: 'base64',
        maxSupportedTransactionVersion: 0,
    });
}
{
    // Rejects `legacy` alongside base64 instruction data in `jsonParsed` encoding.
    const config = {
        encoding: 'jsonParsed',
        instructionDataEncoding: 'base64',
        maxSupportedTransactionVersion: 'legacy',
    } as const;
    // @ts-expect-error `legacy` is not a supported value
    rpc.getTransaction(signature, config);
}
{
    // Rejects `legacy` alongside base64 instruction data in `json` encoding.
    const config = {
        encoding: 'json',
        instructionDataEncoding: 'base64',
        maxSupportedTransactionVersion: 'legacy',
    } as const;
    // @ts-expect-error `legacy` is not a supported value
    rpc.getTransaction(signature, config);
}
