import {
    combineCodec,
    createDecoder,
    VariableSizeCodec,
    VariableSizeDecoder,
    VariableSizeEncoder,
} from '@solana/codecs-core';
import { SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, SolanaError } from '@solana/errors';

// Largest chunk base B^k such that (B^k - 1) * 2^32 + (2^32 - 1) <= Number.MAX_SAFE_INTEGER.
// This keeps all intermediate 32-bit limb products and quotients exact in IEEE-754 doubles.
const MAX_CHUNK_BASE = 0x1fffff;
const TWO_POW_32 = 0x100000000;

const WORD_SCRATCH_SIZE = 32;
const CHUNK_SCRATCH_SIZE = 64;
let encodeWordScratch: Uint32Array | undefined;
let encodeScratchInUse = false;
let decodeWordScratch: Uint32Array | undefined;
let decodeChunkScratch: Uint32Array | undefined;
let decodeScratchInUse = false;

function getChunkParameters(base: number): { chunkBase: number; chunkDigits: number } {
    let chunkDigits = 1;
    let chunkBase = base;
    if (base > 1) {
        while (chunkBase * base <= MAX_CHUNK_BASE) {
            chunkBase *= base;
            chunkDigits++;
        }
    }
    return { chunkBase, chunkDigits };
}

function zeroWords(words: Uint32Array, length: number): void {
    for (let i = 0; i < length; i++) {
        words[i] = 0;
    }
}

function isPureAscii(str: string): boolean {
    for (let i = 0; i < str.length; i++) {
        if (str.charCodeAt(i) >= 128) {
            return false;
        }
    }
    return true;
}

/**
 * Returns an encoder for base-X encoded strings.
 *
 * This encoder serializes strings using a custom alphabet, treating the length of the alphabet as the base.
 * The encoding process involves converting the input string to a numeric value in base-X, then
 * encoding that value into bytes while preserving leading zeroes.
 *
 * For more details, see {@link getBaseXCodec}.
 *
 * @param alphabet - The set of characters defining the base-X encoding.
 * @returns A `VariableSizeEncoder<string>` for encoding base-X strings.
 *
 * @example
 * Encoding a base-X string using a custom alphabet.
 * ```ts
 * const encoder = getBaseXEncoder('0123456789abcdef');
 * const bytes = encoder.encode('deadface'); // 0xdeadface
 * ```
 *
 * @see {@link getBaseXCodec}
 */
export const getBaseXEncoder = (alphabet: string): VariableSizeEncoder<string> => {
    const isAsciiAlphabet = isPureAscii(alphabet);
    const alphabetChars = isAsciiAlphabet ? undefined : Array.from(alphabet);
    const base = alphabetChars ? alphabetChars.length : alphabet.length;
    if (base > MAX_CHUNK_BASE) {
        throw new RangeError(`Base ${base} exceeds maximum supported base ${MAX_CHUNK_BASE}`);
    }
    const zeroChar = alphabetChars ? (alphabetChars[0] ?? '') : (alphabet[0] ?? '');
    const zeroCharCode = alphabet.charCodeAt(0);

    const asciiLookup = isAsciiAlphabet ? new Int32Array(128).fill(-1) : undefined;
    const unicodeLookup = isAsciiAlphabet ? undefined : new Map<string, number>();
    if (asciiLookup) {
        for (let i = 0; i < base; i++) {
            const code = alphabet.charCodeAt(i);
            if (asciiLookup[code] === -1) {
                asciiLookup[code] = i;
            }
        }
    } else {
        for (let i = 0; i < base; i++) {
            const char = alphabetChars![i];
            if (!unicodeLookup!.has(char)) {
                unicodeLookup!.set(char, i);
            }
        }
    }

    const sizeFactor = base > 1 ? Math.log(base) / Math.log(256) : 0;
    const { chunkDigits } = getChunkParameters(base);
    const wordScratch = (encodeWordScratch ??= new Uint32Array(WORD_SCRATCH_SIZE));

    function convertBaseXToWords(value: string): {
        firstWord: number;
        leadingZeroes: number;
        maxWords: number;
        tailByteCount: number;
        usesSharedScratch: boolean;
        words: Uint32Array;
    } {
        if (typeof value !== 'string') {
            throw new TypeError('Expected a string value');
        }
        if (value.length === 0) {
            return {
                firstWord: 0,
                leadingZeroes: 0,
                maxWords: 0,
                tailByteCount: 0,
                usesSharedScratch: false,
                words: wordScratch,
            };
        }
        if (base === 0) {
            throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet,
                base,
                value,
            });
        }

        let leadingZeroes = 0;
        let valueChars: string[] | undefined;
        let len: number;
        if (asciiLookup) {
            len = value.length;
            while (leadingZeroes < len && value.charCodeAt(leadingZeroes) === zeroCharCode) {
                leadingZeroes++;
            }
        } else {
            valueChars = Array.from(value);
            len = valueChars.length;
            while (leadingZeroes < len && valueChars[leadingZeroes] === zeroChar) {
                leadingZeroes++;
            }
        }
        if (leadingZeroes === len) {
            return {
                firstWord: 0,
                leadingZeroes,
                maxWords: 0,
                tailByteCount: 0,
                usesSharedScratch: false,
                words: wordScratch,
            };
        }

        const tailLen = len - leadingZeroes;
        const maxTailBytes = Math.ceil(tailLen * sizeFactor) + 1;
        const maxWords = Math.ceil(maxTailBytes / 4);
        const usesSharedScratch = !encodeScratchInUse && maxWords <= WORD_SCRATCH_SIZE;
        if (usesSharedScratch) {
            encodeScratchInUse = true;
        }
        const words = usesSharedScratch ? wordScratch : new Uint32Array(maxWords);
        try {
            if (usesSharedScratch) {
                zeroWords(words, maxWords);
            }

            let usedWords = 0;
            let i = leadingZeroes;
            while (i < len) {
                const end = i + chunkDigits < len ? i + chunkDigits : len;
                let chunkVal = 0;
                let mult = 1;
                if (asciiLookup) {
                    for (; i < end; i++) {
                        const code = value.charCodeAt(i);
                        const digit = code < 128 ? asciiLookup[code] : -1;
                        if (digit === -1) {
                            throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                                alphabet,
                                base,
                                value,
                            });
                        }
                        chunkVal = chunkVal * base + digit;
                        mult *= base;
                    }
                } else {
                    for (; i < end; i++) {
                        const digit = unicodeLookup!.get(valueChars![i]);
                        if (digit === undefined) {
                            throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                                alphabet,
                                base,
                                value,
                            });
                        }
                        chunkVal = chunkVal * base + digit;
                        mult *= base;
                    }
                }

                let carry = chunkVal;
                let k = 0;
                for (let j = maxWords - 1; (carry !== 0 || k < usedWords) && j >= 0; j--, k++) {
                    const product = words[j] * mult + carry;
                    words[j] = product >>> 0;
                    carry = Math.floor(product / TWO_POW_32);
                }
                usedWords = k;
            }

            let firstWord = maxWords - usedWords;
            while (firstWord < maxWords && words[firstWord] === 0) {
                firstWord++;
            }
            if (firstWord === maxWords) {
                return { firstWord, leadingZeroes, maxWords, tailByteCount: 0, usesSharedScratch, words };
            }

            const top = words[firstWord];
            const topBytes = top >= 0x1000000 ? 4 : top >= 0x10000 ? 3 : top >= 0x100 ? 2 : 1;
            const tailByteCount = topBytes + (maxWords - 1 - firstWord) * 4;
            return { firstWord, leadingZeroes, maxWords, tailByteCount, usesSharedScratch, words };
        } catch (err) {
            if (usesSharedScratch) {
                zeroWords(words, maxWords);
                encodeScratchInUse = false;
            }
            throw err;
        }
    }

    function writeWordsToBytes(
        words: Uint32Array,
        firstWord: number,
        maxWords: number,
        bytes: Uint8Array,
        startOffset: number,
    ): void {
        let pos = startOffset;
        const top = words[firstWord];
        if (top >= 0x1000000) bytes[pos++] = (top >>> 24) & 0xff;
        if (top >= 0x10000) bytes[pos++] = (top >>> 16) & 0xff;
        if (top >= 0x100) bytes[pos++] = (top >>> 8) & 0xff;
        bytes[pos++] = top & 0xff;

        for (let wi = firstWord + 1; wi < maxWords; wi++) {
            const w = words[wi];
            bytes[pos++] = (w >>> 24) & 0xff;
            bytes[pos++] = (w >>> 16) & 0xff;
            bytes[pos++] = (w >>> 8) & 0xff;
            bytes[pos++] = w & 0xff;
        }
    }

    return Object.freeze({
        encode(value: string): Uint8Array<ArrayBuffer> {
            const { firstWord, leadingZeroes, maxWords, tailByteCount, usesSharedScratch, words } =
                convertBaseXToWords(value);
            try {
                const out = new Uint8Array(leadingZeroes + tailByteCount);
                if (tailByteCount > 0) {
                    writeWordsToBytes(words, firstWord, maxWords, out, leadingZeroes);
                }
                return out;
            } finally {
                if (usesSharedScratch) {
                    zeroWords(words, maxWords);
                    encodeScratchInUse = false;
                }
            }
        },
        getSizeFromValue(value: string): number {
            const { leadingZeroes, maxWords, tailByteCount, usesSharedScratch, words } = convertBaseXToWords(value);
            if (usesSharedScratch) {
                zeroWords(words, maxWords);
                encodeScratchInUse = false;
            }
            return leadingZeroes + tailByteCount;
        },
        write(value: string, bytes: Uint8Array, offset: number): number {
            if (!Number.isInteger(offset) || offset < 0) {
                throw new RangeError('offset is out of bounds');
            }
            const targetLength = bytes.length;
            const { firstWord, leadingZeroes, maxWords, tailByteCount, usesSharedScratch, words } =
                convertBaseXToWords(value);
            try {
                const totalLength = leadingZeroes + tailByteCount;
                if (offset + totalLength > targetLength) {
                    throw new RangeError('offset is out of bounds');
                }
                if (totalLength === 0) {
                    return offset;
                }
                for (let z = 0; z < leadingZeroes; z++) {
                    bytes[offset + z] = 0;
                }
                if (tailByteCount > 0) {
                    writeWordsToBytes(words, firstWord, maxWords, bytes, offset + leadingZeroes);
                }
                return offset + totalLength;
            } finally {
                if (usesSharedScratch) {
                    zeroWords(words, maxWords);
                    encodeScratchInUse = false;
                }
            }
        },
    });
};

/**
 * Returns a decoder for base-X encoded strings.
 *
 * This decoder deserializes base-X encoded strings from a byte array using a custom alphabet.
 * The decoding process converts the byte array into a numeric value in base-10, then
 * maps that value back to characters in the specified base-X alphabet.
 *
 * For more details, see {@link getBaseXCodec}.
 *
 * @param alphabet - The set of characters defining the base-X encoding.
 * @returns A `VariableSizeDecoder<string>` for decoding base-X strings.
 *
 * @example
 * Decoding a base-X string using a custom alphabet.
 * ```ts
 * const decoder = getBaseXDecoder('0123456789abcdef');
 * const value = decoder.decode(new Uint8Array([0xde, 0xad, 0xfa, 0xce])); // "deadface"
 * ```
 *
 * @see {@link getBaseXCodec}
 */
export const getBaseXDecoder = (alphabet: string): VariableSizeDecoder<string> => {
    const isAsciiAlphabet = isPureAscii(alphabet);
    const alphabetChars = isAsciiAlphabet ? undefined : Array.from(alphabet);
    const base = alphabetChars ? alphabetChars.length : alphabet.length;
    if (base > MAX_CHUNK_BASE) {
        throw new RangeError(`Base ${base} exceeds maximum supported base ${MAX_CHUNK_BASE}`);
    }
    const zeroChar = alphabetChars ? (alphabetChars[0] ?? '') : (alphabet[0] ?? '');
    const { chunkBase, chunkDigits } = getChunkParameters(base);
    const inverseSizeFactor = base > 1 ? Math.log(256) / Math.log(chunkBase) : 0;
    const wordScratch = (decodeWordScratch ??= new Uint32Array(WORD_SCRATCH_SIZE));
    const chunkScratch = (decodeChunkScratch ??= new Uint32Array(CHUNK_SCRATCH_SIZE));

    return createDecoder({
        read(rawBytes, offset = 0): [string, number] {
            const normalizedOffset = Number.isNaN(offset) ? 0 : Math.trunc(offset);
            const end = rawBytes.length;
            const start = normalizedOffset < 0 ? Math.max(0, end + normalizedOffset) : normalizedOffset;
            if (start >= end) return ['', end];

            if (base === 0) {
                throw new RangeError('Alphabet must contain at least one character');
            }

            // Handle leading zeroes.
            let trailIndex = start;
            while (trailIndex < end && rawBytes[trailIndex] === 0) {
                trailIndex++;
            }
            const leadingZeroCount = trailIndex - start;
            if (trailIndex === end) {
                return [zeroChar.repeat(leadingZeroCount), end];
            }

            if (base < 2) {
                throw new RangeError('Base must be at least 2 to decode non-zero bytes');
            }

            // Pack the non-zero byte tail into big-endian 32-bit limbs.
            const tailByteCount = end - trailIndex;
            const wordCount = Math.ceil(tailByteCount / 4);
            const maxChunks = Math.ceil(tailByteCount * inverseSizeFactor) + 2;
            const usesSharedScratch =
                !decodeScratchInUse && wordCount <= WORD_SCRATCH_SIZE && maxChunks <= CHUNK_SCRATCH_SIZE;
            if (usesSharedScratch) {
                decodeScratchInUse = true;
            }
            const words = usesSharedScratch ? wordScratch : new Uint32Array(wordCount);
            const chunks = usesSharedScratch ? chunkScratch : new Uint32Array(maxChunks);
            let chunkCount = 0;
            try {
                const firstWordBytes = tailByteCount & 3 || 4;
                let p = trailIndex;
                let w0 = 0;
                for (let b = 0; b < firstWordBytes; b++) {
                    w0 = (w0 << 8) | rawBytes[p++];
                }
                words[0] = w0 >>> 0;
                for (let wi = 1; wi < wordCount; wi++) {
                    words[wi] =
                        ((rawBytes[p] << 24) | (rawBytes[p + 1] << 16) | (rawBytes[p + 2] << 8) | rawBytes[p + 3]) >>>
                        0;
                    p += 4;
                }

                // Repeatedly divide the 32-bit limbs by `chunkBase` (= base^chunkDigits).
                let firstNonZero = 0;
                while (firstNonZero < wordCount) {
                    let rem = 0;
                    for (let wi = firstNonZero; wi < wordCount; wi++) {
                        const val = rem * TWO_POW_32 + words[wi];
                        const q = Math.floor(val / chunkBase);
                        rem = val - q * chunkBase;
                        words[wi] = q;
                    }
                    chunks[chunkCount++] = rem;
                    while (firstNonZero < wordCount && words[firstNonZero] === 0) {
                        firstNonZero++;
                    }
                }

                // Emit the most-significant chunk without leading zeroes, then each remaining
                // chunk with exact `chunkDigits` width (left-padded with `zeroChar`).
                const lookup = alphabetChars ?? alphabet;
                let result = leadingZeroCount > 0 ? zeroChar.repeat(leadingZeroCount) : '';
                let topChunk = chunks[chunkCount - 1];
                let topStr = '';
                while (topChunk > 0) {
                    const q = (topChunk / base) | 0;
                    topStr = lookup[topChunk - q * base] + topStr;
                    topChunk = q;
                }
                result += topStr;

                for (let ci = chunkCount - 2; ci >= 0; ci--) {
                    let rem = chunks[ci];
                    let chunkStr = '';
                    for (let d = 0; d < chunkDigits; d++) {
                        const q = (rem / base) | 0;
                        chunkStr = lookup[rem - q * base] + chunkStr;
                        rem = q;
                    }
                    result += chunkStr;
                }

                return [result, end];
            } finally {
                if (usesSharedScratch) {
                    zeroWords(words, wordCount);
                    if (chunkCount > 0) {
                        zeroWords(chunks, chunkCount);
                    }
                    decodeScratchInUse = false;
                }
            }
        },
    });
};

/**
 * Returns a codec for encoding and decoding base-X strings.
 *
 * This codec serializes strings using a custom alphabet, treating the length of the alphabet as the base.
 * The encoding process converts the input string into a numeric value in base-X, which is then encoded as bytes.
 * The decoding process reverses this transformation to reconstruct the original string.
 *
 * This codec supports leading zeroes by treating the first character of the alphabet as the zero character.
 *
 * @param alphabet - The set of characters defining the base-X encoding.
 * @returns A `VariableSizeCodec<string>` for encoding and decoding base-X strings.
 *
 * @example
 * Encoding and decoding a base-X string using a custom alphabet.
 * ```ts
 * const codec = getBaseXCodec('0123456789abcdef');
 * const bytes = codec.encode('deadface'); // 0xdeadface
 * const value = codec.decode(bytes);      // "deadface"
 * ```
 *
 * @remarks
 * This codec does not enforce a size boundary. It will encode and decode all bytes necessary to represent the string.
 *
 * If you need a fixed-size base-X codec, consider using {@link fixCodecSize}.
 *
 * ```ts
 * const codec = fixCodecSize(getBaseXCodec('0123456789abcdef'), 8);
 * ```
 *
 * If you need a size-prefixed base-X codec, consider using {@link addCodecSizePrefix}.
 *
 * ```ts
 * const codec = addCodecSizePrefix(getBaseXCodec('0123456789abcdef'), getU32Codec());
 * ```
 *
 * Separate {@link getBaseXEncoder} and {@link getBaseXDecoder} functions are available.
 *
 * ```ts
 * const bytes = getBaseXEncoder('0123456789abcdef').encode('deadface');
 * const value = getBaseXDecoder('0123456789abcdef').decode(bytes);
 * ```
 *
 * @see {@link getBaseXEncoder}
 * @see {@link getBaseXDecoder}
 */
export const getBaseXCodec = (alphabet: string): VariableSizeCodec<string> =>
    combineCodec(getBaseXEncoder(alphabet), getBaseXDecoder(alphabet));
