import type { Address } from '@solana/addresses';
import { SOLANA_ERROR__TRANSACTION__EXCEEDS_SIZE_LIMIT, SolanaError } from '@solana/errors';
import type {
    TransactionMessage,
    TransactionMessageWithFeePayer,
    TransactionMessageWithinSizeLimit,
} from '@solana/transaction-messages';

import { compileTransaction } from './compile-transaction';
import { getTransactionSize } from './transaction-size';
import { LEGACY_TRANSACTION_SIZE_LIMIT, V1_TRANSACTION_SIZE_LIMIT } from './transaction-size-limits';
import {
    ED25519_SIGNATURE_SCHEME,
    getTypedSignatureLength,
    isSignatureScheme,
    SignerWithSignatureScheme,
} from './typed-signatures';

/**
 * Gets the size in bytes of the transaction that a given transaction message compiles to, once it
 * is fully signed.
 *
 * @example
 * ```ts
 * const transactionSize = getTransactionMessageSize(transactionMessage);
 * ```
 *
 * @remarks
 * In v2 messages (SIMD-0759), a signer that has a `scheme` (see {@link SignerWithSignatureScheme}) is
 * counted with the length of its typed signature. Any other signer is counted as an Ed25519 signer.
 *
 * @see {@link getTypedSignatureLength}
 */
export function getTransactionMessageSize(
    transactionMessage: TransactionMessage & TransactionMessageWithFeePayer,
): number {
    const transaction = compileTransaction(transactionMessage);
    const transactionSize = getTransactionSize(transaction);
    if (transactionMessage.version !== 2) {
        return transactionSize;
    }
    return (
        transactionSize +
        getExtraTypedSignaturesSize(transactionMessage, Object.keys(transaction.signatures) as Address[])
    );
}

// The compiled transaction reserves an Ed25519 typed signature for every signer, so only add the difference.
function getExtraTypedSignaturesSize(
    transactionMessage: TransactionMessage & TransactionMessageWithFeePayer,
    requiredSignerAddresses: readonly Address[],
): number {
    const signatureLengths = new Map<Address, number>();
    const addSigner = (signer: object) => {
        if (isSignerWithSignatureScheme(signer)) {
            signatureLengths.set(signer.address, getTypedSignatureLength(signer.scheme));
        }
    };
    addSigner(transactionMessage.feePayer);
    for (const instruction of transactionMessage.instructions) {
        for (const account of instruction.accounts ?? []) {
            if ('signer' in account && typeof account.signer === 'object' && account.signer) {
                addSigner(account.signer);
            }
        }
    }
    const ed25519SignatureLength = getTypedSignatureLength(ED25519_SIGNATURE_SCHEME);
    let extraSize = 0;
    for (const address of requiredSignerAddresses) {
        extraSize += (signatureLengths.get(address) ?? ed25519SignatureLength) - ed25519SignatureLength;
    }
    return extraSize;
}

function isSignerWithSignatureScheme(value: object): value is SignerWithSignatureScheme {
    return 'scheme' in value && typeof value.scheme === 'number' && isSignatureScheme(value.scheme);
}

/**
 * Returns the maximum allowed compiled size in bytes for a given transaction message.
 *
 * This depends on the version of the transaction message.
 *
 * @example
 * ```ts
 * const sizeLimit = getTransactionMessageSizeLimit(transactionMessage);
 * ```
 */
export function getTransactionMessageSizeLimit(
    transactionMessage: TransactionMessage & TransactionMessageWithFeePayer,
): number {
    // v2 transactions share the v1 size limit (SIMD-0759).
    return transactionMessage.version === 1 || transactionMessage.version === 2
        ? V1_TRANSACTION_SIZE_LIMIT
        : LEGACY_TRANSACTION_SIZE_LIMIT;
}

/**
 * Checks if a transaction message is within the size limit
 * when compiled into a transaction.
 *
 * @typeParam TTransactionMessage - The type of the given transaction message.
 *
 * @example
 * ```ts
 * if (isTransactionMessageWithinSizeLimit(transactionMessage)) {
 *    transactionMessage satisfies TransactionMessageWithinSizeLimit;
 * }
 * ```
 */
export function isTransactionMessageWithinSizeLimit<
    TTransactionMessage extends TransactionMessage & TransactionMessageWithFeePayer,
>(
    transactionMessage: TTransactionMessage,
): transactionMessage is TransactionMessageWithinSizeLimit & TTransactionMessage {
    return getTransactionMessageSize(transactionMessage) <= getTransactionMessageSizeLimit(transactionMessage);
}

/**
 * Asserts that a given transaction message is within the size limit
 * when compiled into a transaction.
 *
 * Throws a {@link SolanaError} of code {@link SOLANA_ERROR__TRANSACTION__EXCEEDS_SIZE_LIMIT}
 * if the transaction message exceeds the size limit.
 *
 * @typeParam TTransactionMessage - The type of the given transaction message.
 *
 * @example
 * ```ts
 * assertIsTransactionMessageWithinSizeLimit(transactionMessage);
 * transactionMessage satisfies TransactionMessageWithinSizeLimit;
 * ```
 */
export function assertIsTransactionMessageWithinSizeLimit<
    TTransactionMessage extends TransactionMessage & TransactionMessageWithFeePayer,
>(
    transactionMessage: TTransactionMessage,
): asserts transactionMessage is TransactionMessageWithinSizeLimit & TTransactionMessage {
    const transactionSize = getTransactionMessageSize(transactionMessage);
    const transactionSizeLimit = getTransactionMessageSizeLimit(transactionMessage);
    if (transactionSize > transactionSizeLimit) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__EXCEEDS_SIZE_LIMIT, {
            transactionSize,
            transactionSizeLimit,
        });
    }
}
