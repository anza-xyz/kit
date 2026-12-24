import { ReadonlyUint8Array, VariableSizeDecoder } from '@solana/codecs-core';
import { getShortU16Decoder, getU16Decoder, getU32Decoder } from '@solana/codecs-numbers';
import {
    SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH,
    SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED,
    SolanaError,
} from '@solana/errors';

import { assertIsValidTransactionConfigMask } from '../v1-transaction-config';
import { getTransactionVersionDecoder } from './transaction-version';

const ADDRESS_BYTE_LENGTH = 32;
const LIFETIME_TOKEN_BYTE_LENGTH = 32;
const HEADER_BYTE_LENGTH = 3;
const V1_CONFIG_VALUE_BYTE_LENGTH = 4;

type Bytes = ReadonlyUint8Array | Uint8Array;

let shortU16Decoder: VariableSizeDecoder<number> | undefined;

/**
 * Returns the offset at which the compiled transaction message that starts at `offset` in the
 * given bytes ends, without decoding the message.
 *
 * This only reads the counts and length prefixes that a message needs to delimit itself, so it is
 * much cheaper than {@link getCompiledTransactionMessageDecoder}, which also decodes every
 * address, instruction and config value. Use it to find where a message ends inside a larger byte
 * array, such as a wire transaction.
 *
 * @param bytes - The bytes that contain the compiled transaction message.
 * @param offset - The offset at which the compiled transaction message starts. Defaults to `0`.
 * @return The offset right after the last byte of the compiled transaction message.
 *
 * @throws {@link SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH} if the bytes end before the message
 * does. Its context gives the number of bytes from `offset` that the message needs so far, and the
 * number of bytes available from `offset`.
 * @throws {@link SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED} if the message has an
 * unsupported version.
 * @throws {@link SOLANA_ERROR__TRANSACTION__INVALID_CONFIG_MASK_UNKNOWN_BITS} or
 * {@link SOLANA_ERROR__TRANSACTION__INVALID_CONFIG_MASK_PRIORITY_FEE_BITS} if a v1 message has a
 * config mask that validators reject.
 *
 * @example
 * ```ts
 * const messageEnd = getCompiledTransactionMessageEndOffset(transactionBytes, offset);
 * const messageBytes = transactionBytes.subarray(offset, messageEnd);
 * ```
 *
 * @see {@link getCompiledTransactionMessageDecoder}
 */
export function getCompiledTransactionMessageEndOffset(bytes: Bytes, offset: number = 0): number {
    assertMessageHasBytes(bytes, offset, offset, 1);
    const [version, afterVersion] = getTransactionVersionDecoder().read(bytes, offset);
    let end = afterVersion;
    switch (version) {
        case 'legacy':
            end = skipLegacyMessageFields(bytes, offset, end);
            break;
        case 0:
            end = skipLegacyMessageFields(bytes, offset, end);
            end = skipAddressTableLookups(bytes, offset, end);
            break;
        case 1:
            end = skipV1MessageFields(bytes, offset, end);
            break;
        default:
            throw new SolanaError(SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED, {
                unsupportedVersion: version satisfies never,
            });
    }
    // Skipped fields are never read, so check that the bytes contain all of them.
    assertMessageHasBytes(bytes, offset, end, 0);
    return end;
}

/**
 * Skips the fields that legacy and v0 messages share after the version: the header, static
 * accounts, lifetime token and instructions.
 */
function skipLegacyMessageFields(bytes: Bytes, preOffset: number, offset: number): number {
    let numStaticAccounts: number;
    [numStaticAccounts, offset] = readShortU16(bytes, preOffset, offset + HEADER_BYTE_LENGTH);
    let numInstructions: number;
    [numInstructions, offset] = readShortU16(
        bytes,
        preOffset,
        offset + numStaticAccounts * ADDRESS_BYTE_LENGTH + LIFETIME_TOKEN_BYTE_LENGTH,
    );
    for (let i = 0; i < numInstructions; i++) {
        offset += 1; // programAddressIndex
        offset = skipShortU16PrefixedBytes(bytes, preOffset, offset); // accountIndices
        offset = skipShortU16PrefixedBytes(bytes, preOffset, offset); // data
    }
    return offset;
}

function skipAddressTableLookups(bytes: Bytes, preOffset: number, offset: number): number {
    let numAddressTableLookups: number;
    [numAddressTableLookups, offset] = readShortU16(bytes, preOffset, offset);
    for (let i = 0; i < numAddressTableLookups; i++) {
        offset += ADDRESS_BYTE_LENGTH; // lookupTableAddress
        offset = skipShortU16PrefixedBytes(bytes, preOffset, offset); // writableIndexes
        offset = skipShortU16PrefixedBytes(bytes, preOffset, offset); // readonlyIndexes
    }
    return offset;
}

function skipV1MessageFields(bytes: Bytes, preOffset: number, offset: number): number {
    let configMask: number, numInstructions: number, numStaticAccounts: number;
    [configMask, offset] = readU32(bytes, preOffset, offset + HEADER_BYTE_LENGTH);
    [numInstructions, offset] = readU8(bytes, preOffset, offset + LIFETIME_TOKEN_BYTE_LENGTH);
    [numStaticAccounts, offset] = readU8(bytes, preOffset, offset);
    // Each bit of the config mask stands for 4 bytes of config values (SIMD-0385). Validators
    // reject masks with unassigned bits, so we do too, rather than guess at their values' size.
    assertIsValidTransactionConfigMask(configMask);
    offset += numStaticAccounts * ADDRESS_BYTE_LENGTH + countSetBits(configMask) * V1_CONFIG_VALUE_BYTE_LENGTH;

    // The instruction headers give the length of each instruction payload, which follow them.
    let instructionPayloadsByteLength = 0;
    for (let i = 0; i < numInstructions; i++) {
        let numInstructionAccounts: number, numInstructionDataBytes: number;
        [numInstructionAccounts, offset] = readU8(bytes, preOffset, offset + 1); // after programAccountIndex
        [numInstructionDataBytes, offset] = readU16(bytes, preOffset, offset);
        instructionPayloadsByteLength += numInstructionAccounts + numInstructionDataBytes;
    }
    return offset + instructionPayloadsByteLength;
}

function countSetBits(value: number): number {
    let count = 0;
    for (let remaining = value; remaining !== 0; remaining >>>= 1) {
        count += remaining & 1;
    }
    return count;
}

function skipShortU16PrefixedBytes(bytes: Bytes, preOffset: number, offset: number): number {
    const [byteLength, afterPrefix] = readShortU16(bytes, preOffset, offset);
    return afterPrefix + byteLength;
}

function readShortU16(bytes: Bytes, preOffset: number, offset: number): [number, number] {
    // A shortU16 takes 1 to 3 bytes: each byte but the last has its continuation bit set. The
    // shortU16 decoder checks its own bytes too, but checking them here first means running out of
    // bytes always throws the same error, relative to the start of the message.
    let byteLength = 1;
    assertMessageHasBytes(bytes, preOffset, offset, byteLength);
    while (byteLength < 3 && bytes[offset + byteLength - 1] & 0b10000000) {
        assertMessageHasBytes(bytes, preOffset, offset, ++byteLength);
    }
    return (shortU16Decoder ??= getShortU16Decoder()).read(bytes, offset);
}

function readU8(bytes: Bytes, preOffset: number, offset: number): [number, number] {
    assertMessageHasBytes(bytes, preOffset, offset, 1);
    return [bytes[offset], offset + 1];
}

function readU16(bytes: Bytes, preOffset: number, offset: number): [number, number] {
    assertMessageHasBytes(bytes, preOffset, offset, 2);
    return getU16Decoder().read(bytes, offset);
}

function readU32(bytes: Bytes, preOffset: number, offset: number): [number, number] {
    assertMessageHasBytes(bytes, preOffset, offset, 4);
    return getU32Decoder().read(bytes, offset);
}

/**
 * Throws unless the bytes contain everything the message that starts at `preOffset` needs up
 * to `offset`, plus `byteLength` more bytes.
 */
function assertMessageHasBytes(bytes: Bytes, preOffset: number, offset: number, byteLength: number): void {
    const expected = offset + byteLength - preOffset;
    const bytesLength = bytes.length - preOffset;
    if (bytesLength < expected) {
        throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH, {
            bytesLength,
            codecDescription: 'compiledTransactionMessage',
            expected,
        });
    }
}
