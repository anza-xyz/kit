import { Endian, NumberCodecConfig } from '../common';
import { getU8Codec } from '../u8';
import { getU16Codec } from '../u16';
import { getU32Codec } from '../u32';
import { getU64Codec } from '../u64';

describe('number codecs subarray bounds, SharedArrayBuffer, and mutable config', () => {
    it('rejects multi-byte writes past a subarray boundary without corrupting adjacent backing bytes', () => {
        const backing = new Uint8Array(12).fill(0xaa);
        const view = backing.subarray(4, 6); // length 2
        const u32 = getU32Codec();

        expect(() => u32.write(0x11223344, view, 0)).toThrow(RangeError);
        expect(backing).toStrictEqual(new Uint8Array(12).fill(0xaa));
    });

    it('rejects negative, NaN, and fractional offsets on subarrays with byteOffset > 0', () => {
        const backing = new Uint8Array(12).fill(0xbb);
        const view = backing.subarray(4, 10); // length 6, byteOffset 4
        const u8 = getU8Codec();
        const u32 = getU32Codec();

        expect(() => u32.write(0x11223344, view, -1)).toThrow(RangeError);
        expect(() => u32.write(0x11223344, view, -4)).toThrow(RangeError);
        expect(() => u32.write(0x11223344, view, Number.NaN)).toThrow(RangeError);
        expect(() => u32.write(0x11223344, view, 0.5)).toThrow(RangeError);
        expect(() => u8.write(0x42, view, -1)).toThrow(RangeError);
        expect(() => u8.write(0x42, view, Number.NaN)).toThrow(RangeError);
        expect(() => u8.write(0x42, view, 1.5)).toThrow(RangeError);
        expect(() => u8.write(0x42, view, 6)).toThrow(RangeError);
        expect(backing).toStrictEqual(new Uint8Array(12).fill(0xbb));
    });

    it('reads and writes fixed-size numbers accurately on subarrays with byteOffset > 0', () => {
        const backing = new Uint8Array(24).fill(0xcc);
        const view = backing.subarray(3, 21); // byteOffset 3, length 18
        const u8 = getU8Codec();
        const u16 = getU16Codec();
        const u32 = getU32Codec();
        const u64 = getU64Codec();

        let offset = 1;
        offset = u8.write(0x7f, view, offset);
        offset = u16.write(0x1234, view, offset);
        offset = u32.write(0x89abcdef, view, offset);
        offset = u64.write(0x0102030405060708n, view, offset);
        expect(offset).toBe(16);

        expect(u8.read(view, 1)).toStrictEqual([0x7f, 2]);
        expect(u16.read(view, 2)).toStrictEqual([0x1234, 4]);
        expect(u32.read(view, 4)).toStrictEqual([0x89abcdef, 8]);
        expect(u64.read(view, 8)).toStrictEqual([0x0102030405060708n, 16]);

        // Sentinel bytes outside the subarray remain untouched.
        expect(backing.slice(0, 4)).toStrictEqual(new Uint8Array([0xcc, 0xcc, 0xcc, 0xcc]));
        expect(backing.slice(19, 24)).toStrictEqual(new Uint8Array([0xcc, 0xcc, 0xcc, 0xcc, 0xcc]));
    });

    it('supports reading and writing on SharedArrayBuffer-backed views', () => {
        const sab = new SharedArrayBuffer(16);
        const backing = new Uint8Array(sab);
        backing.fill(0xdd);
        const view = backing.subarray(4, 12);
        const u32 = getU32Codec();

        expect(u32.write(0xdeadbeef, view, 2)).toBe(6);
        expect(u32.read(view, 2)).toStrictEqual([0xdeadbeef, 6]);
        expect(backing.slice(0, 6)).toStrictEqual(new Uint8Array([0xdd, 0xdd, 0xdd, 0xdd, 0xdd, 0xdd]));
        expect(backing.slice(10, 16)).toStrictEqual(new Uint8Array([0xdd, 0xdd, 0xdd, 0xdd, 0xdd, 0xdd]));
    });

    it('observes mutations to a shared NumberCodecConfig object', () => {
        const config: { endian?: Endian } = { endian: Endian.Little };
        const u16 = getU16Codec(config as NumberCodecConfig);

        expect(u16.encode(0x0102)).toStrictEqual(new Uint8Array([0x02, 0x01]));
        config.endian = Endian.Big;
        expect(u16.encode(0x0102)).toStrictEqual(new Uint8Array([0x01, 0x02]));
        expect(u16.decode(new Uint8Array([0x01, 0x02]))).toBe(0x0102);
    });
});
