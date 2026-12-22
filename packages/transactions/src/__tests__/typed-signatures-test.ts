import {
    address,
    getAddressDecoder,
    getAddressEncoder,
    isOffCurveAddress,
    isProgramDerivedAddress,
} from '@solana/addresses';
import {
    SOLANA_ERROR__ADDRESSES__PDA_BUMP_SEED_OUT_OF_RANGE,
    SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH,
    SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNER_PUBLIC_KEY_LENGTH,
    SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED,
    SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SIGNER_MISMATCH,
    SolanaError,
} from '@solana/errors';

import {
    assertIsTypedSignatureBytes,
    assertTypedSignatureMatchesSignerAddress,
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

describe('assertTypedSignatureMatchesSignerAddress', () => {
    const publicKeyA = new Uint8Array(1312).map((_, i) => (i + 1) % 251);
    const publicKeyB = new Uint8Array(1312).map((_, i) => (i + 73) % 251);
    const signatureBytes = new Uint8Array(2420).fill(7);

    it('resolves for a valid ML-DSA-44 typed signature matching its signer address', async () => {
        expect.assertions(1);
        const [address, bump] = await getTypedSignerAddress({
            publicKey: publicKeyA,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
        });
        const typedSignature = encodeTypedSignature({
            bump,
            publicKey: publicKeyA,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
            signature: signatureBytes,
        });
        await expect(assertTypedSignatureMatchesSignerAddress(address, typedSignature)).resolves.toBeUndefined();
    });

    it('allows raw Ed25519 signature bytes without interpreting the first byte as a scheme', async () => {
        expect.assertions(1);
        const signer = address('11111111111111111111111111111111');
        await expect(
            assertTypedSignatureMatchesSignerAddress(signer, new Uint8Array(64).fill(255)),
        ).resolves.toBeUndefined();
    });

    it('accepts a matching noncanonical bump but rejects it for the canonical address', async () => {
        expect.assertions(3);
        const [canonical, bump] = await getTypedSignerAddress({
            publicKey: publicKeyA,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
        });
        expect(bump).toBe(255);
        const alternate = address('87BtkZYFQrXkEdmZPatFdhPRzP5FWAaRuYnQByHJZN7J');
        const signature = encodeTypedSignature({
            bump: 1,
            publicKey: publicKeyA,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
            signature: signatureBytes,
        });
        await expect(assertTypedSignatureMatchesSignerAddress(alternate, signature)).resolves.toBeUndefined();
        await expect(assertTypedSignatureMatchesSignerAddress(canonical, signature)).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SIGNER_MISMATCH, {
                actualBump: 1,
                scheme: ML_DSA_44_SIGNATURE_SCHEME,
                signerAddress: canonical,
            }),
        );
    });

    it('checks only the framing of a tagged Ed25519 signature', async () => {
        expect.assertions(1);
        const signer = address('H4RdPRWYk3pKw2CkNznxQK6J6herjgQke2pzFJW4GC6x');
        const ed25519TypedSignature = new Uint8Array(65);
        ed25519TypedSignature[0] = ED25519_SIGNATURE_SCHEME;
        await expect(assertTypedSignatureMatchesSignerAddress(signer, ed25519TypedSignature)).resolves.toBeUndefined();
    });

    it('rejects swapped PQ signatures placed under another signer address', async () => {
        expect.assertions(1);
        const [, bumpA] = await getTypedSignerAddress({
            publicKey: publicKeyA,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
        });
        const [addressB] = await getTypedSignerAddress({
            publicKey: publicKeyB,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
        });
        const typedSignatureA = encodeTypedSignature({
            bump: bumpA,
            publicKey: publicKeyA,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
            signature: signatureBytes,
        });
        await expect(assertTypedSignatureMatchesSignerAddress(addressB, typedSignatureA)).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SIGNER_MISMATCH, {
                actualBump: bumpA,
                scheme: ML_DSA_44_SIGNATURE_SCHEME,
                signerAddress: addressB,
            }),
        );
    });

    it('rejects a mutated bump byte', async () => {
        expect.assertions(1);
        const [addressA, bumpA] = await getTypedSignerAddress({
            publicKey: publicKeyA,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
        });
        const mutatedBump = bumpA ^ 1;
        const typedSignature = encodeTypedSignature({
            bump: mutatedBump,
            publicKey: publicKeyA,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
            signature: signatureBytes,
        });
        await expect(assertTypedSignatureMatchesSignerAddress(addressA, typedSignature)).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SIGNER_MISMATCH, {
                actualBump: mutatedBump,
                scheme: ML_DSA_44_SIGNATURE_SCHEME,
                signerAddress: addressA,
            }),
        );
    });

    it('rejects a flipped public key byte', async () => {
        expect.assertions(1);
        const [addressA, bumpA] = await getTypedSignerAddress({
            publicKey: publicKeyA,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
        });
        const flippedPublicKey = new Uint8Array(publicKeyA);
        flippedPublicKey[0] ^= 0x01;
        const typedSignature = encodeTypedSignature({
            bump: bumpA,
            publicKey: flippedPublicKey,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
            signature: signatureBytes,
        });
        await expect(assertTypedSignatureMatchesSignerAddress(addressA, typedSignature)).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SIGNER_MISMATCH, {
                actualBump: bumpA,
                scheme: ML_DSA_44_SIGNATURE_SCHEME,
                signerAddress: addressA,
            }),
        );
    });

    it('rejects an unsupported scheme or invalid typed signature length', async () => {
        expect.assertions(2);
        const [addressA] = await getTypedSignerAddress({
            publicKey: publicKeyA,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
        });
        await expect(assertTypedSignatureMatchesSignerAddress(addressA, new Uint8Array([2, 0]))).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED, { scheme: 2 }),
        );
        await expect(
            assertTypedSignatureMatchesSignerAddress(addressA, new Uint8Array([ML_DSA_44_SIGNATURE_SCHEME, 255])),
        ).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH, {
                actualLength: 2,
                expectedLength: 3734,
                scheme: ML_DSA_44_SIGNATURE_SCHEME,
            }),
        );
    });
});
