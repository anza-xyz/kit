import {
    SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH,
    SOLANA_ERROR__TRANSACTION__INVALID_CONFIG_MASK_UNKNOWN_BITS,
    SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED,
    SolanaError,
} from '@solana/errors';

import { getCompiledTransactionMessageEndOffset } from '../message-end-offset';

describe('getCompiledTransactionMessageEndOffset', () => {
    it('returns the end offset of a legacy message', () => {
        // prettier-ignore
        const messageBytes = new Uint8Array([
            /** MESSAGE HEADER */
            1, // numSignerAccounts
            0, // numReadonlySignerAccounts
            1, // numReadonlyNonSignerAccounts

            /** STATIC ADDRESSES */
            2, // numStaticAccounts
            ...new Uint8Array(32).fill(11),
            ...new Uint8Array(32).fill(12),

            /** LIFETIME TOKEN */
            ...new Uint8Array(32).fill(1),

            /** INSTRUCTIONS */
            1, // numInstructions
            1, // programAddressIndex
            1, 0, // accountIndices, prefixed with their count
            3, 7, 8, 9, // data, prefixed with its length
        ]);
        expect(getCompiledTransactionMessageEndOffset(messageBytes)).toBe(messageBytes.length);
    });

    it('returns the end offset of a v0 message with address table lookups', () => {
        // prettier-ignore
        const messageBytes = new Uint8Array([
            /** VERSION */
            128, // 0 + version mask

            /** MESSAGE HEADER */
            1, // numSignerAccounts
            0, // numReadonlySignerAccounts
            1, // numReadonlyNonSignerAccounts

            /** STATIC ADDRESSES */
            2, // numStaticAccounts
            ...new Uint8Array(32).fill(11),
            ...new Uint8Array(32).fill(12),

            /** LIFETIME TOKEN */
            ...new Uint8Array(32).fill(1),

            /** INSTRUCTIONS */
            1, // numInstructions
            1, // programAddressIndex
            2, 0, 2, // accountIndices, prefixed with their count
            3, 7, 8, 9, // data, prefixed with its length

            /** ADDRESS TABLE LOOKUPS */
            1, // numAddressTableLookups
            ...new Uint8Array(32).fill(13), // lookupTableAddress
            1, 0, // writableIndexes, prefixed with their count
            2, 1, 2, // readonlyIndexes, prefixed with their count
        ]);
        expect(getCompiledTransactionMessageEndOffset(messageBytes)).toBe(messageBytes.length);
    });

    it('returns the end offset of a v1 message with config values and instructions', () => {
        // prettier-ignore
        const messageBytes = new Uint8Array([
            /** VERSION */
            129, // 1 + version mask

            /** MESSAGE HEADER */
            1, // numSignerAccounts
            0, // numReadonlySignerAccounts
            1, // numReadonlyNonSignerAccounts

            /** CONFIG MASK */
            0b111, 0, 0, 0, // priority fee (2 bits) and compute unit limit (1 bit)

            /** LIFETIME TOKEN */
            ...new Uint8Array(32).fill(1),

            /** COUNTS */
            1, // numInstructions
            2, // numStaticAccounts

            /** STATIC ADDRESSES */
            ...new Uint8Array(32).fill(11),
            ...new Uint8Array(32).fill(12),

            /** CONFIG VALUES */
            ...new Uint8Array(8).fill(2), // priority fee (u64)
            ...new Uint8Array(4).fill(3), // compute unit limit (u32)

            /** INSTRUCTION HEADERS */
            1, // programAccountIndex
            1, // numInstructionAccounts
            3, 0, // numInstructionDataBytes (u16)

            /** INSTRUCTION PAYLOADS */
            0, // instructionAccountIndices
            7, 8, 9, // instructionData
        ]);
        expect(getCompiledTransactionMessageEndOffset(messageBytes)).toBe(messageBytes.length);
    });

    it('reads length prefixes that take more than one byte', () => {
        // prettier-ignore
        const messageBytes = new Uint8Array([
            /** MESSAGE HEADER */
            1, // numSignerAccounts
            0, // numReadonlySignerAccounts
            1, // numReadonlyNonSignerAccounts

            /** STATIC ADDRESSES */
            2, // numStaticAccounts
            ...new Uint8Array(32).fill(11),
            ...new Uint8Array(32).fill(12),

            /** LIFETIME TOKEN */
            ...new Uint8Array(32).fill(1),

            /** INSTRUCTIONS */
            1, // numInstructions
            1, // programAddressIndex
            0, // accountIndices, prefixed with their count
            0xac, 0x02, ...new Uint8Array(300).fill(7), // data, prefixed with its length (300)
        ]);
        expect(getCompiledTransactionMessageEndOffset(messageBytes)).toBe(messageBytes.length);
    });

    it('starts reading the message at the given offset', () => {
        // prettier-ignore
        const bytes = new Uint8Array([
            /** BYTES BEFORE THE MESSAGE */
            9, 9,

            /** MESSAGE */
            1, 0, 0, // header
            1, ...new Uint8Array(32).fill(11), // static addresses
            ...new Uint8Array(32).fill(1), // lifetime token
            0, // numInstructions
        ]);
        expect(getCompiledTransactionMessageEndOffset(bytes, 2)).toBe(bytes.length);
    });

    it('ignores bytes after the end of the message', () => {
        // prettier-ignore
        const bytes = new Uint8Array([
            /** MESSAGE */
            1, 0, 0, // header
            1, ...new Uint8Array(32).fill(11), // static addresses
            ...new Uint8Array(32).fill(1), // lifetime token
            0, // numInstructions

            /** BYTES AFTER THE MESSAGE */
            9, 9,
        ]);
        expect(getCompiledTransactionMessageEndOffset(bytes)).toBe(bytes.length - 2);
    });

    it('throws when the bytes end before a field the message skips over', () => {
        // prettier-ignore
        const bytes = new Uint8Array([
            1, 0, 0, // header
            1, ...new Uint8Array(32).fill(11), // static addresses
            ...new Uint8Array(32).fill(1), // lifetime token
            1, // numInstructions
            1, // programAddressIndex
            0, // accountIndices, prefixed with their count
            3, 7, 8, // data, prefixed with its length, but missing its last byte
        ]);
        expect(() => getCompiledTransactionMessageEndOffset(bytes)).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH, {
                bytesLength: bytes.length,
                codecDescription: 'compiledTransactionMessage',
                expected: bytes.length + 1,
            }),
        );
    });

    it('throws when the bytes end before a count the message reads', () => {
        // The header, without the number of static accounts that follows it.
        const bytes = new Uint8Array([1, 0, 0]);
        expect(() => getCompiledTransactionMessageEndOffset(bytes)).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH, {
                bytesLength: 3,
                codecDescription: 'compiledTransactionMessage',
                expected: 4,
            }),
        );
    });

    it('throws with the bytes needed so far when the bytes end inside a skipped field before a read', () => {
        // prettier-ignore
        const bytes = new Uint8Array([
            1, 0, 0, // header
            2, ...new Uint8Array(32).fill(11), // two static addresses declared, but only one present
        ]);
        expect(() => getCompiledTransactionMessageEndOffset(bytes)).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH, {
                bytesLength: 36,
                codecDescription: 'compiledTransactionMessage',
                // The header, the count, two addresses, the lifetime token and the first byte of
                // the number of instructions.
                expected: 3 + 1 + 64 + 32 + 1,
            }),
        );
    });

    it('throws when the bytes end inside a length prefix that takes more than one byte', () => {
        // prettier-ignore
        const bytes = new Uint8Array([
            1, 0, 0, // header
            1, ...new Uint8Array(32).fill(11), // static addresses
            ...new Uint8Array(32).fill(1), // lifetime token
            1, // numInstructions
            1, // programAddressIndex
            0, // accountIndices, prefixed with their count
            0xac, // the first byte of a two-byte length prefix for the data
        ]);
        expect(() => getCompiledTransactionMessageEndOffset(bytes)).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH, {
                bytesLength: bytes.length,
                codecDescription: 'compiledTransactionMessage',
                expected: bytes.length + 1,
            }),
        );
    });

    it('counts the bytes the message needs from the given offset', () => {
        // prettier-ignore
        const bytes = new Uint8Array([
            9, 9, // bytes before the message
            1, 0, 0, // header, without the number of static accounts that follows it
        ]);
        expect(() => getCompiledTransactionMessageEndOffset(bytes, 2)).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH, {
                bytesLength: 3,
                codecDescription: 'compiledTransactionMessage',
                expected: 4,
            }),
        );
    });

    it('throws for a v1 message whose config mask sets a bit that is not assigned', () => {
        // prettier-ignore
        const bytes = new Uint8Array([
            129, // 1 + version mask
            1, 0, 0, // header
            0b100000, 0, 0, 0, // config mask, with bit 5 set
            ...new Uint8Array(32).fill(1), // lifetime token
            0, // numInstructions
            1, // numStaticAccounts
            ...new Uint8Array(32).fill(11), // static addresses
            ...new Uint8Array(4).fill(9), // a config value for bit 5
        ]);
        expect(() => getCompiledTransactionMessageEndOffset(bytes)).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__INVALID_CONFIG_MASK_UNKNOWN_BITS, { mask: 0b100000 }),
        );
    });

    it('throws for a message with an unsupported version', () => {
        expect(() => getCompiledTransactionMessageEndOffset(new Uint8Array([130, 1, 0, 0]))).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED, { unsupportedVersion: 2 }),
        );
    });
});
