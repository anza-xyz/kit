import {
    Address,
    createProgramDerivedAddress,
    getProgramDerivedAddress,
    ProgramDerivedAddress,
    ProgramDerivedAddressBump,
} from '@solana/addresses';
import { ReadonlyUint8Array } from '@solana/codecs-core';
import {
    isSolanaError,
    SOLANA_ERROR__ADDRESSES__INVALID_SEEDS_POINT_ON_CURVE,
    SOLANA_ERROR__ADDRESSES__PDA_BUMP_SEED_OUT_OF_RANGE,
    SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH,
    SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNER_PUBLIC_KEY_LENGTH,
    SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED,
    SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SIGNER_MISMATCH,
    SolanaError,
} from '@solana/errors';
import type { Brand } from '@solana/nominal-types';

/**
 * The identifier of the Ed25519 signature scheme in a v2 transaction (SIMD-0759).
 *
 * An Ed25519 typed signature carries no bump or public key, because an Ed25519 signer's address is
 * its public key.
 */
export const ED25519_SIGNATURE_SCHEME = 0;

/**
 * The identifier of the ML-DSA-44 (FIPS 204) signature scheme in a v2 transaction (SIMD-0759).
 *
 * An ML-DSA-44 typed signature carries a 1-byte bump, a 1,312-byte public key and a 2,420-byte
 * signature.
 */
export const ML_DSA_44_SIGNATURE_SCHEME = 1;

/**
 * A signature scheme that can sign a v2 transaction (SIMD-0759).
 *
 * @see {@link ED25519_SIGNATURE_SCHEME}
 * @see {@link ML_DSA_44_SIGNATURE_SCHEME}
 */
export type SignatureScheme = typeof ED25519_SIGNATURE_SCHEME | typeof ML_DSA_44_SIGNATURE_SCHEME;

/**
 * A signer of a v2 transaction (SIMD-0759) with a known signature scheme, such as a `TypedSigner`
 * from `@solana/signers`.
 *
 * {@link getTransactionMessageSize} uses the scheme of such a signer, when it is present in a v2
 * transaction message, to account for the size of its typed signature.
 *
 * @typeParam TAddress - Supply a string literal to define a signer having a particular address.
 * @typeParam TScheme - The signature scheme of the signer.
 */
export type SignerWithSignatureScheme<
    TAddress extends string = string,
    TScheme extends SignatureScheme = SignatureScheme,
> = Readonly<{
    /** The address of the signer. */
    address: Address<TAddress>;
    /** The signer's signature scheme. */
    scheme: TScheme;
}>;

/**
 * The bytes of a typed signature in a v2 transaction (SIMD-0759): the scheme identifier followed by
 * the signer's bump, public key and signature.
 *
 * Kit stores the 64-byte signature of an Ed25519 signer in a v2 transaction's signatures map as
 * plain {@link SignatureBytes}, as with other transaction versions. Signatures of other schemes are
 * stored as their full typed signature bytes.
 *
 * @see {@link encodeTypedSignature}
 */
export type TypedSignatureBytes = Brand<ReadonlyUint8Array, 'TypedSignatureBytes'>;

type SignatureSchemeLengths = Readonly<{ bumpLength: number; publicKeyLength: number; signatureLength: number }>;

const SIGNATURE_SCHEME_LENGTHS: Readonly<Record<SignatureScheme, SignatureSchemeLengths>> = {
    [ED25519_SIGNATURE_SCHEME]: { bumpLength: 0, publicKeyLength: 0, signatureLength: 64 },
    [ML_DSA_44_SIGNATURE_SCHEME]: { bumpLength: 1, publicKeyLength: 1312, signatureLength: 2420 },
};

/**
 * Checks whether the given number is the identifier of a supported {@link SignatureScheme}.
 *
 * @param putativeScheme - The putative signature scheme identifier.
 *
 * @example
 * ```ts
 * isSignatureScheme(ML_DSA_44_SIGNATURE_SCHEME); // true
 * isSignatureScheme(2); // false
 * ```
 */
export function isSignatureScheme(putativeScheme: number): putativeScheme is SignatureScheme {
    return Object.prototype.hasOwnProperty.call(SIGNATURE_SCHEME_LENGTHS, putativeScheme);
}

function getSignatureSchemeLengths(scheme: number): SignatureSchemeLengths {
    if (!isSignatureScheme(scheme)) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED, { scheme });
    }
    return SIGNATURE_SCHEME_LENGTHS[scheme];
}

/**
 * Returns the total length in bytes of a typed signature using the given scheme, including its
 * 1-byte scheme identifier.
 *
 * @param scheme - The signature scheme identifier.
 * @return The length of a typed signature using `scheme`.
 * @throws {@link SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED} if the scheme is
 * not supported.
 *
 * @example
 * ```ts
 * getTypedSignatureLength(ML_DSA_44_SIGNATURE_SCHEME); // 3734
 * ```
 */
export function getTypedSignatureLength(scheme: number): number {
    const { bumpLength, publicKeyLength, signatureLength } = getSignatureSchemeLengths(scheme);
    return 1 + bumpLength + publicKeyLength + signatureLength;
}

/**
 * Asserts that the given bytes are a well-formed typed signature: that their scheme is supported
 * and that they have the length that scheme requires.
 *
 * @param bytes - The putative typed signature bytes.
 * @throws {@link SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED} if the scheme is
 * not supported.
 * @throws {@link SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH} if the length does not
 * match the scheme.
 */
export function assertIsTypedSignatureBytes(bytes: ReadonlyUint8Array): asserts bytes is TypedSignatureBytes {
    const scheme = bytes[0];
    const expectedLength = getTypedSignatureLength(scheme);
    if (bytes.length !== expectedLength) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH, {
            actualLength: bytes.length,
            expectedLength,
            scheme,
        });
    }
}

/**
 * The parts of a typed signature for a signature scheme other than Ed25519.
 */
export type TypedSignatureInput = Readonly<{
    /** The bump that, with the scheme and public key, derives the signer's address. */
    bump: ProgramDerivedAddressBump | number;
    /** The signer's public key. */
    publicKey: ReadonlyUint8Array;
    /** The signature scheme. */
    scheme: Exclude<SignatureScheme, typeof ED25519_SIGNATURE_SCHEME>;
    /** The signer's signature over the transaction message bytes. */
    signature: ReadonlyUint8Array;
}>;

/**
 * Encodes the typed signature of a signer using a scheme other than Ed25519, so that it can be
 * placed in a v2 transaction's signatures map.
 *
 * @param input - The scheme, bump, public key and signature of the signer.
 * @return The typed signature bytes: `scheme || bump || publicKey || signature`.
 * @throws {@link SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED} if the scheme is
 * not supported by this encoder, including Ed25519.
 * @throws {@link SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH} if the public key or
 * signature has the wrong length for the scheme.
 * @throws {@link SOLANA_ERROR__ADDRESSES__PDA_BUMP_SEED_OUT_OF_RANGE} if `bump` is not an integer
 * in the range [0, 255].
 *
 * @example
 * ```ts
 * import { getAddressEncoder } from '@solana/addresses';
 * import { ml_dsa44 } from '@noble/post-quantum/ml-dsa.js';
 *
 * const [address, bump] = await getTypedSignerAddress({ publicKey, scheme: ML_DSA_44_SIGNATURE_SCHEME });
 * const context = new Uint8Array(getAddressEncoder().encode(address));
 * const signature = ml_dsa44.sign(new Uint8Array(transaction.messageBytes), secretKey, { context });
 * const signedTransaction = {
 *     ...transaction,
 *     signatures: {
 *         ...transaction.signatures,
 *         [address]: encodeTypedSignature({ bump, publicKey, scheme: ML_DSA_44_SIGNATURE_SCHEME, signature }),
 *     },
 * };
 * ```
 *
 * @see {@link getTypedSignerAddress}
 */
export function encodeTypedSignature({ bump, publicKey, scheme, signature }: TypedSignatureInput): TypedSignatureBytes {
    const { bumpLength, publicKeyLength, signatureLength } = getSignatureSchemeLengths(scheme);
    if (bumpLength !== 1) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED, { scheme });
    }
    if (publicKey.length !== publicKeyLength || signature.length !== signatureLength) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH, {
            actualLength: 1 + bumpLength + publicKey.length + signature.length,
            expectedLength: getTypedSignatureLength(scheme),
            scheme,
        });
    }
    if (!Number.isInteger(bump) || bump < 0 || bump > 255) {
        throw new SolanaError(SOLANA_ERROR__ADDRESSES__PDA_BUMP_SEED_OUT_OF_RANGE, {
            bump,
        });
    }
    const bytes = new Uint8Array(1 + bumpLength + publicKeyLength + signatureLength);
    bytes[0] = scheme;
    bytes[1] = bump;
    bytes.set(publicKey, 2);
    bytes.set(signature, 2 + publicKeyLength);
    return bytes as ReadonlyUint8Array as TypedSignatureBytes;
}

const SYSTEM_PROGRAM_ADDRESS = '11111111111111111111111111111111' as Address<'11111111111111111111111111111111'>;

/**
 * Derives the address of a typed signer (SIMD-0759) from its signature scheme and public key,
 * along with the canonical bump to use in its typed signatures.
 *
 * The address is the program derived address of the System Program with the seeds
 * `"typed-signer"`, the scheme identifier and the SHA-256 hash of the public key.
 *
 * @param input - The signature scheme and public key of the signer.
 * @return A tuple of the signer's address and its canonical bump.
 * @throws {@link SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED} if the scheme is
 * not supported for typed signer addresses.
 * @throws {@link SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNER_PUBLIC_KEY_LENGTH} if the public
 * key has the wrong length for the scheme.
 *
 * @example
 * ```ts
 * const [address, bump] = await getTypedSignerAddress({ publicKey, scheme: ML_DSA_44_SIGNATURE_SCHEME });
 * ```
 *
 * @see {@link encodeTypedSignature}
 */
export async function getTypedSignerAddress({
    publicKey,
    scheme,
}: Readonly<{
    publicKey: ReadonlyUint8Array;
    scheme: Exclude<SignatureScheme, typeof ED25519_SIGNATURE_SCHEME>;
}>): Promise<ProgramDerivedAddress> {
    return await getProgramDerivedAddress({
        programAddress: SYSTEM_PROGRAM_ADDRESS,
        seeds: await getTypedSignerSeeds(publicKey, scheme),
    });
}

async function getTypedSignerSeeds(publicKey: ReadonlyUint8Array, scheme: SignatureScheme) {
    const { bumpLength, publicKeyLength } = getSignatureSchemeLengths(scheme);
    if (bumpLength !== 1) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED, { scheme });
    }
    if (publicKey.length !== publicKeyLength) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNER_PUBLIC_KEY_LENGTH, {
            actualLength: publicKey.length,
            expectedLength: publicKeyLength,
            scheme,
        });
    }
    const publicKeyHash = new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array(publicKey)));
    return ['typed-signer', new Uint8Array([scheme]), publicKeyHash];
}

/**
 * Asserts that a typed signature's embedded scheme, bump and public key derive the given signer
 * address (SIMD-0759). The supplied bump need not be canonical.
 *
 * Raw 64-byte Ed25519 signatures and their tagged representation carry no embedded public key
 * or bump, so this function skips the address check for them. It does not verify signature
 * authenticity for any scheme.
 *
 * @param signerAddress - The expected signer address in the transaction's signatures map.
 * @param signature - The signature bytes from the transaction's signatures map or the wire.
 * @throws {@link SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED} if the scheme is
 * not supported.
 * @throws {@link SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH} if the byte length
 * does not match the scheme.
 * @throws {@link SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SIGNER_MISMATCH} if the embedded bump
 * or public key does not derive `signerAddress`.
 *
 * @see {@link getTypedSignerAddress}
 */
export async function assertTypedSignatureMatchesSignerAddress(
    signerAddress: Address,
    signature: ReadonlyUint8Array,
): Promise<void> {
    if (signature.length === SIGNATURE_SCHEME_LENGTHS[ED25519_SIGNATURE_SCHEME].signatureLength) {
        return;
    }
    assertIsTypedSignatureBytes(signature);
    const scheme = signature[0] as SignatureScheme;
    if (scheme === ED25519_SIGNATURE_SCHEME) {
        return;
    }
    const { publicKeyLength } = getSignatureSchemeLengths(scheme);
    const actualBump = signature[1];
    const publicKey = signature.subarray(2, 2 + publicKeyLength);
    const seeds = await getTypedSignerSeeds(publicKey, scheme);
    try {
        const derivedAddress = await createProgramDerivedAddress({
            programAddress: SYSTEM_PROGRAM_ADDRESS,
            seeds: [...seeds, new Uint8Array([actualBump])],
        });
        if (derivedAddress === signerAddress) {
            return;
        }
    } catch (error) {
        if (!isSolanaError(error, SOLANA_ERROR__ADDRESSES__INVALID_SEEDS_POINT_ON_CURVE)) {
            throw error;
        }
    }
    throw new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SIGNER_MISMATCH, {
        actualBump,
        scheme,
        signerAddress,
    });
}
