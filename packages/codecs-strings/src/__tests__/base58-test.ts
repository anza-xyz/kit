import { ReadonlyUint8Array } from '@solana/codecs-core';
import { SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, SolanaError } from '@solana/errors';

import { getBase58Codec } from '../base58';

function createReentrantWriteProxy(
    backing: Uint8Array,
    triggerIndex: string,
    onTrigger: () => void,
): { proxy: Uint8Array; triggered: () => boolean } {
    let triggered = false;
    const proxy = new Proxy(backing, {
        get(target, prop) {
            return Reflect.get(target, prop, target);
        },
        set(target, prop, value) {
            if (!triggered && prop === triggerIndex) {
                triggered = true;
                onTrigger();
            }
            return Reflect.set(target, prop, value, target);
        },
    });
    return { proxy, triggered: () => triggered };
}

function createReentrantReadProxy(
    source: ReadonlyUint8Array,
    triggerIndex: string,
    onTrigger: () => void,
): { proxy: ReadonlyUint8Array; triggered: () => boolean } {
    let triggered = false;
    const proxy = new Proxy(source, {
        get(target, prop) {
            if (!triggered && prop === triggerIndex) {
                triggered = true;
                onTrigger();
            }
            return Reflect.get(target, prop, target);
        },
    });
    return { proxy, triggered: () => triggered };
}

describe('getBase58Codec', () => {
    it('can encode base 58 strings', () => {
        const base58 = getBase58Codec();

        expect(base58.encode('')).toStrictEqual(new Uint8Array([]));
        expect(base58.read(new Uint8Array([]), 0)).toStrictEqual(['', 0]);

        expect(base58.encode('1')).toStrictEqual(new Uint8Array([0]));
        expect(base58.read(new Uint8Array([0]), 0)).toStrictEqual(['1', 1]);

        expect(base58.encode('2')).toStrictEqual(new Uint8Array([1]));
        expect(base58.read(new Uint8Array([1]), 0)).toStrictEqual(['2', 1]);

        expect(base58.encode('11')).toStrictEqual(new Uint8Array([0, 0]));
        expect(base58.read(new Uint8Array([0, 0]), 0)).toStrictEqual(['11', 2]);

        const zeroes32 = new Uint8Array(Array(32).fill(0));
        expect(base58.encode('1'.repeat(32))).toStrictEqual(zeroes32);
        expect(base58.read(zeroes32, 0)).toStrictEqual(['1'.repeat(32), 32]);

        expect(base58.encode('j')).toStrictEqual(new Uint8Array([42]));
        expect(base58.read(new Uint8Array([42]), 0)).toStrictEqual(['j', 1]);

        expect(base58.encode('Jf')).toStrictEqual(new Uint8Array([4, 0]));
        expect(base58.read(new Uint8Array([4, 0]), 0)).toStrictEqual(['Jf', 2]);

        expect(base58.encode('LUv')).toStrictEqual(new Uint8Array([255, 255]));
        expect(base58.read(new Uint8Array([255, 255]), 0)).toStrictEqual(['LUv', 2]);

        const pubkey = 'LorisCg1FTs89a32VSrFskYDgiRbNQzct1WxyZb7nuA';
        const bytes = new Uint8Array([
            5, 19, 4, 94, 5, 47, 73, 25, 182, 8, 150, 61, 231, 60, 102, 110, 6, 114, 224, 110, 40, 20, 10, 184, 65, 191,
            241, 204, 131, 161, 120, 181,
        ]);
        expect(base58.encode(pubkey)).toStrictEqual(bytes);
        expect(base58.read(bytes, 0)).toStrictEqual([pubkey, 32]);

        expect(() => base58.encode('INVALID_INPUT')).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet: '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz',
                base: 58,
                value: 'INVALID_INPUT',
            }),
        );
    });

    it('computes the buffer size of base 58 strings', () => {
        const base58 = getBase58Codec();

        // Empty.
        expect(base58.getSizeFromValue('')).toBe(0);

        // Simple strings.
        expect(base58.getSizeFromValue('2')).toBe(1);
        expect(base58.getSizeFromValue('Jf')).toBe(2);

        // Leading zeroes.
        expect(base58.getSizeFromValue('1')).toBe(1);
        expect(base58.getSizeFromValue('11')).toBe(2);
        expect(base58.getSizeFromValue('11111')).toBe(5);
        expect(base58.getSizeFromValue('1'.repeat(32))).toBe(32);
        expect(base58.getSizeFromValue('11111LUv')).toBe(5 + 2);

        // Boundaries.
        expect(base58.getSizeFromValue('5Q')).toBe(1);
        expect(base58.getSizeFromValue('5R')).toBe(2);
        expect(base58.getSizeFromValue('LUv')).toBe(2);
        expect(base58.getSizeFromValue('LUw')).toBe(3);
        expect(base58.getSizeFromValue('2UzHL')).toBe(3);
        expect(base58.getSizeFromValue('2UzHM')).toBe(4);
        expect(base58.getSizeFromValue('4uQeVj5tqViQh7yWWGStvkEG1Zmhx6uasJtWCJziofL')).toBe(31);
        expect(base58.getSizeFromValue('4uQeVj5tqViQh7yWWGStvkEG1Zmhx6uasJtWCJziofM')).toBe(32);
        expect(base58.getSizeFromValue('JEKNVnkbo3jma5nREBBJCDoXFVeKkD56V3xKrvRmWxFG')).toBe(32);
        expect(base58.getSizeFromValue('JEKNVnkbo3jma5nREBBJCDoXFVeKkD56V3xKrvRmWxFH')).toBe(33);

        // Addresses.
        expect(base58.getSizeFromValue('LorisCg1FTs89a32VSrFskYDgiRbNQzct1WxyZb7nuA')).toBe(32);
    });

    it('produces the same result when offset equals negative byteLength', () => {
        const base58 = getBase58Codec();
        const bytes = new Uint8Array([
            5, 19, 4, 94, 5, 47, 73, 25, 182, 8, 150, 61, 231, 60, 102, 110, 6, 114, 224, 110, 40, 20, 10, 184, 65, 191,
            241, 204, 131, 161, 120, 181,
        ]);
        expect(base58.read(bytes, -bytes.byteLength)).toStrictEqual(base58.read(bytes, 0));
    });

    it('produces the same result when offset is negative greater than byteLength', () => {
        const base58 = getBase58Codec();
        const bytes = new Uint8Array([
            5, 19, 4, 94, 5, 47, 73, 25, 182, 8, 150, 61, 231, 60, 102, 110, 6, 114, 224, 110, 40, 20, 10, 184, 65, 191,
            241, 204, 131, 161, 120, 181,
        ]);
        expect(base58.read(bytes, -(bytes.byteLength + 1))).toStrictEqual(base58.read(bytes, 0));
    });

    it('returns the end of the buffer as the next offset when no bytes remain to decode', () => {
        const base58 = getBase58Codec();
        // Reading at an offset that leaves nothing to consume must report the end of the
        // buffer as the next offset, like every other read() path. Rewinding to 0 here
        // corrupts the cursor of any decoder composed after this one.
        const bytes = new Uint8Array([255]);
        expect(base58.read(bytes, 1)).toStrictEqual(['', 1]);
    });

    it('round-trips byte arrays across sizes including multi-word and leading-zero boundaries', () => {
        const base58 = getBase58Codec();
        const lengths = [0, 1, 2, 3, 4, 5, 7, 8, 15, 16, 31, 32, 33, 64, 140];
        for (const len of lengths) {
            // Deterministic non-zero pattern
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
                bytes[i] = (i * 73 + 17) & 0xff;
            }
            const encoded = base58.decode(bytes);
            expect(base58.getSizeFromValue(encoded)).toBe(len);
            expect(base58.encode(encoded)).toStrictEqual(bytes);

            // All 0xff (maximum value per byte length)
            const maxBytes = new Uint8Array(len).fill(0xff);
            const encodedMax = base58.decode(maxBytes);
            expect(base58.getSizeFromValue(encodedMax)).toBe(len);
            expect(base58.encode(encodedMax)).toStrictEqual(maxBytes);
        }

        // Leading zeroes followed by 0xff
        for (const len of [2, 3, 4, 5, 7, 8, 16, 31, 32, 33, 64, 140]) {
            const leadingZeroBytes = new Uint8Array(len).fill(0xff);
            leadingZeroBytes[0] = 0;
            leadingZeroBytes[1] = 0;
            const encodedZeroPrefix = base58.decode(leadingZeroBytes);
            expect(base58.getSizeFromValue(encodedZeroPrefix)).toBe(len);
            expect(base58.encode(encodedZeroPrefix)).toStrictEqual(leadingZeroBytes);
        }
    });

    it('throws on invalid base 58 input in getSizeFromValue', () => {
        const base58 = getBase58Codec();
        expect(() => base58.getSizeFromValue('INVALID_INPUT')).toThrow(
            new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
                alphabet: '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz',
                base: 58,
                value: 'INVALID_INPUT',
            }),
        );
    });

    it('writes base 58 strings at non-zero offsets and validates write bounds', () => {
        const base58 = getBase58Codec();
        const target = new Uint8Array(40).fill(0xaa);
        const pubkey = 'LorisCg1FTs89a32VSrFskYDgiRbNQzct1WxyZb7nuA';
        const nextOffset = base58.write(pubkey, target, 4);
        expect(nextOffset).toBe(36);
        expect(target.slice(0, 4)).toStrictEqual(new Uint8Array([0xaa, 0xaa, 0xaa, 0xaa]));
        expect(target.slice(36, 40)).toStrictEqual(new Uint8Array([0xaa, 0xaa, 0xaa, 0xaa]));
        expect(base58.decode(target.slice(4, 36))).toBe(pubkey);

        expect(() => base58.write('2', new Uint8Array(1), -1)).toThrow(RangeError);
        expect(() => base58.write('2', new Uint8Array(1), 1)).toThrow(RangeError);
        expect(() => base58.write('2', new Uint8Array(2), 0.5)).toThrow(RangeError);
        expect(() => base58.write('2', new Uint8Array(2), Number.NaN)).toThrow(RangeError);
        expect(() => base58.write('', new Uint8Array(1), -1)).toThrow(RangeError);
        expect(() => base58.write('', new Uint8Array(1), 2)).toThrow(RangeError);
    });

    it('throws TypeError on non-string input in encode, write, and getSizeFromValue', () => {
        const base58 = getBase58Codec();
        for (const invalid of [
            123,
            new String('2'),
            { blockhash: '11111111111111111111111111111111' },
            null,
            undefined,
        ]) {
            expect(() => base58.encode(invalid as unknown as string)).toThrow(TypeError);
            expect(() => base58.getSizeFromValue(invalid as unknown as string)).toThrow(TypeError);
            expect(() => base58.write(invalid as unknown as string, new Uint8Array(64), 0)).toThrow(TypeError);
        }
    });

    it('isolates scratch buffers across reentrant Proxy set/get traps during write and read', () => {
        const base58 = getBase58Codec();
        const outerPubkey = 'LorisCg1FTs89a32VSrFskYDgiRbNQzct1WxyZb7nuA';
        const innerPubkey = 'JEKNVnkbo3jma5nREBBJCDoXFVeKkD56V3xKrvRmWxFG';
        const outerBytes = base58.encode(outerPubkey);
        const innerBytes = base58.encode(innerPubkey);

        let nestedEncoded: ReadonlyUint8Array | undefined;
        const backingWrite = new Uint8Array(36).fill(0xaa);
        const writeProxy = createReentrantWriteProxy(backingWrite, '6', () => {
            nestedEncoded = base58.encode(innerPubkey);
        });
        expect(base58.write(outerPubkey, writeProxy.proxy, 2)).toBe(34);
        expect(writeProxy.triggered()).toBe(true);
        expect(nestedEncoded).toStrictEqual(innerBytes);
        expect(backingWrite.slice(2, 34)).toStrictEqual(outerBytes);

        let nestedDecoded: string | undefined;
        const readProxy = createReentrantReadProxy(outerBytes, '4', () => {
            nestedDecoded = base58.decode(innerBytes);
        });
        expect(base58.decode(readProxy.proxy)).toBe(outerPubkey);
        expect(readProxy.triggered()).toBe(true);
        expect(nestedDecoded).toBe(innerPubkey);
    });

    it('does not invoke subclassed Uint8Array.fill or clobber scratch on reentrant length getter during write', () => {
        const base58 = getBase58Codec();
        class ReentrantFillUint8Array extends Uint8Array {
            override fill(value: number, start?: number, end?: number): this {
                // If base58.write called target.fill(), this reentrant encode would clobber shared scratch buffers.
                base58.encode('JEKNVnkbo3jma5nREBBJCDoXFVeKkD56V3xKrvRmWxFG');
                return super.fill(value, start, end);
            }
        }
        const fillTarget = new ReentrantFillUint8Array(6);
        fillTarget.set([0xee, 0xee, 0xee, 0xee, 0xee, 0xee]);
        expect(base58.write('11LUv', fillTarget, 1)).toBe(5);
        expect(Array.from(fillTarget)).toStrictEqual([0xee, 0, 0, 0xff, 0xff, 0xee]);

        class ReentrantLengthUint8Array extends Uint8Array {
            override get length(): number {
                // If base58.write read bytes.length after converting into wordScratch, this reentrant encode would clobber it.
                base58.encode('JEKNVnkbo3jma5nREBBJCDoXFVeKkD56V3xKrvRmWxFG');
                return super.length;
            }
        }
        const lengthTarget = new ReentrantLengthUint8Array(6);
        lengthTarget.set([0xdd, 0xdd, 0xdd, 0xdd, 0xdd, 0xdd]);
        expect(base58.write('11LUv', lengthTarget, 1)).toBe(5);
        expect(Array.from(lengthTarget)).toStrictEqual([0xdd, 0, 0, 0xff, 0xff, 0xdd]);
    });

    it('handles omitted, NaN, and fractional offsets in read()', () => {
        const base58 = getBase58Codec();
        const bytes = new Uint8Array([0, 4, 0]);
        expect((base58.read as (b: Uint8Array, o?: number) => [string, number])(bytes)).toStrictEqual(['1Jf', 3]);
        expect(base58.read(bytes, Number.NaN)).toStrictEqual(['1Jf', 3]);
        expect(base58.read(bytes, 1.9)).toStrictEqual(['Jf', 3]);
        expect(base58.read(bytes, -2.9)).toStrictEqual(['Jf', 3]);
    });

    it('returns independent codec wrapper objects from getBase58Codec()', () => {
        const first = getBase58Codec() as Record<string, unknown>;
        const second = getBase58Codec() as Record<string, unknown>;
        expect(first).not.toBe(second);
        first.customTag = 'mutated';
        expect(second.customTag).toBeUndefined();
    });
});
