import { SOLANA_ERROR__CODECS__NUMBER_OUT_OF_RANGE, SolanaError } from '@solana/errors';

import { assertNumberIsBetweenForCodec } from '../assertions';
import { getF32Codec } from '../f32';
import { getF64Codec } from '../f64';
import { getI8Codec } from '../i8';
import { getI16Codec } from '../i16';
import { getI32Codec } from '../i32';
import { getI64Codec } from '../i64';
import { getShortU16Codec } from '../short-u16';
import { getU8Codec } from '../u8';
import { getU16Codec } from '../u16';
import { getU32Codec } from '../u32';
import { getU64Codec } from '../u64';

describe('assertNumberIsBetweenForCodec', () => {
    it('does not throw for values within the inclusive range', () => {
        expect.assertions(3);
        expect(() => assertNumberIsBetweenForCodec('u8', 0, 255, 0)).not.toThrow();
        expect(() => assertNumberIsBetweenForCodec('u8', 0, 255, 255)).not.toThrow();
        expect(() => assertNumberIsBetweenForCodec('u64', 0n, 10n, 5n)).not.toThrow();
    });

    it('throws for NaN against both number and bigint ranges', () => {
        expect.assertions(2);
        expect(() => assertNumberIsBetweenForCodec('u32', 0, 0xffffffff, Number.NaN)).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__NUMBER_OUT_OF_RANGE, {
                codecDescription: 'u32',
                max: 0xffffffff,
                min: 0,
                value: Number.NaN,
            }),
        );
        expect(() => assertNumberIsBetweenForCodec('u64', 0n, 0xffffffffffffffffn, Number.NaN)).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__NUMBER_OUT_OF_RANGE, {
                codecDescription: 'u64',
                max: 0xffffffffffffffffn,
                min: 0n,
                value: Number.NaN,
            }),
        );
    });

    it('throws for Infinity and -Infinity', () => {
        expect.assertions(2);
        expect(() => assertNumberIsBetweenForCodec('u32', 0, 0xffffffff, Number.POSITIVE_INFINITY)).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__NUMBER_OUT_OF_RANGE, {
                codecDescription: 'u32',
                max: 0xffffffff,
                min: 0,
                value: Number.POSITIVE_INFINITY,
            }),
        );
        expect(() => assertNumberIsBetweenForCodec('i32', -0x80000000, 0x7fffffff, Number.NEGATIVE_INFINITY)).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__NUMBER_OUT_OF_RANGE, {
                codecDescription: 'i32',
                max: 0x7fffffff,
                min: -0x80000000,
                value: Number.NEGATIVE_INFINITY,
            }),
        );
    });

    it('rejects NaN across all integer codecs instead of encoding 0 or throwing RangeError', () => {
        expect.assertions(9);
        const integerCodecs = [
            ['u8', getU8Codec(), 0, 0xff],
            ['u16', getU16Codec(), 0, 0xffff],
            ['u32', getU32Codec(), 0, 0xffffffff],
            ['u64', getU64Codec(), 0n, 0xffffffffffffffffn],
            ['i8', getI8Codec(), -0x80, 0x7f],
            ['i16', getI16Codec(), -0x8000, 0x7fff],
            ['i32', getI32Codec(), -0x80000000, 0x7fffffff],
            ['i64', getI64Codec(), -0x8000000000000000n, 0x7fffffffffffffffn],
            ['shortU16', getShortU16Codec(), 0, 0xffff],
        ] as const;

        for (const [codecDescription, codec, min, max] of integerCodecs) {
            expect(() => codec.encode(Number.NaN)).toThrow(
                new SolanaError(SOLANA_ERROR__CODECS__NUMBER_OUT_OF_RANGE, {
                    codecDescription,
                    max,
                    min,
                    value: Number.NaN,
                }),
            );
        }
    });

    it('still allows NaN in floating-point codecs', () => {
        expect.assertions(2);
        expect(Number.isNaN(getF32Codec().decode(getF32Codec().encode(Number.NaN)))).toBe(true);
        expect(Number.isNaN(getF64Codec().decode(getF64Codec().encode(Number.NaN)))).toBe(true);
    });
});
