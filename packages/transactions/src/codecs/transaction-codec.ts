import { Address, getAddressDecoder } from '@solana/addresses';
import {
    assertByteArrayHasEnoughBytesForCodec,
    combineCodec,
    createDecoder,
    createEncoder,
    fixDecoderSize,
    padRightDecoder,
    ReadonlyUint8Array,
    transformDecoder,
    VariableSizeCodec,
    VariableSizeDecoder,
    VariableSizeEncoder,
} from '@solana/codecs-core';
import {
    getArrayDecoder,
    getBytesDecoder,
    getBytesEncoder,
    getPatternMatchDecoder,
    getPatternMatchEncoder,
    getStructDecoder,
    getStructEncoder,
    getTupleDecoder,
} from '@solana/codecs-data-structures';
import { getShortU16Decoder, getU8Decoder } from '@solana/codecs-numbers';
import {
    SOLANA_ERROR__TRANSACTION__CANNOT_DECODE_EMPTY_TRANSACTION_BYTES,
    SOLANA_ERROR__TRANSACTION__CANNOT_ENCODE_WITH_EMPTY_MESSAGE_BYTES,
    SOLANA_ERROR__TRANSACTION__MALFORMED_MESSAGE_BYTES,
    SOLANA_ERROR__TRANSACTION__MESSAGE_SIGNATURES_MISMATCH,
    SOLANA_ERROR__TRANSACTION__SIGNATURE_COUNT_TOO_HIGH_FOR_TRANSACTION_BYTES,
    SOLANA_ERROR__TRANSACTION__UNEXPECTED_BYTES_AFTER_TYPED_SIGNATURES,
    SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED,
    SOLANA_ERROR__TRANSACTION__VERSION_ZERO_MUST_BE_ENCODED_WITH_SIGNATURES_FIRST,
    SolanaError,
} from '@solana/errors';
import { SignatureBytes } from '@solana/keys';
import { getCompiledTransactionMessageDecoder, getTransactionVersionDecoder } from '@solana/transaction-messages';

import { isEmptyTypedSignaturePayload } from '../empty-typed-signature';
import { SignaturesMap, Transaction, TransactionMessageBytes } from '../transaction';
import { assertIsTypedSignatureBytes, ED25519_SIGNATURE_SCHEME, getTypedSignatureLength } from '../typed-signatures';
import { getSignaturesEncoderWithLength, getSignaturesEncoderWithSizePrefix } from './signatures-encoder';

/**
 * - `signaturesFirst`: legacy and v0 transactions, with a size-prefixed array of 64-byte signatures
 *   before the message.
 * - `messageFirst`: v1 transactions, with 64-byte signatures after the message.
 * - `messageFirstWithTypedSignatures`: v2 transactions (SIMD-0759), with variable-length typed
 *   signatures after the message.
 */
type EnvelopeShape = 'messageFirst' | 'messageFirstWithTypedSignatures' | 'signaturesFirst';

function getEnvelopeShapeForVersion(version: ReturnType<ReturnType<typeof getTransactionVersionDecoder>['decode']>) {
    if (version === 1) return 'messageFirst';
    if (version === 2) return 'messageFirstWithTypedSignatures';
    return 'signaturesFirst';
}

const SIGNATURE_COUNT_FLAG_MASK = 0b10000000;
const VERSION_FLAG_MASK = 0b01111111;

function getEnvelopeShapeFromMessageBytes(messageBytes: ReadonlyUint8Array): EnvelopeShape {
    if (messageBytes.length === 0) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__CANNOT_ENCODE_WITH_EMPTY_MESSAGE_BYTES);
    }

    return getEnvelopeShapeForVersion(getTransactionVersionDecoder().decode(messageBytes));
}

function getEnvelopeShapeFromTransactionBytes(transactionBytes: ReadonlyUint8Array): EnvelopeShape {
    if (transactionBytes.length === 0) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__CANNOT_DECODE_EMPTY_TRANSACTION_BYTES);
    }
    const firstByte = transactionBytes[0];
    if ((firstByte & SIGNATURE_COUNT_FLAG_MASK) === 0) {
        // First byte is a signature count, so signatures come first
        return 'signaturesFirst';
    }
    // If the first byte is not a signature count, then we must have message bytes first,
    // and the first byte of the message must be the version byte
    const version = firstByte & VERSION_FLAG_MASK;
    if (version === 0) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__VERSION_ZERO_MUST_BE_ENCODED_WITH_SIGNATURES_FIRST, {
            firstByte,
            transactionBytes,
        });
    }
    if (version === 1) {
        return 'messageFirst';
    }
    if (version === 2) {
        return 'messageFirstWithTypedSignatures';
    }
    throw new SolanaError(SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED, {
        unsupportedVersion: version,
    });
}

/**
 * Returns an encoder that you can use to encode a {@link Transaction} to a byte array in a wire
 * format appropriate for sending to the Solana network for execution.
 */
export function getTransactionEncoder(): VariableSizeEncoder<Transaction> {
    return getPatternMatchEncoder([
        [
            (transaction: Transaction) =>
                getEnvelopeShapeFromMessageBytes(transaction.messageBytes) === 'signaturesFirst',
            getTransactionEncoderWithSignaturesFirst(),
        ],
        [
            (transaction: Transaction) => getEnvelopeShapeFromMessageBytes(transaction.messageBytes) === 'messageFirst',
            getTransactionEncoderWithMessageFirst(),
        ],
        [
            (transaction: Transaction) =>
                getEnvelopeShapeFromMessageBytes(transaction.messageBytes) === 'messageFirstWithTypedSignatures',
            getTransactionEncoderWithTypedSignatures(),
        ],
    ]);
}

function getTransactionEncoderWithSignaturesFirst(): VariableSizeEncoder<Transaction> {
    return getStructEncoder([
        ['signatures', getSignaturesEncoderWithSizePrefix()],
        ['messageBytes', getBytesEncoder()],
    ]);
}

function getSignatureCountForVersionedOrThrow(messageBytes: ReadonlyUint8Array, offset: number): number {
    if (messageBytes.length < offset + 2) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__MALFORMED_MESSAGE_BYTES, {
            messageBytes,
        });
    }
    return messageBytes[offset + 1]; // second byte
}

function getTransactionEncoderWithMessageFirst(): VariableSizeEncoder<Transaction> {
    const bytesEncoder = getBytesEncoder();

    return createEncoder({
        getSizeFromValue: (transaction: Transaction) => {
            const signatureCount = getSignatureCountForVersionedOrThrow(transaction.messageBytes, 0);
            return transaction.messageBytes.length + signatureCount * 64;
        },
        write: (transaction: Transaction, bytes: Uint8Array, offset: number) => {
            // 1. Encode messageBytes first
            offset = bytesEncoder.write(transaction.messageBytes, bytes, offset);

            // 2. Extract signature count from second byte
            const signatureCount = getSignatureCountForVersionedOrThrow(transaction.messageBytes, 0);

            // 3. Encode signatures with the extracted length
            const signaturesEncoder = getSignaturesEncoderWithLength(signatureCount);
            offset = signaturesEncoder.write(transaction.signatures, bytes, offset);

            return offset;
        },
    });
}

/**
 * Returns a decoder that you can use to convert a byte array in the Solana transaction wire format
 * to a {@link Transaction} object.
 *
 * @example
 * ```ts
 * import { getTransactionDecoder } from '@solana/transactions';
 *
 * const transactionDecoder = getTransactionDecoder();
 * const transaction = transactionDecoder.decode(wireTransactionBytes);
 * for (const [address, signature] in Object.entries(transaction.signatures)) {
 *     console.log(`Signature by ${address}`, signature);
 * }
 * ```
 */

export function getTransactionDecoder(): VariableSizeDecoder<Transaction> {
    return getPatternMatchDecoder([
        [
            (transactionBytes: ReadonlyUint8Array) =>
                getEnvelopeShapeFromTransactionBytes(transactionBytes) === 'signaturesFirst',
            getTransactionDecoderWithSignaturesFirst(),
        ],
        [
            (transactionBytes: ReadonlyUint8Array) =>
                getEnvelopeShapeFromTransactionBytes(transactionBytes) === 'messageFirst',
            getTransactionDecoderWithMessageFirst(),
        ],
        [
            (transactionBytes: ReadonlyUint8Array) =>
                getEnvelopeShapeFromTransactionBytes(transactionBytes) === 'messageFirstWithTypedSignatures',
            getTransactionDecoderWithTypedSignatures(),
        ],
    ]);
}

function getTransactionDecoderWithSignaturesFirst(): VariableSizeDecoder<Transaction> {
    return transformDecoder(
        getStructDecoder([
            ['signatures', getArrayDecoder(fixDecoderSize(getBytesDecoder(), 64), { size: getShortU16Decoder() })],
            ['messageBytes', getBytesDecoder()],
        ]),
        decodePartiallyDecodedLegacyOrV0Transaction,
    );
}

function getTransactionDecoderWithMessageFirst(): VariableSizeDecoder<Transaction> {
    return transformDecoder(
        getPartiallyDecodedTransactionDecoderWithMessageFirst(),
        decodePartiallyDecodedV1Transaction,
    );
}

function getPartiallyDecodedTransactionDecoderWithMessageFirst(): VariableSizeDecoder<PartiallyDecodedTransaction> {
    return createDecoder({
        read(bytes, offset) {
            // 1. Message comes first, so read signature count from message bytes
            const signatureCount = getSignatureCountForVersionedOrThrow(bytes, offset);
            const signatureByteLength = signatureCount * 64;

            // 2. Read the message, which is all bytes except the last {signatureByteLength} bytes
            // Note that this is based on an assumption that we want to read the rest of the input bytes
            // as a transaction, which allows us to avoid decoding the entire message bytes to read each field
            // This is the same logic as using `getBytesDecoder` to read the message bytes when they are trailing
            const messageBytesLength = bytes.length - offset - signatureByteLength;
            if (messageBytesLength < 0) {
                throw new SolanaError(SOLANA_ERROR__TRANSACTION__SIGNATURE_COUNT_TOO_HIGH_FOR_TRANSACTION_BYTES, {
                    numExpectedSignatures: signatureCount,
                    transactionBytes: bytes.subarray(offset),
                    transactionBytesLength: bytes.length - offset,
                });
            }
            const messageBytes = bytes.subarray(offset, offset + messageBytesLength);

            // 3. Read the signature bytes, which are the remaining bytes
            const [signatures, finalOffset] = getArrayDecoder(fixDecoderSize(getBytesDecoder(), 64), {
                size: signatureCount,
            }).read(bytes, offset + messageBytesLength);

            return [
                {
                    messageBytes: messageBytes as unknown as TransactionMessageBytes,
                    signatures,
                },
                finalOffset,
            ];
        },
    });
}

/**
 * Returns a codec that you can use to encode from or decode to a {@link Transaction}
 *
 * @see {@link getTransactionDecoder}
 * @see {@link getTransactionEncoder}
 */
/**
 * The bytes written for an Ed25519 signer that has not signed yet: the Ed25519 scheme identifier
 * followed by 64 zero bytes.
 */
const EMPTY_ED25519_TYPED_SIGNATURE = new Uint8Array(65);

function getTypedSignatureBytesForEncoding(signature: ReadonlyUint8Array | null): ReadonlyUint8Array {
    if (signature == null) {
        return EMPTY_ED25519_TYPED_SIGNATURE;
    }
    if (signature.length === 64) {
        // An Ed25519 signature, stored without its scheme identifier as in every other version.
        const bytes = new Uint8Array(65);
        bytes[0] = ED25519_SIGNATURE_SCHEME;
        bytes.set(signature, 1);
        return bytes;
    }
    assertIsTypedSignatureBytes(signature);
    return signature;
}

function getTransactionEncoderWithTypedSignatures(): VariableSizeEncoder<Transaction> {
    function getTypedSignatures(transaction: Transaction): ReadonlyUint8Array[] {
        const signatureCount = getSignatureCountForVersionedOrThrow(transaction.messageBytes, 0);
        const signatures = Object.values(transaction.signatures);
        if (signatures.length !== signatureCount) {
            throw new SolanaError(SOLANA_ERROR__TRANSACTION__MESSAGE_SIGNATURES_MISMATCH, {
                numRequiredSignatures: signatureCount,
                signaturesLength: signatures.length,
                signerAddresses: Object.keys(transaction.signatures),
            });
        }
        return signatures.map(getTypedSignatureBytesForEncoding);
    }
    return createEncoder({
        getSizeFromValue: (transaction: Transaction) =>
            getTypedSignatures(transaction).reduce((size, signature) => size + signature.length, 0) +
            transaction.messageBytes.length,
        write: (transaction: Transaction, bytes: Uint8Array, offset: number) => {
            const typedSignatures = getTypedSignatures(transaction);
            bytes.set(transaction.messageBytes, offset);
            offset += transaction.messageBytes.length;
            for (const typedSignature of typedSignatures) {
                bytes.set(typedSignature, offset);
                offset += typedSignature.length;
            }
            return offset;
        },
    });
}

function getTransactionDecoderWithTypedSignatures(): VariableSizeDecoder<Transaction> {
    return transformDecoder(
        createDecoder({
            read(bytes, offset): [PartiallyDecodedTransaction, number] {
                // Unlike v1, typed signatures have variable lengths, so the end of the message can
                // only be found by parsing it.
                const [compiledMessage, messageEnd] = getCompiledTransactionMessageDecoder().read(bytes, offset);
                const messageBytes = bytes.subarray(offset, messageEnd);
                const signatureCount = compiledMessage.header.numSignerAccounts;

                const signatures: ReadonlyUint8Array[] = [];
                let nextOffset = messageEnd;
                for (let i = 0; i < signatureCount; i++) {
                    assertByteArrayHasEnoughBytesForCodec('typedSignatureScheme', 1, bytes, nextOffset);
                    const scheme = bytes[nextOffset];
                    const length = getTypedSignatureLength(scheme);
                    assertByteArrayHasEnoughBytesForCodec('typedSignature', length, bytes, nextOffset);
                    signatures.push(
                        scheme === ED25519_SIGNATURE_SCHEME
                            ? // Store Ed25519 signatures without their scheme identifier, as in every other version.
                              bytes.slice(nextOffset + 1, nextOffset + length)
                            : bytes.slice(nextOffset, nextOffset + length),
                    );
                    nextOffset += length;
                }

                if (nextOffset !== bytes.length) {
                    throw new SolanaError(SOLANA_ERROR__TRANSACTION__UNEXPECTED_BYTES_AFTER_TYPED_SIGNATURES, {
                        numUnexpectedBytes: bytes.length - nextOffset,
                    });
                }

                return [{ messageBytes, signatures }, nextOffset];
            },
        }),
        // The v2 message format is identical to v1, so its signer addresses are found the same way.
        decodePartiallyDecodedV1Transaction,
    );
}

export function getTransactionCodec(): VariableSizeCodec<Transaction> {
    return combineCodec(getTransactionEncoder(), getTransactionDecoder());
}

type PartiallyDecodedTransaction = {
    messageBytes: ReadonlyUint8Array;
    signatures: ReadonlyUint8Array[];
};

function decodePartiallyDecodedLegacyOrV0Transaction(transaction: PartiallyDecodedTransaction): Transaction {
    const { messageBytes, signatures } = transaction;

    /*
    Relevant message structure is at the start:
    - transaction version (0 bytes for legacy transactions, 1 byte for versioned transactions)
    - `numRequiredSignatures` (1 byte, we verify this matches the length of signatures)
    - `numReadOnlySignedAccounts` (1 byte, not used here)
    - `numReadOnlyUnsignedAccounts` (1 byte, not used here)
    - static addresses, with signers first. This is an array of addresses, prefixed with a short-u16 length
    */

    const signerAddressesDecoder = getTupleDecoder([
        // read transaction version
        getTransactionVersionDecoder(),
        // read first byte of header, `numSignerAccounts`
        // padRight to skip the next 2 bytes, `numReadOnlySignedAccounts` and `numReadOnlyUnsignedAccounts` which we don't need
        padRightDecoder(getU8Decoder(), 2),
        // read static addresses
        getArrayDecoder(getAddressDecoder(), { size: getShortU16Decoder() }),
    ]);
    const [txVersion, numRequiredSignatures, staticAddresses] = signerAddressesDecoder.decode(messageBytes);

    // v2 messages must use the v2 envelope (typed signatures), which is not supported yet.
    if (txVersion === 2) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED, {
            unsupportedVersion: txVersion,
        });
    }

    // The header cannot require more signatures than there are static addresses. Without this check,
    // `slice` would silently return fewer signer addresses than `numRequiredSignatures`.
    if (numRequiredSignatures > staticAddresses.length) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__MALFORMED_MESSAGE_BYTES, { messageBytes });
    }

    const signerAddresses = staticAddresses.slice(0, numRequiredSignatures);

    // signer addresses and signatures must be the same length
    // we encode an all-zero signature when the signature is missing
    if (signerAddresses.length !== signatures.length) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__MESSAGE_SIGNATURES_MISMATCH, {
            numRequiredSignatures,
            signaturesLength: signatures.length,
            signerAddresses,
        });
    }

    // combine the signer addresses + signatures into the signatures map
    const signaturesMap = makeSignaturesMap(messageBytes, signerAddresses, signatures);

    return {
        messageBytes: messageBytes as TransactionMessageBytes,
        signatures: Object.freeze(signaturesMap),
    };
}

function decodePartiallyDecodedV1Transaction(transaction: PartiallyDecodedTransaction): Transaction {
    const { messageBytes, signatures } = transaction;

    /*
    Relevant message structure is at the start:
    - transaction version (1 byte for versioned transactions)
    - `numRequiredSignatures` (1 byte, we verify this matches the length of signatures)
    - `numReadOnlySignedAccounts` (1 byte, not used here)
    - `numReadOnlyUnsignedAccounts` (1 byte, not used here)
    - transaction config mask (4 bytes, not used here)
    - lifetime specifier (4 bytes, not used here)
    - num instructions (1 byte, not used here)
    - num addresses (1 byte, we verify that it is at least `numRequiredSignatures`)
    - static addresses, with signers first. This is an array of addresses, with no prefix
    */

    const numRequiredSignatures = messageBytes[1]; // second byte

    /**
     * Static addresses start after:
     * - 1 byte transaction version
     * - 3 bytes for the header (`numRequiredSignatures`, `numReadOnlySignedAccounts`, and `numReadOnlyUnsignedAccounts`)
     * - 4 bytes for transaction config mask
     * - 32 bytes for lifetime specifier (a base58-encoded 32-byte blockhash or nonce)
     * - 1 byte for num instructions
     * - 1 byte for num addresses
     */
    const staticAddressOffset = 1 + 3 + 4 + 32 + 1 + 1;

    // The header cannot require more signatures than there are static addresses. Without this check,
    // we would read signer addresses from the bytes that follow the static addresses.
    const numStaticAddresses = messageBytes[staticAddressOffset - 1];
    if (numStaticAddresses === undefined || numRequiredSignatures > numStaticAddresses) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__MALFORMED_MESSAGE_BYTES, { messageBytes });
    }

    const signerAddresses = getArrayDecoder(getAddressDecoder(), { size: numRequiredSignatures }).decode(
        messageBytes,
        staticAddressOffset,
    );

    if (signerAddresses.length !== signatures.length) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__MESSAGE_SIGNATURES_MISMATCH, {
            numRequiredSignatures,
            signaturesLength: signatures.length,
            signerAddresses,
        });
    }

    const signaturesMap = makeSignaturesMap(messageBytes, signerAddresses, signatures);

    return {
        messageBytes: messageBytes as TransactionMessageBytes,
        signatures: signaturesMap,
    };
}

function makeSignaturesMap(
    messageBytes: ReadonlyUint8Array,
    signerAddresses: Address[],
    signatures: ReadonlyUint8Array[],
): SignaturesMap {
    // combine the signer addresses + signatures into the signatures map
    const signaturesMap: SignaturesMap = {};
    signerAddresses.forEach((address, index) => {
        // A duplicate signer would overwrite the signature of its earlier occurrence in the map.
        if (Object.prototype.hasOwnProperty.call(signaturesMap, address)) {
            throw new SolanaError(SOLANA_ERROR__TRANSACTION__MALFORMED_MESSAGE_BYTES, { messageBytes });
        }
        const signatureForAddress = signatures[index];
        if (signatureForAddress.every(b => b === 0) || isEmptyTypedSignaturePayload(signatureForAddress)) {
            signaturesMap[address] = null;
        } else {
            signaturesMap[address] = signatureForAddress as SignatureBytes;
        }
    });

    return Object.freeze(signaturesMap);
}
