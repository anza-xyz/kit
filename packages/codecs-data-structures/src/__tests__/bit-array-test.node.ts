import { getBitArrayDecoder } from '../bit-array';

describe('getBitArrayDecoder', () => {
    it('leaves the input Buffer unchanged when reading backwards', () => {
        const decoder = getBitArrayDecoder(2, { backward: true });
        const bytes = Buffer.from([0xaa, 1, 2, 0xbb]);
        const bits = [...'0100000010000000'].map(bit => bit === '1');

        expect(decoder.read(bytes, 1)).toStrictEqual([bits, 3]);
        expect([...bytes]).toStrictEqual([0xaa, 1, 2, 0xbb]);
        expect(decoder.read(bytes, 1)).toStrictEqual([bits, 3]);
    });
});
