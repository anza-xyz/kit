import vm from 'node:vm';

import { getU32Codec } from '../u32';
import { numberDecoderFactory } from '../utils';

describe('number codecs cross-realm SharedArrayBuffer support', () => {
    it('copies cross-realm SharedArrayBuffer-backed subarray views on read and writes accurately', () => {
        const sab = vm.runInNewContext('new SharedArrayBuffer(16)') as SharedArrayBuffer;
        const backing = new Uint8Array(sab);
        backing.fill(0xdd);
        const view = backing.subarray(4, 12);
        const u32 = getU32Codec();

        expect(u32.write(0xdeadbeef, view, 2)).toBe(6);
        expect(u32.read(view, 2)).toStrictEqual([0xdeadbeef, 6]);
        expect(backing.slice(0, 6)).toStrictEqual(new Uint8Array([0xdd, 0xdd, 0xdd, 0xdd, 0xdd, 0xdd]));
        expect(backing.slice(10, 16)).toStrictEqual(new Uint8Array([0xdd, 0xdd, 0xdd, 0xdd, 0xdd, 0xdd]));

        let observedBuffer: ArrayBufferLike | undefined;
        const inspectingDecoder = numberDecoderFactory({
            get(dataView, littleEndian) {
                observedBuffer = dataView.buffer;
                return dataView.getUint32(0, littleEndian);
            },
            name: 'u32',
            size: 4,
        });
        expect(inspectingDecoder.read(view, 2)).toStrictEqual([0xdeadbeef, 6]);
        expect(observedBuffer).not.toBe(sab);
        expect(observedBuffer).toBeInstanceOf(ArrayBuffer);
        expect(observedBuffer?.byteLength).toBe(4);
    });

    it('isolates exact-width offset-0 cross-realm SharedArrayBuffer reads from concurrent mutations', () => {
        const sab = vm.runInNewContext('new SharedArrayBuffer(4)') as SharedArrayBuffer;
        const view = new Uint8Array(sab);
        const u32 = getU32Codec();

        expect(u32.write(0xdeadbeef, view, 0)).toBe(4);

        let observedBuffer: ArrayBufferLike | undefined;
        const inspectingDecoder = numberDecoderFactory({
            get(dataView, littleEndian) {
                observedBuffer = dataView.buffer;
                // Mutate the underlying SharedArrayBuffer before reading from dataView to prove snapshot isolation.
                view.fill(0);
                return dataView.getUint32(0, littleEndian);
            },
            name: 'u32',
            size: 4,
        });
        expect(inspectingDecoder.read(view, 0)).toStrictEqual([0xdeadbeef, 4]);
        expect(observedBuffer).not.toBe(sab);
        expect(observedBuffer).toBeInstanceOf(ArrayBuffer);
        expect(observedBuffer?.byteLength).toBe(4);
    });
});
