import { getArrayDecoder } from '@solana/codecs-data-structures';
import { getBase64Encoder } from '@solana/codecs-strings';
import { SOLANA_ERROR__CODECS__EXPECTED_DECODER_TO_CONSUME_ENTIRE_BYTE_ARRAY, SolanaError } from '@solana/errors';

import { getTransactionCodec, getTransactionDecoder, getTransactionEncoder } from '../transaction-codec';

// prettier-ignore
const LEGACY_TRANSACTION_BYTES = new Uint8Array([
    /** SIGNATURES */
    1, // numSignatures
    ...new Uint8Array(64).fill(1),

    /** MESSAGE */
    1, 0, 0, // header
    1, ...new Uint8Array(32).fill(11), // static addresses, prefixed with their count
    ...new Uint8Array(32).fill(2), // lifetime token
    0, // numInstructions
]);

// prettier-ignore
const V0_TRANSACTION_BYTES = new Uint8Array([
    /** SIGNATURES */
    1, // numSignatures
    ...new Uint8Array(64).fill(1),

    /** MESSAGE */
    128, // 0 + version mask
    1, 0, 0, // header
    1, ...new Uint8Array(32).fill(11), // static addresses, prefixed with their count
    ...new Uint8Array(32).fill(2), // lifetime token
    0, // numInstructions
    0, // numAddressTableLookups
]);

// prettier-ignore
const V1_TRANSACTION_BYTES = new Uint8Array([
    /** MESSAGE */
    129, // 1 + version mask
    1, 0, 0, // header
    0, 0, 0, 0, // config mask
    ...new Uint8Array(32).fill(2), // lifetime token
    0, // numInstructions
    1, // numStaticAccounts
    ...new Uint8Array(32).fill(11), // static addresses

    /** SIGNATURES */
    ...new Uint8Array(64).fill(1),
]);

describe.each([getTransactionDecoder, getTransactionCodec])('Transaction decoder %p', decoderFactory => {
    it('throws when bytes follow a legacy transaction', () => {
        expect(() => decoderFactory().decode(new Uint8Array([...LEGACY_TRANSACTION_BYTES, 0]))).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__EXPECTED_DECODER_TO_CONSUME_ENTIRE_BYTE_ARRAY, {
                expectedLength: LEGACY_TRANSACTION_BYTES.length,
                numExcessBytes: 1,
            }),
        );
    });

    it('throws when bytes follow a v0 transaction', () => {
        expect(() => decoderFactory().decode(new Uint8Array([...V0_TRANSACTION_BYTES, 0]))).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__EXPECTED_DECODER_TO_CONSUME_ENTIRE_BYTE_ARRAY, {
                expectedLength: V0_TRANSACTION_BYTES.length,
                numExcessBytes: 1,
            }),
        );
    });

    it('throws when bytes follow a v1 transaction', () => {
        expect(() => decoderFactory().decode(new Uint8Array([...V1_TRANSACTION_BYTES, 0]))).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__EXPECTED_DECODER_TO_CONSUME_ENTIRE_BYTE_ARRAY, {
                expectedLength: V1_TRANSACTION_BYTES.length,
                numExcessBytes: 1,
            }),
        );
    });

    it('throws when a byte is inserted between the message and the signatures of a v1 transaction', () => {
        const signaturesOffset = V1_TRANSACTION_BYTES.length - 64;
        const bytes = new Uint8Array([
            ...V1_TRANSACTION_BYTES.subarray(0, signaturesOffset),
            0,
            ...V1_TRANSACTION_BYTES.subarray(signaturesOffset),
        ]);
        expect(() => decoderFactory().decode(bytes)).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__EXPECTED_DECODER_TO_CONSUME_ENTIRE_BYTE_ARRAY, {
                expectedLength: V1_TRANSACTION_BYTES.length,
                numExcessBytes: 1,
            }),
        );
    });

    it('reads a transaction from the given offset up to its end', () => {
        const bytes = new Uint8Array([7, ...V1_TRANSACTION_BYTES, 0, 0]);
        const [, offset] = decoderFactory().read(bytes, 1);
        expect(offset).toBe(1 + V1_TRANSACTION_BYTES.length);
    });

    it('decodes each transaction of an array of transactions with different versions', () => {
        const decoder = decoderFactory();
        const bytes = new Uint8Array([...V1_TRANSACTION_BYTES, ...LEGACY_TRANSACTION_BYTES, ...V0_TRANSACTION_BYTES]);
        expect(getArrayDecoder(decoder, { size: 3 }).decode(bytes)).toStrictEqual([
            decoder.decode(V1_TRANSACTION_BYTES),
            decoder.decode(LEGACY_TRANSACTION_BYTES),
            decoder.decode(V0_TRANSACTION_BYTES),
        ]);
    });

    it('decodes and re-encodes the v1 transaction from issue #2235 to the same bytes', () => {
        const bytes = getBase64Encoder().encode(
            'gQEAAAAAAAAAAQIDBAUGBwgJCgsMDQ4PEBESExQVFhcYGRobHB0eHwABBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJ',
        );
        expect(getTransactionEncoder().encode(decoderFactory().decode(bytes))).toStrictEqual(bytes);
    });

    it('copies the message of a legacy transaction instead of referencing the given bytes', () => {
        const bytes = new Uint8Array(LEGACY_TRANSACTION_BYTES);
        const { messageBytes } = decoderFactory().decode(bytes);
        const messageBytesBefore = new Uint8Array(messageBytes);
        bytes.fill(0);
        expect(messageBytes).toStrictEqual(messageBytesBefore);
    });

    it('copies the message of a v1 transaction instead of referencing the given bytes', () => {
        const bytes = new Uint8Array(V1_TRANSACTION_BYTES);
        const { messageBytes } = decoderFactory().decode(bytes);
        const messageBytesBefore = new Uint8Array(messageBytes);
        bytes.fill(0);
        expect(messageBytes).toStrictEqual(messageBytesBefore);
    });
});
