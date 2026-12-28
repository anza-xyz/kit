import { SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, SolanaError } from '@solana/errors';

import { assertValidBaseString } from '../assertions';
import { getBaseXCodec, getBaseXDecoder, getBaseXEncoder } from '../baseX';

describe('getBaseXCodec', () => {
    it('treats regex metacharacters in custom alphabets literally', () => {
        const dotCodec = getBaseXCodec('.ab');
        expect(dotCodec.encode('.ab')).toStrictEqual(new Uint8Array([0, 5]));
        expect(dotCodec.decode(new Uint8Array([0, 5]))).toBe('.ab');
        expect(() => dotCodec.encode('x')).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet: '.ab',
                base: 3,
                value: 'x',
            }),
        );
        expect(() => assertValidBaseString('.ab', 'x')).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet: '.ab',
                base: 3,
                value: 'x',
            }),
        );

        const dollarCodec = getBaseXCodec('$ab');
        expect(dollarCodec.decode(dollarCodec.encode('$ba'))).toBe('$ba');
        expect(() => assertValidBaseString('$ab', 'z')).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet: '$ab',
                base: 3,
                value: 'z',
            }),
        );

        const plusDashCodec = getBaseXCodec('+-/');
        expect(plusDashCodec.decode(plusDashCodec.encode('+/-'))).toBe('+/-');
        expect(() => assertValidBaseString('+-/', ',')).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet: '+-/',
                base: 3,
                value: ',',
            }),
        );

        const dashRangeCodec = getBaseXCodec('a-z');
        expect(dashRangeCodec.encode('a-z')).toStrictEqual(new Uint8Array([0, 5]));
        expect(dashRangeCodec.decode(new Uint8Array([0, 5]))).toBe('a-z');
        expect(() => dashRangeCodec.encode('m')).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet: 'a-z',
                base: 3,
                value: 'm',
            }),
        );
        expect(() => assertValidBaseString('a-z', 'm')).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet: 'a-z',
                base: 3,
                value: 'm',
            }),
        );
    });

    it('round-trips base 2 strings and bytes', () => {
        const base2 = getBaseXCodec('01');
        const bytes = new Uint8Array([0, 0, 0xde, 0xad, 0xbe, 0xef]);
        const encoded = base2.decode(bytes);
        expect(encoded).toBe('0011011110101011011011111011101111');
        expect(base2.getSizeFromValue(encoded)).toBe(bytes.length);
        expect(base2.encode(encoded)).toStrictEqual(bytes);
    });

    it('round-trips non-ASCII and surrogate-pair emoji alphabets by code point', () => {
        const emojiAlphabet = '😀😎🔥🚀';
        const emojiCodec = getBaseXCodec(emojiAlphabet);
        const bytes = new Uint8Array([0, 0x1b, 0xff]);
        const encoded = emojiCodec.decode(bytes);
        expect(encoded).toBe('😀😎🔥🚀🚀🚀🚀🚀');
        expect(emojiCodec.getSizeFromValue(encoded)).toBe(bytes.length);
        expect(emojiCodec.encode(encoded)).toStrictEqual(bytes);
        expect(() => emojiCodec.encode('😀a')).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet: emojiAlphabet,
                base: 4,
                value: '😀a',
            }),
        );
        expect(() => assertValidBaseString(emojiAlphabet, '😀a')).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet: emojiAlphabet,
                base: 4,
                value: '😀a',
            }),
        );
        // Surrogate-pair recombination (`🔞` = high surrogate of `😀` + low surrogate of `𝄞`) must be rejected.
        expect(() => assertValidBaseString('😀𝄞', '🔞')).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet: '😀𝄞',
                base: 2,
                value: '🔞',
            }),
        );
    });

    it('throws TypeError on non-string values including boxed strings and match-like objects', () => {
        const hexCodec = getBaseXCodec('0123456789abcdef');
        let leakedRegex: RegExp | undefined;
        const matchLike = {
            match(re: RegExp) {
                leakedRegex = re;
                return ['01'];
            },
        };
        expect(() => assertValidBaseString('01', new String('1') as unknown as string)).toThrow(TypeError);
        expect(() => assertValidBaseString('01', matchLike as unknown as string)).toThrow(TypeError);
        expect(leakedRegex).toBeUndefined();
        expect(() => assertValidBaseString('01', '10')).not.toThrow();
        expect(() => assertValidBaseString('01', '2')).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet: '01',
                base: 2,
                value: '2',
            }),
        );

        for (const invalid of [123, new String('ff'), { value: 'ff' }, null, undefined]) {
            expect(() => assertValidBaseString('0123456789abcdef', invalid as unknown as string)).toThrow(TypeError);
            expect(() => hexCodec.encode(invalid as unknown as string)).toThrow(TypeError);
            expect(() => hexCodec.getSizeFromValue(invalid as unknown as string)).toThrow(TypeError);
            expect(() => hexCodec.write(invalid as unknown as string, new Uint8Array(16), 0)).toThrow(TypeError);
        }
    });

    it('throws RangeError when alphabet base exceeds MAX_CHUNK_BASE', () => {
        const oversizedAlphabet = '0'.repeat(0x200000);
        expect(() => getBaseXEncoder(oversizedAlphabet)).toThrow(RangeError);
        expect(() => getBaseXDecoder(oversizedAlphabet)).toThrow(RangeError);
    });

    it('handles degenerate base 0 and base 1 alphabets safely', () => {
        const base0 = getBaseXCodec('');
        expect(base0.encode('')).toStrictEqual(new Uint8Array([]));
        expect(base0.decode(new Uint8Array([]))).toBe('');
        expect(() => assertValidBaseString('', '')).not.toThrow();
        expect(() => assertValidBaseString('', 'a')).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet: '',
                base: 0,
                value: 'a',
            }),
        );
        expect(() => base0.encode('a')).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet: '',
                base: 0,
                value: 'a',
            }),
        );
        expect(() => base0.decode(new Uint8Array([0]))).toThrow(RangeError);
        expect(() => base0.decode(new Uint8Array([1]))).toThrow(RangeError);

        const base1 = getBaseXCodec('0');
        expect(base1.encode('000')).toStrictEqual(new Uint8Array([0, 0, 0]));
        expect(base1.decode(new Uint8Array([0, 0, 0]))).toBe('000');
        expect(() => base1.encode('01')).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet: '0',
                base: 1,
                value: '01',
            }),
        );
        expect(() => base1.decode(new Uint8Array([1]))).toThrow(RangeError);
    });
});
