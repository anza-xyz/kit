import { ED25519_SIGNATURE_SCHEME, ML_DSA_44_SIGNATURE_SCHEME, SignerWithSignatureScheme } from '@solana/transactions';

import { TransactionPartialSigner } from '../transaction-partial-signer';
import { createTypedSigner, TypedSigner } from '../typed-signer';

const publicKey = new Uint8Array(1312);

// [DESCRIBE] createTypedSigner
{
    // It returns a typed signer, which is a transaction partial signer.
    {
        const signer = null as unknown as Awaited<ReturnType<typeof createTypedSigner>>;
        signer satisfies TypedSigner;
        signer satisfies TransactionPartialSigner;
    }

    // It is a SignerWithSignatureScheme.
    {
        const signer = null as unknown as TypedSigner<'1111'>;
        signer satisfies SignerWithSignatureScheme<'1111', typeof ML_DSA_44_SIGNATURE_SCHEME>;
    }

    // It accepts a signing function that returns a promise.
    {
        void createTypedSigner({
            publicKey,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
            sign: () => Promise.resolve(new Uint8Array()),
        });
    }

    // It does not accept the Ed25519 scheme.
    {
        void createTypedSigner({
            publicKey,
            // @ts-expect-error Ed25519 signers are key pair signers.
            scheme: ED25519_SIGNATURE_SCHEME,
            sign: () => new Uint8Array(),
        });
    }
}
