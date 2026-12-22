import { Address } from '@solana/addresses';
import { ReadonlyUint8Array } from '@solana/codecs-core';
import {
    SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH,
    SOLANA_ERROR__TRANSACTION__FEE_PAYER_SIGNATURE_MISSING,
    SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH,
    SOLANA_ERROR__TRANSACTION__MESSAGE_SIGNATURES_MISMATCH,
    SOLANA_ERROR__TRANSACTION__SIGNATURES_MISSING,
    SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED,
    SOLANA_ERROR__TRANSACTION__UNEXPECTED_BYTES_AFTER_TYPED_SIGNATURES,
    SolanaError,
} from '@solana/errors';
import { SignatureBytes } from '@solana/keys';
import { getCompiledTransactionMessageEncoder } from '@solana/transaction-messages';

import {
    assertIsFullySignedTransaction,
    getSignatureFromTransaction,
    isFullySignedTransaction,
} from '../../signatures';
import { Transaction, TransactionMessageBytes } from '../../transaction';
import { getTransactionSize } from '../../transaction-size';
import { encodeTypedSignature, ML_DSA_44_SIGNATURE_SCHEME } from '../../typed-signatures';
import { getTransactionCodec, getTransactionDecoder, getTransactionEncoder } from '../transaction-codec';

const ML_DSA_SIGNER = '7EqQdEULxWcraVx3mXKFjc84LhCkMGZCkRuDpvcMwJeK' as Address;
const ED25519_SIGNER = 'H4RdPRWYk3pKw2CkNznxQK6J6herjgQke2pzFJW4GC6x' as Address;

function getV2MessageBytes(signers: readonly Address[]): TransactionMessageBytes {
    return getCompiledTransactionMessageEncoder().encode({
        configMask: 0,
        configValues: [],
        header: { numReadonlyNonSignerAccounts: 0, numReadonlySignerAccounts: 0, numSignerAccounts: signers.length },
        instructionHeaders: [],
        instructionPayloads: [],
        lifetimeToken: 'J4yED2jcMAHyQUg61DBmm4njmEydUr2WqrV9cdEcDDgL',
        numInstructions: 0,
        numStaticAccounts: signers.length,
        staticAccounts: [...signers],
        version: 2,
    }) as ReadonlyUint8Array as TransactionMessageBytes;
}

const ED25519_SIGNATURE = new Uint8Array(64).fill(7) as SignatureBytes;
const ML_DSA_TYPED_SIGNATURE = encodeTypedSignature({
    bump: 254,
    publicKey: new Uint8Array(1312).fill(8),
    scheme: ML_DSA_44_SIGNATURE_SCHEME,
    signature: new Uint8Array(2420).fill(9),
}) as ReadonlyUint8Array as SignatureBytes;

describe.each([getTransactionEncoder, getTransactionCodec])('Transaction encoder %p for v2 transactions', factory => {
    const encoder = factory();

    it('writes the message followed by an Ed25519 typed signature', () => {
        const messageBytes = getV2MessageBytes([ED25519_SIGNER]);
        const transaction: Transaction = { messageBytes, signatures: { [ED25519_SIGNER]: ED25519_SIGNATURE } };
        expect(encoder.encode(transaction)).toStrictEqual(
            new Uint8Array([...messageBytes, 0 /* Ed25519 scheme */, ...ED25519_SIGNATURE]),
        );
    });

    it('writes an Ed25519 scheme byte and 64 zero bytes for a missing signature', () => {
        const messageBytes = getV2MessageBytes([ED25519_SIGNER]);
        const transaction: Transaction = { messageBytes, signatures: { [ED25519_SIGNER]: null } };
        expect(encoder.encode(transaction)).toStrictEqual(new Uint8Array([...messageBytes, ...new Uint8Array(65)]));
    });

    it('writes non-Ed25519 typed signatures as they are, in signer order', () => {
        const messageBytes = getV2MessageBytes([ML_DSA_SIGNER, ED25519_SIGNER]);
        const transaction: Transaction = {
            messageBytes,
            // eslint-disable-next-line sort-keys-fix/sort-keys-fix -- Signatures are in signer order
            signatures: { [ML_DSA_SIGNER]: ML_DSA_TYPED_SIGNATURE, [ED25519_SIGNER]: ED25519_SIGNATURE },
        };
        const bytes = encoder.encode(transaction);
        expect(bytes).toStrictEqual(
            new Uint8Array([...messageBytes, ...ML_DSA_TYPED_SIGNATURE, 0, ...ED25519_SIGNATURE]),
        );
        expect(getTransactionSize(transaction)).toBe(messageBytes.length + 3734 + 65);
    });

    it('throws for a typed signature with an unsupported scheme', () => {
        const messageBytes = getV2MessageBytes([ED25519_SIGNER]);
        const signature = new Uint8Array([5, ...new Uint8Array(70)]) as SignatureBytes;
        expect(() => encoder.encode({ messageBytes, signatures: { [ED25519_SIGNER]: signature } })).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED, { scheme: 5 }),
        );
    });

    it('throws for a typed signature with the wrong length for its scheme', () => {
        const messageBytes = getV2MessageBytes([ML_DSA_SIGNER]);
        const signature = ML_DSA_TYPED_SIGNATURE.slice(0, 100) as SignatureBytes;
        expect(() => encoder.encode({ messageBytes, signatures: { [ML_DSA_SIGNER]: signature } })).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH, {
                actualLength: 100,
                expectedLength: 3734,
                scheme: ML_DSA_44_SIGNATURE_SCHEME,
            }),
        );
    });

    it('throws when the number of signatures does not match the message', () => {
        const messageBytes = getV2MessageBytes([ML_DSA_SIGNER, ED25519_SIGNER]);
        expect(() => encoder.encode({ messageBytes, signatures: { [ED25519_SIGNER]: null } })).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__MESSAGE_SIGNATURES_MISMATCH, {
                numRequiredSignatures: 2,
                signaturesLength: 1,
                signerAddresses: [ED25519_SIGNER],
            }),
        );
    });
});

describe.each([getTransactionDecoder, getTransactionCodec])('Transaction decoder %p for v2 transactions', factory => {
    const decoder = factory();

    it('round-trips a transaction with mixed typed signatures', () => {
        const transaction: Transaction = {
            messageBytes: getV2MessageBytes([ML_DSA_SIGNER, ED25519_SIGNER]),
            // eslint-disable-next-line sort-keys-fix/sort-keys-fix -- Signatures are in signer order
            signatures: { [ML_DSA_SIGNER]: ML_DSA_TYPED_SIGNATURE, [ED25519_SIGNER]: ED25519_SIGNATURE },
        };
        const decoded = decoder.decode(getTransactionEncoder().encode(transaction));
        expect(decoded).toStrictEqual(transaction);
        expect(Object.keys(decoded.signatures)).toStrictEqual([ML_DSA_SIGNER, ED25519_SIGNER]);
    });

    it('decodes a zeroed Ed25519 typed signature as a missing signature', () => {
        const messageBytes = getV2MessageBytes([ED25519_SIGNER]);
        const decoded = decoder.decode(new Uint8Array([...messageBytes, ...new Uint8Array(65)]));
        expect(decoded).toStrictEqual({ messageBytes, signatures: { [ED25519_SIGNER]: null } });
    });

    it('round-trips an unsigned ML-DSA-44 placeholder without losing the public key or bump', () => {
        const messageBytes = getV2MessageBytes([ML_DSA_SIGNER]);
        const zeroedMlDsaSignature = encodeTypedSignature({
            bump: 254,
            publicKey: new Uint8Array(1312).fill(8),
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
            signature: new Uint8Array(2420),
        });
        const encoded = new Uint8Array([...messageBytes, ...zeroedMlDsaSignature]);
        const decoded = decoder.decode(encoded);
        expect(decoded).toStrictEqual({ messageBytes, signatures: { [ML_DSA_SIGNER]: zeroedMlDsaSignature } });
        expect(getTransactionEncoder().encode(decoded)).toStrictEqual(encoded);
        expect(() => getSignatureFromTransaction(decoded)).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__FEE_PAYER_SIGNATURE_MISSING),
        );
        expect(isFullySignedTransaction(decoded)).toBe(false);
        expect(() => assertIsFullySignedTransaction(decoded)).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__SIGNATURES_MISSING, { addresses: [ML_DSA_SIGNER] }),
        );
    });

    it('keeps a non-zero ML-DSA-44 typed signature as present and fully signed', () => {
        const messageBytes = getV2MessageBytes([ML_DSA_SIGNER]);
        const decoded = decoder.decode(new Uint8Array([...messageBytes, ...ML_DSA_TYPED_SIGNATURE]));
        expect(decoded).toStrictEqual({ messageBytes, signatures: { [ML_DSA_SIGNER]: ML_DSA_TYPED_SIGNATURE } });
        expect(isFullySignedTransaction(decoded)).toBe(true);
        expect(() => assertIsFullySignedTransaction(decoded)).not.toThrow();
    });

    it('throws for an unsupported typed signature scheme', () => {
        const messageBytes = getV2MessageBytes([ED25519_SIGNER]);
        expect(() => decoder.decode(new Uint8Array([...messageBytes, 2, ...new Uint8Array(64)]))).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED, { scheme: 2 }),
        );
    });

    it('throws when the typed signatures do not end at the end of the transaction', () => {
        const messageBytes = getV2MessageBytes([ED25519_SIGNER]);
        expect(() => decoder.decode(new Uint8Array([...messageBytes, 0, ...ED25519_SIGNATURE, 1, 2, 3]))).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__UNEXPECTED_BYTES_AFTER_TYPED_SIGNATURES, {
                numUnexpectedBytes: 3,
            }),
        );
    });

    it('throws when a typed signature is truncated', () => {
        const messageBytes = getV2MessageBytes([ML_DSA_SIGNER]);
        const bytes = new Uint8Array([...messageBytes, ...ML_DSA_TYPED_SIGNATURE.slice(0, 2000)]);
        expect(() => decoder.decode(bytes)).toThrow(
            expect.objectContaining({
                context: expect.objectContaining({ __code: SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH }),
            }),
        );
    });

    it('throws when the signatures are missing entirely', () => {
        const messageBytes = getV2MessageBytes([ED25519_SIGNER]);
        expect(() => decoder.decode(messageBytes)).toThrow(SolanaError);
    });
});
