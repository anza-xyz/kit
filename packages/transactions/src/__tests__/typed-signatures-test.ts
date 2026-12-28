import { getAddressDecoder, getAddressEncoder, isOffCurveAddress, isProgramDerivedAddress } from '@solana/addresses';
import { getBase64Encoder } from '@solana/codecs-strings';
import {
    SOLANA_ERROR__ADDRESSES__PDA_BUMP_SEED_OUT_OF_RANGE,
    SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH,
    SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNER_PUBLIC_KEY_LENGTH,
    SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED,
    SolanaError,
} from '@solana/errors';

import {
    assertIsTypedSignatureBytes,
    ED25519_SIGNATURE_SCHEME,
    encodeTypedSignature,
    getTypedSignatureLength,
    getTypedSignerAddress,
    isSignatureScheme,
    ML_DSA_44_SIGNATURE_SCHEME,
} from '../typed-signatures';

describe('isSignatureScheme', () => {
    it('returns true for supported schemes', () => {
        expect(isSignatureScheme(ED25519_SIGNATURE_SCHEME)).toBe(true);
        expect(isSignatureScheme(ML_DSA_44_SIGNATURE_SCHEME)).toBe(true);
    });
    it('returns false for an unsupported scheme', () => {
        expect(isSignatureScheme(2)).toBe(false);
    });
});

describe('getTypedSignatureLength', () => {
    it('returns 65 bytes for Ed25519', () => {
        expect(getTypedSignatureLength(ED25519_SIGNATURE_SCHEME)).toBe(65);
    });
    it('returns 3734 bytes for ML-DSA-44', () => {
        expect(getTypedSignatureLength(ML_DSA_44_SIGNATURE_SCHEME)).toBe(3734);
    });
    it('throws for an unsupported scheme', () => {
        expect(() => getTypedSignatureLength(2)).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED, { scheme: 2 }),
        );
    });
});

describe('encodeTypedSignature', () => {
    const publicKey = new Uint8Array(1312).fill(1);
    const signature = new Uint8Array(2420).fill(2);

    it('encodes the scheme, bump, public key and signature in order', () => {
        const bytes = encodeTypedSignature({ bump: 253, publicKey, scheme: ML_DSA_44_SIGNATURE_SCHEME, signature });
        expect(bytes).toStrictEqual(new Uint8Array([1, 253, ...publicKey, ...signature]));
    });

    it('throws for a public key of the wrong length', () => {
        expect(() =>
            encodeTypedSignature({
                bump: 255,
                publicKey: publicKey.slice(1),
                scheme: ML_DSA_44_SIGNATURE_SCHEME,
                signature,
            }),
        ).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH, {
                actualLength: 3733,
                expectedLength: 3734,
                scheme: ML_DSA_44_SIGNATURE_SCHEME,
            }),
        );
    });

    it('throws for a signature of the wrong length', () => {
        expect(() =>
            encodeTypedSignature({
                bump: 255,
                publicKey,
                scheme: ML_DSA_44_SIGNATURE_SCHEME,
                signature: signature.slice(1),
            }),
        ).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH, {
                actualLength: 3733,
                expectedLength: 3734,
                scheme: ML_DSA_44_SIGNATURE_SCHEME,
            }),
        );
    });

    it('throws for the Ed25519 signature scheme', () => {
        expect(() =>
            encodeTypedSignature({
                bump: 0,
                publicKey: new Uint8Array(32),
                // @ts-expect-error Ed25519 signatures are stored as plain signature bytes.
                scheme: ED25519_SIGNATURE_SCHEME,
                signature: new Uint8Array(64),
            }),
        ).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED, {
                scheme: ED25519_SIGNATURE_SCHEME,
            }),
        );
    });

    it.each([-1, 256, 1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
        'throws when the bump is %s',
        bump => {
            expect(() =>
                encodeTypedSignature({
                    bump,
                    publicKey,
                    scheme: ML_DSA_44_SIGNATURE_SCHEME,
                    signature,
                }),
            ).toThrow(new SolanaError(SOLANA_ERROR__ADDRESSES__PDA_BUMP_SEED_OUT_OF_RANGE, { bump }));
        },
    );

    it.each([0, 255])('accepts boundary bump %i', bump => {
        const bytes = encodeTypedSignature({ bump, publicKey, scheme: ML_DSA_44_SIGNATURE_SCHEME, signature });
        expect(bytes[1]).toBe(bump);
    });

    it('produces bytes that pass `assertIsTypedSignatureBytes`', () => {
        const bytes = encodeTypedSignature({ bump: 255, publicKey, scheme: ML_DSA_44_SIGNATURE_SCHEME, signature });
        expect(() => assertIsTypedSignatureBytes(bytes)).not.toThrow();
    });
});

describe('getTypedSignerAddress', () => {
    const publicKey = new Uint8Array(1312).map((_, i) => i % 251);

    async function deriveAddressBytes(bump: number) {
        const publicKeyHash = new Uint8Array(await crypto.subtle.digest('SHA-256', publicKey));
        const preimage = new Uint8Array([
            ...new TextEncoder().encode('typed-signer'),
            ML_DSA_44_SIGNATURE_SCHEME,
            ...publicKeyHash,
            bump,
            ...new Uint8Array(32), // The System Program address
            ...new TextEncoder().encode('ProgramDerivedAddress'),
        ]);
        return new Uint8Array(await crypto.subtle.digest('SHA-256', preimage));
    }

    it('derives the address specified by SIMD-0759 with the canonical bump', async () => {
        expect.assertions(4);
        const pda = await getTypedSignerAddress({ publicKey, scheme: ML_DSA_44_SIGNATURE_SCHEME });
        const [address, bump] = pda;
        expect(isProgramDerivedAddress(pda)).toBe(true);
        expect(getAddressEncoder().encode(address)).toStrictEqual(await deriveAddressBytes(bump));
        expect(isOffCurveAddress(address)).toBe(true);
        // The canonical bump is the highest one that yields an off-curve address.
        const higherBumpsOffCurve = await Promise.all(
            Array.from({ length: 255 - bump }, async (_, i) =>
                isOffCurveAddress(getAddressDecoder().decode(await deriveAddressBytes(bump + 1 + i))),
            ),
        );
        expect(higherBumpsOffCurve.every(offCurve => !offCurve)).toBe(true);
    });

    it('matches the ML-DSA-44 address and canonical bump in the Blueshift Rust test vector', async () => {
        expect.assertions(1);
        // Public key for seed 00 01 ... 1f. The Rust test pins the public key hash, address and bump.
        // https://github.com/blueshift-gg/solana-sdk/blob/68650ae75301f169e060698457594c9339b1bb4f/ml-dsa-keypair/src/lib.rs#L211-L230
        const referencePublicKey = getBase64Encoder().encode(
            'TCtTIq2G9ZrHMFR1tlC+ovHPzly6WqJJaUGKxq6KETpNWDwMm8JIz/HiFAExxCCbhsXitvQowzI3QcFwqWVEc+AgNINx/rxhP8Mc6411XV4zTbuDINHM21ImJzN5GqT2k8An6ql6yE+unJVxIxG+2+CjxKKMyjHF7PCCBWLcQCmluXCjL6rMEM2FbBPWKrYrLtAzalsEG4LNKB+WecLM4UDp3F0RtQmtOIhOIVFRh+tFbh78cNrhQnYaegAH8cfm6/UO88NPqxgwoULNqjRuA/A/mm2ZVJdIw78UQwLZglHtHQcM+I1sMLTSqQ5ZLeHtLCJO0Yh1AsTYLtnvTShFIVeUMN+sf+uLAFBtHjPFc8KkK/OMmVJJJ219RJnPKYbfooZv0A6SHDuaA3LS8diVMFhXtljaU/3qFrrlQ+0MGpCiXG+hFS09f1PEz1EFtRDu9JFjwUlu17y8kP/e0/bjuwwwodrNpaQM5z0/JZZHz29BHjK7NhR94+r9BAOKidqQztNTPmhN1JM+ZpVRkdajecSGkCX9DJ5sPSxQaVTgNqR6T8sxlYvqmKcKRmWs0Vp5Df6r+n6zBPEaeDtiQtleuQXk9N7NLWOIe/v6+W9teCyau2Eti4eicJquTvu5D7j/Er9XJLotKmDLv3qPrytKNULlQOun8IKN7sqFI+6uBqJocUFtTwm+dpXLujo3sFfZiPvEY38D9uJQEsGZgRW3CJffTRlaAa9Osor1mKcflsi8BfBW5qjStaVo64xyi8FmleJYAf2eVv8x8pi569UGOAseDnZaWVMO9v7AndSYSf1KoBa2dTccTFGrFVOo8qgw0EkRDTc6vSdW8op4igoqGDuU0XnfYFjyVk8SKgqzzaYV412EDhykaT3cKyJGpu4Nth9LWLUBkCQwOR7oF94gv2e+0iUkIIbtSLGDLc1cy3h5nlcnEJfErg51HycgpEeltGCe69iKHPy9EvcjxFX+VwHWAkg2x8y8fk7XSn/82wNunsRpyyZvHQFDNdtKLd8psf4jlVQ8pEoEkL/9OweQrpk/FCwu4cC3ktCIWYpBasZEA17R58d5Jen1DntjWHEgVuTF0bIknUHaMj6qoLTMZ0wChNQloZnOkoEDT+csJXceXxYqfUilIj/KvrA9bhnG/+urHnn8hsq+QXQN+FXkcwxpwJTBL/1xrHZavTLQS2OQk2zBX5bhjigwmYdjMzw7DlEll51hd3xQRVByzfd9xK7ry42Cokj/RL4NTSVjeDwenpPf/Idli1wOfiqGf+XXgtckf4RMq1gULzr5vcHcbrPOjIO1AbZ8ETjkPv1zR4PyjJGaS7C2x1azmnIjVRVaFXjOlilIzH48LVo5TyqjomwwCKibh+B3N1YUzkVE836hOsFb1IGpA9gglOOeNiQUzDDIlSxJTgDEhskJnud7WMsSNTTLDspV3TbidoMdWX0o7Oa+CWuZS0b8Xh9DW7ArT5rxnH5eovlC5mf4hfQJr1D2LCzgPk22/DKxL6XaWYmzWNqI4q61UQcjMXgQ/gZNI6TJ46K6N7f1eiRL281cqOZgnKJc/zUjuvs2X4olt2CfVy6XqA/k7u/rnkXqzW1WCMSQTKHJA4HY8UzUHiypI690EqslMyHDkudh/DnWa9e5xmf3THYOGEF4Mr2pl82/MDpgxMdGm2UcYuugqCmQqL62GUQvCWirfXt+OnnTZPuUdIwuQnm2HhZe4I18EwmMt1q40uONfTK0/EfCNd6rWw==',
        );
        const pda = await getTypedSignerAddress({ publicKey: referencePublicKey, scheme: ML_DSA_44_SIGNATURE_SCHEME });
        expect(pda).toStrictEqual(['ANs5WiVVQwFjf89gEkMyDbSHCfKm2UznpRjMCkhfaRGz', 253]);
    });

    it('derives different addresses for different public keys', async () => {
        expect.assertions(1);
        const [a] = await getTypedSignerAddress({ publicKey, scheme: ML_DSA_44_SIGNATURE_SCHEME });
        const [b] = await getTypedSignerAddress({
            publicKey: publicKey.map(x => x ^ 1),
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
        });
        expect(a).not.toBe(b);
    });

    it.each([0, 32, 1311, 1313])('throws for an ML-DSA-44 public key of length %i', async actualLength => {
        expect.assertions(1);
        await expect(
            getTypedSignerAddress({
                publicKey: new Uint8Array(actualLength),
                scheme: ML_DSA_44_SIGNATURE_SCHEME,
            }),
        ).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNER_PUBLIC_KEY_LENGTH, {
                actualLength,
                expectedLength: 1312,
                scheme: ML_DSA_44_SIGNATURE_SCHEME,
            }),
        );
    });

    it('throws for the Ed25519 signature scheme', async () => {
        expect.assertions(1);
        await expect(
            getTypedSignerAddress({
                publicKey: new Uint8Array(32),
                // @ts-expect-error Ed25519 does not use typed signer addresses.
                scheme: ED25519_SIGNATURE_SCHEME,
            }),
        ).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED, {
                scheme: ED25519_SIGNATURE_SCHEME,
            }),
        );
    });

    it('throws for an unsupported signature scheme', async () => {
        expect.assertions(1);
        await expect(
            getTypedSignerAddress({
                publicKey,
                // @ts-expect-error Scheme 2 is not supported.
                scheme: 2,
            }),
        ).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED, { scheme: 2 }),
        );
    });
});
