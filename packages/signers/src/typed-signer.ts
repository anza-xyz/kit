import { getAddressEncoder, ProgramDerivedAddressBump } from '@solana/addresses';
import { ReadonlyUint8Array } from '@solana/codecs-core';
import { SOLANA_ERROR__SIGNER__TYPED_SIGNER_CANNOT_SIGN_TRANSACTION_VERSION, SolanaError } from '@solana/errors';
import { SignatureBytes } from '@solana/keys';
import { getTransactionVersionDecoder } from '@solana/transaction-messages';
import {
    ED25519_SIGNATURE_SCHEME,
    encodeTypedSignature,
    getTypedSignerAddress,
    SignatureScheme,
    SignerWithSignatureScheme,
} from '@solana/transactions';

import { TransactionPartialSigner } from './transaction-partial-signer';

/**
 * A signature scheme other than Ed25519 that can sign a v2 transaction (SIMD-0759).
 *
 * Ed25519 signers use their public key as their address and sign with plain 64-byte signatures, so
 * they don't need a typed signer; use a {@link KeyPairSigner} instead.
 */
export type TypedSignerScheme = Exclude<SignatureScheme, typeof ED25519_SIGNATURE_SCHEME>;

/**
 * The input of {@link createTypedSigner}.
 */
export type CreateTypedSignerInput = Readonly<{
    /** The signer's public key, encoded as the signature scheme specifies. */
    publicKey: ReadonlyUint8Array;
    /** The signature scheme of the signer, such as {@link ML_DSA_44_SIGNATURE_SCHEME}. */
    scheme: TypedSignerScheme;
    /**
     * Signs the given transaction message bytes with the signer's private key and returns the raw
     * signature, without the scheme identifier, bump or public key.
     *
     * The `context` must be bound into the signature as the signature scheme specifies. For
     * ML-DSA-44, it is the FIPS 204 context string, which is the signer's 32-byte address.
     */
    sign: (
        message: ReadonlyUint8Array,
        context: ReadonlyUint8Array,
    ) => Promise<ReadonlyUint8Array> | ReadonlyUint8Array;
}>;

/**
 * A {@link TransactionPartialSigner} for a typed signer of a v2 transaction (SIMD-0759), such as an
 * ML-DSA-44 key pair.
 *
 * Its address is derived from its signature scheme and public key (see
 * {@link getTypedSignerAddress}), and the signatures it returns are full typed signatures: the
 * scheme identifier followed by the canonical bump, the public key and the signature. It can only
 * sign v2 transactions.
 *
 * @typeParam TAddress - Supply a string literal to define a typed signer having a particular address.
 *
 * @see {@link createTypedSigner}
 */
export type TypedSigner<TAddress extends string = string> = Readonly<{
    /** The canonical bump used to derive the signer's address. */
    bump: ProgramDerivedAddressBump;
    /** The signer's public key. */
    publicKey: ReadonlyUint8Array;
}> &
    SignerWithSignatureScheme<TAddress, TypedSignerScheme> &
    TransactionPartialSigner<TAddress>;

/**
 * Creates a {@link TypedSigner} from a public key and a function that signs with the matching
 * private key.
 *
 * Kit doesn't implement any post-quantum signature scheme itself, so you bring your own signing
 * function, for example from a library or a hardware device. The signer derives its address from
 * the scheme and public key, and wraps each signature in a typed signature (see
 * {@link encodeTypedSignature}) that can be stored in a v2 transaction.
 *
 * Kit calls your signing function with the transaction message bytes and a context to bind into
 * the signature. For ML-DSA-44, this is the FIPS 204 context string, set to the signer's address so
 * that a signature is only valid for the address it was made for.
 *
 * @param input - The signature scheme, public key and signing function of the signer.
 * @return A promise for the typed signer.
 *
 * @example
 * Create an ML-DSA-44 signer with `@noble/post-quantum` and use it to pay for a v2 transaction.
 * ```ts
 * import { ml_dsa44 } from '@noble/post-quantum/ml-dsa.js';
 * import {
 *     createTransactionMessage,
 *     createTypedSigner,
 *     ML_DSA_44_SIGNATURE_SCHEME,
 *     pipe,
 *     setTransactionMessageFeePayerSigner,
 *     signTransactionMessageWithSigners,
 * } from '@solana/kit';
 *
 * const { publicKey, secretKey } = ml_dsa44.keygen();
 * const signer = await createTypedSigner({
 *     publicKey,
 *     scheme: ML_DSA_44_SIGNATURE_SCHEME,
 *     sign: (message, context) => ml_dsa44.sign(message, secretKey, { context }),
 * });
 *
 * const transactionMessage = pipe(
 *     createTransactionMessage({ version: 2 }),
 *     m => setTransactionMessageFeePayerSigner(signer, m),
 *     // Add a lifetime, config and instructions.
 * );
 * const transaction = await signTransactionMessageWithSigners(transactionMessage);
 * ```
 *
 * @throws {@link SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED} if the scheme is
 * not supported for typed signers.
 * @throws {@link SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNER_PUBLIC_KEY_LENGTH} if the public
 * key has the wrong length for the scheme.
 *
 * @remarks
 * When signing, the returned signer throws
 * {@link SOLANA_ERROR__SIGNER__TYPED_SIGNER_CANNOT_SIGN_TRANSACTION_VERSION} if a transaction is not
 * a v2 transaction, and {@link SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH} if a
 * signature returned by `sign` has the wrong length for the scheme.
 *
 * @see {@link TypedSigner}
 * @see {@link getTypedSignerAddress}
 */
export async function createTypedSigner({ publicKey, scheme, sign }: CreateTypedSignerInput): Promise<TypedSigner> {
    const [address, bump] = await getTypedSignerAddress({ publicKey, scheme });
    const versionDecoder = getTransactionVersionDecoder();
    // ML-DSA-44 signatures use the signer's address as their FIPS 204 context string.
    const context = getAddressEncoder().encode(address);

    const out: TypedSigner = {
        address,
        bump,
        publicKey,
        scheme,
        signTransactions: transactions =>
            Promise.all(
                transactions.map(async transaction => {
                    const version = versionDecoder.decode(transaction.messageBytes);
                    if (version !== 2) {
                        throw new SolanaError(SOLANA_ERROR__SIGNER__TYPED_SIGNER_CANNOT_SIGN_TRANSACTION_VERSION, {
                            address,
                            version,
                        });
                    }
                    const signature = await sign(transaction.messageBytes, context);
                    const typedSignature = encodeTypedSignature({ bump, publicKey, scheme, signature });
                    // Until Kit has a structured signature type, a typed signature is stored in
                    // the signatures map in place of the 64-byte signature of an Ed25519 signer.
                    return Object.freeze({ [address]: typedSignature as unknown as SignatureBytes });
                }),
            ),
    };

    return Object.freeze(out);
}
