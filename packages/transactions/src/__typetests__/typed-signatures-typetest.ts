import { Address } from '@solana/addresses';

import {
    ED25519_SIGNATURE_SCHEME,
    isSignatureScheme,
    ML_DSA_44_SIGNATURE_SCHEME,
    SignatureScheme,
    SignerWithSignatureScheme,
} from '../typed-signatures';

// [DESCRIBE] isSignatureScheme.
{
    // It narrows a number to a supported signature scheme.
    {
        const scheme = null as unknown as number;
        if (isSignatureScheme(scheme)) {
            scheme satisfies SignatureScheme;
        }
    }
}

// [DESCRIBE] SignerWithSignatureScheme.
{
    // It accepts any supported signature scheme by default.
    {
        ({ address: null as unknown as Address, scheme: ED25519_SIGNATURE_SCHEME }) satisfies SignerWithSignatureScheme;
        ({
            address: null as unknown as Address,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
        }) satisfies SignerWithSignatureScheme;
    }

    // It can be restricted to a given address and signature scheme.
    {
        ({
            address: null as unknown as Address<'1111'>,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
        }) satisfies SignerWithSignatureScheme<'1111', typeof ML_DSA_44_SIGNATURE_SCHEME>;
        ({
            address: null as unknown as Address<'1111'>,
            // @ts-expect-error The scheme does not match.
            scheme: ED25519_SIGNATURE_SCHEME,
        }) satisfies SignerWithSignatureScheme<'1111', typeof ML_DSA_44_SIGNATURE_SCHEME>;
    }
}
