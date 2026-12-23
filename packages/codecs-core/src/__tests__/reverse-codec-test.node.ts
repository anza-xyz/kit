import { fixDecoderSize } from '../fix-codec-size';
import { reverseDecoder } from '../reverse-codec';
import { base16 } from './__setup__';

describe('reverseDecoder', () => {
    it('leaves the input Buffer unchanged across reads', () => {
        const decoder = reverseDecoder(fixDecoderSize(base16, 2));
        const bytes = Buffer.from([0xaa, 1, 2, 0xbb]);

        expect(decoder.read(bytes, 1)).toStrictEqual(['0201', 3]);
        expect([...bytes]).toStrictEqual([0xaa, 1, 2, 0xbb]);
        expect(decoder.read(bytes, 1)).toStrictEqual(['0201', 3]);
    });
});
