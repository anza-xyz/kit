import { blake3 } from '@noble/hashes/blake3';
import { Address, getAddressFromPublicKey } from '@solana/addresses';
import { bytesEqual, Decoder, ReadonlyUint8Array } from '@solana/codecs-core';
import { getBase16Decoder, getBase58Decoder } from '@solana/codecs-strings';
import {
    SOLANA_ERROR__TRANSACTION__ADDRESSES_CANNOT_SIGN_TRANSACTION,
    SOLANA_ERROR__TRANSACTION__FEE_PAYER_SIGNATURE_MISSING,
    SOLANA_ERROR__TRANSACTION__SIGNATURES_MISSING,
    SolanaError,
} from '@solana/errors';
import { Signature, SignatureBytes, signBytes } from '@solana/keys';
import { Brand, NominalType } from '@solana/nominal-types';

import { isEmptyTypedSignaturePayload } from './empty-typed-signature';
import { Transaction } from './transaction';

/**
 * Represents a transaction that is signed by all of its required signers. Being fully signed is a
 * prerequisite of functions designed to land transactions on the network.
 */
export type FullySignedTransaction = NominalType<'transactionSignedness', 'fullySigned'>;

/**
 * The ID of a v2 transaction (SIMD-0759): 64 lowercase hex characters encoding the BLAKE3 hash of
 * `solana-tx-message-v1` followed by the transaction's message bytes.
 *
 * A v2 transaction's fee payer signature need not be a 64-byte Ed25519 signature, so the RPC
 * identifies v2 transactions by this ID instead. It returns it from `sendTransaction`,
 * `getSignaturesForAddress` and `logsNotifications`, and accepts it wherever it accepts a
 * transaction signature. It is not a {@link Signature}, so `isSignature` and `assertIsSignature`
 * reject it.
 *
 * This follows the transaction ID prototype in the reference implementation of SIMD-0759, which may
 * still change.
 *
 * @see {@link getSignatureFromTransaction}
 */
export type TransactionId = Brand<string, 'TransactionId'>;

let base16Decoder: Decoder<string> | undefined;
let base58Decoder: Decoder<string> | undefined;

/** The first byte of a v2 transaction message: version 2 with the version flag set. */
const V2_VERSION_BYTE = 0x82;
let v2TransactionIdDomain: Uint8Array | undefined;

/**
 * Returns the {@link TransactionId} of a v2 transaction with the given message bytes.
 */
function getV2TransactionId(messageBytes: ReadonlyUint8Array): TransactionId {
    const hasher = blake3.create({});
    // Encoded lazily so that importing this module has no side effects.
    hasher.update((v2TransactionIdDomain ??= new TextEncoder().encode('solana-tx-message-v1')));
    hasher.update(messageBytes as Uint8Array);
    return (base16Decoder ??= getBase16Decoder()).decode(hasher.digest()) as TransactionId;
}

/**
 * Given a transaction signed by its fee payer, this method will return the {@link Signature} that
 * uniquely identifies it. This string can be used to look up transactions at a later date, for
 * example on a Solana block explorer.
 *
 * For legacy, v0 and v1 transactions this is the fee payer's signature. A v2 transaction
 * (SIMD-0759) is instead identified by its {@link TransactionId}, since its fee payer's signature
 * need not be a 64-byte Ed25519 signature. That ID is returned here typed as a `Signature` until Kit
 * settles on an API for transaction IDs, but it is not a valid signature, so `isSignature` and
 * `assertIsSignature` reject it. It is the value the RPC returns from `sendTransaction` and accepts
 * in `getSignatureStatuses`, `getTransaction` and `signatureNotifications` for v2 transactions. It
 * is experimental and may change.
 *
 * @example
 * ```ts
 * import { getSignatureFromTransaction } from '@solana/transactions';
 *
 * const signature = getSignatureFromTransaction(tx);
 * console.debug(`Inspect this transaction at https://explorer.solana.com/tx/${signature}`);
 * ```
 */
export function getSignatureFromTransaction(transaction: Transaction): Signature {
    // We have ordered signatures from the compiled message accounts
    // first signature is the fee payer
    const signatureBytes = Object.values(transaction.signatures)[0];
    if (!signatureBytes || isEmptyTypedSignaturePayload(signatureBytes)) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__FEE_PAYER_SIGNATURE_MISSING);
    }
    if (transaction.messageBytes[0] === V2_VERSION_BYTE) {
        // Typed as a `Signature` until Kit settles on an API for transaction IDs.
        return getV2TransactionId(transaction.messageBytes) as string as Signature;
    }
    const transactionSignature = (base58Decoder ??= getBase58Decoder()).decode(signatureBytes);
    return transactionSignature as Signature;
}

/**
 * Given an array of `CryptoKey` objects which are private keys pertaining to addresses that are
 * required to sign a transaction, this method will return a new signed transaction of type
 * {@link Transaction}.
 *
 * Though the resulting transaction might have every signature it needs to land on the network, this
 * function will not assert that it does. A partially signed transaction cannot be landed on the
 * network, but can be serialized and deserialized.
 *
 * @example
 * ```ts
 * import { generateKeyPair } from '@solana/keys';
 * import { partiallySignTransaction } from '@solana/transactions';
 *
 * const partiallySignedTransaction = await partiallySignTransaction([myPrivateKey], tx);
 * ```
 *
 * @see {@link signTransaction} if you want to assert that the transaction has all of its required
 * signatures after signing.
 */
export async function partiallySignTransaction<TTransaction extends Transaction>(
    keyPairs: CryptoKeyPair[],
    transaction: TTransaction,
): Promise<TTransaction> {
    let newSignatures: Record<Address, SignatureBytes> | undefined;
    let unexpectedSigners: Set<Address> | undefined;

    await Promise.all(
        keyPairs.map(async keyPair => {
            const address = await getAddressFromPublicKey(keyPair.publicKey);
            const existingSignature = transaction.signatures[address];

            // Check if the address is expected to sign the transaction
            if (existingSignature === undefined) {
                // address is not an expected signer for this transaction
                unexpectedSigners ||= new Set();
                unexpectedSigners.add(address);
                return;
            }

            // Return if there are any unexpected signers already since we won't be using signatures
            if (unexpectedSigners) {
                return;
            }

            const newSignature = await signBytes(keyPair.privateKey, transaction.messageBytes);

            if (existingSignature !== null && bytesEqual(newSignature, existingSignature)) {
                // already have the same signature set
                return;
            }

            newSignatures ||= {};
            newSignatures[address] = newSignature;
        }),
    );

    if (unexpectedSigners && unexpectedSigners.size > 0) {
        const expectedSigners = Object.keys(transaction.signatures);
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__ADDRESSES_CANNOT_SIGN_TRANSACTION, {
            expectedAddresses: expectedSigners,
            unexpectedAddresses: [...unexpectedSigners],
        });
    }

    if (!newSignatures) {
        return transaction;
    }

    return Object.freeze({
        ...transaction,
        signatures: Object.freeze({
            ...transaction.signatures,
            ...newSignatures,
        }),
    });
}

/**
 * Given an array of `CryptoKey` objects which are private keys pertaining to addresses that are
 * required to sign a transaction, this method will return a new signed transaction of type
 * {@link FullySignedTransaction}.
 *
 * This function will throw unless the resulting transaction is fully signed.
 *
 * @example
 * ```ts
 * import { generateKeyPair } from '@solana/keys';
 * import { signTransaction } from '@solana/transactions';
 *
 * const signedTransaction = await signTransaction([myPrivateKey], tx);
 * ```
 *
 * @see {@link partiallySignTransaction} if you want to sign the transaction without asserting that
 * the resulting transaction is fully signed.
 */
export async function signTransaction<TTransaction extends Transaction>(
    keyPairs: CryptoKeyPair[],
    transaction: TTransaction,
): Promise<FullySignedTransaction & TTransaction> {
    const out = await partiallySignTransaction(keyPairs, transaction);
    assertIsFullySignedTransaction(out);
    Object.freeze(out);
    return out;
}

/**
 * Checks whether a given {@link Transaction} is fully signed.
 *
 * @example
 * ```ts
 * import { isFullySignedTransaction } from '@solana/transactions';
 *
 * const transaction = getTransactionDecoder().decode(transactionBytes);
 * if (isFullySignedTransaction(transaction)) {
 *   // At this point we know that the transaction is signed and can be sent to the network.
 * }
 * ```
 */
export function isFullySignedTransaction<TTransaction extends Transaction>(
    transaction: TTransaction,
): transaction is FullySignedTransaction & TTransaction {
    return Object.entries(transaction.signatures).every(
        ([_, signatureBytes]) => !!signatureBytes && !isEmptyTypedSignaturePayload(signatureBytes),
    );
}

/**
 * From time to time you might acquire a {@link Transaction}, that you expect to be fully signed,
 * from an untrusted network API or user input. Use this function to assert that such a transaction
 * is fully signed.
 *
 * @example
 * ```ts
 * import { assertIsFullySignedTransaction } from '@solana/transactions';
 *
 * const transaction = getTransactionDecoder().decode(transactionBytes);
 * try {
 *     // If this type assertion function doesn't throw, then Typescript will upcast `transaction`
 *     // to `FullySignedTransaction`.
 *     assertIsFullySignedTransaction(transaction);
 *     // At this point we know that the transaction is signed and can be sent to the network.
 *     await sendAndConfirmTransaction(transaction, { commitment: 'confirmed' });
 * } catch(e) {
 *     if (isSolanaError(e, SOLANA_ERROR__TRANSACTION__SIGNATURES_MISSING)) {
 *         setError(`Missing signatures for ${e.context.addresses.join(', ')}`);
 *     }
 *     throw;
 * }
 * ```
 */
export function assertIsFullySignedTransaction<TTransaction extends Transaction>(
    transaction: TTransaction,
): asserts transaction is FullySignedTransaction & TTransaction {
    const missingSigs: Address[] = [];
    Object.entries(transaction.signatures).forEach(([address, signatureBytes]) => {
        if (!signatureBytes || isEmptyTypedSignaturePayload(signatureBytes)) {
            missingSigs.push(address as Address);
        }
    });

    if (missingSigs.length > 0) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__SIGNATURES_MISSING, {
            addresses: missingSigs,
        });
    }
}
