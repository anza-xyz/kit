import { getAddressDecoder, getAddressEncoder, isOffCurveAddress, isProgramDerivedAddress } from '@solana/addresses';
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
