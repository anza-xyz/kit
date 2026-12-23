import { SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, SolanaError } from '@solana/errors';

import { getBase16Encoder } from '../base16';
import { getBaseXCodec } from '../baseX';

describe('getBaseXCodec', () => {
    const b = (s: string) => getBase16Encoder().encode(s);

    it('supports alphabets that contain regular expression characters', () => {
        const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.-:+=^!/*?&<>()[]{}@%$#';
        const base85 = getBaseXCodec(alphabet);

        expect(base85.encode('a-b]c^d')).toStrictEqual(b('03af5942b55e'));
        expect(base85.decode(b('03af5942b55e'))).toBe('a-b]c^d');

        expect(() => base85.encode('a,b')).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet,
                base: 85,
                value: 'a,b',
            }),
        );
    });

    it('supports alphabets whose zero character is a regular expression character', () => {
        const base3 = getBaseXCodec('.ab');

        expect(base3.encode('..ba')).toStrictEqual(new Uint8Array([0, 0, 7]));
        expect(base3.decode(new Uint8Array([0, 0, 7]))).toBe('..ba');
    });
});
