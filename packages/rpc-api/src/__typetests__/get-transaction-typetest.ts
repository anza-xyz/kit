import type { Signature } from '@solana/keys';
import type { Rpc } from '@solana/rpc-spec';
import type { Base58EncodedBytes, TransactionId, TransactionSignature } from '@solana/rpc-types';

import type {
    GetTransactionApi,
    GetTransactionApiResponseJson,
    GetTransactionApiResponseJsonParsed,
} from '../getTransaction';

const rpc = null as unknown as Rpc<GetTransactionApi>;
const signature = null as unknown as Signature;
const transactionId = null as unknown as TransactionId;

void (async () => {
    // Accepts both Signature and TransactionId and exposes optional transactionId
    {
        const response = await rpc
            .getTransaction(transactionId, { encoding: 'json', maxSupportedTransactionVersion: 2 })
            .send();
        if (response) {
            response.transactionId satisfies TransactionId | undefined;
            response.transaction.signatures satisfies readonly TransactionSignature[];
            // @ts-expect-error v2 signatures can be structured objects rather than base58 strings
            response.transaction.signatures satisfies readonly Base58EncodedBytes[];
        }
    }

    // jsonParsed with maxSupportedTransactionVersion: 2 exposes structured signatures and transactionId
    {
        const response = await rpc
            .getTransaction(transactionId, { encoding: 'jsonParsed', maxSupportedTransactionVersion: 2 })
            .send();
        if (response) {
            response.transactionId satisfies TransactionId | undefined;
            response.transaction.signatures satisfies readonly TransactionSignature[];
        }
    }

    // base64 encoding also exposes optional transactionId
    {
        const response = await rpc
            .getTransaction(transactionId, { encoding: 'base64', maxSupportedTransactionVersion: 2 })
            .send();
        if (response) {
            response.transactionId satisfies TransactionId | undefined;
        }
    }

    // Legacy response (without maxSupportedTransactionVersion) still exposes optional transactionId
    {
        const response = await rpc.getTransaction(signature, { encoding: 'json' }).send();
        if (response) {
            response.transactionId satisfies TransactionId | undefined;
        }
    }
});

// Direct response type checks: pre-v2 keeps base58 string signatures, v2 allows structured signatures
{
    const v0Json = null as unknown as GetTransactionApiResponseJson<0>;
    const v1Json = null as unknown as GetTransactionApiResponseJson<1>;
    const v2Json = null as unknown as GetTransactionApiResponseJson<2>;
    const v2JsonParsed = null as unknown as GetTransactionApiResponseJsonParsed<2>;

    v0Json.transaction.signatures satisfies readonly Base58EncodedBytes[];
    v1Json.transaction.signatures satisfies readonly Base58EncodedBytes[];
    v2Json.transaction.signatures satisfies readonly TransactionSignature[];
    v2JsonParsed.transaction.signatures satisfies readonly TransactionSignature[];
    // @ts-expect-error v2 signatures can be structured objects rather than base58 strings
    v2Json.transaction.signatures satisfies readonly Base58EncodedBytes[];
}
