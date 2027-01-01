import { bytesEqual, containsBytes, fixBytes, mergeBytes, padBytes } from '../bytes';

describe('mergeBytes', () => {
    it('can merge multiple arrays of bytes together', () => {
        const merged = mergeBytes([new Uint8Array([1, 2, 3]), new Uint8Array([4, 5]), new Uint8Array([6, 7, 8, 9])]);
        expect(merged).toStrictEqual(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9]));
    });
    it('reuses the original byte array when applicable', () => {
        const emptyBytesA = new Uint8Array();
        const emptyBytesB = new Uint8Array();
        const nonEmptyBytesA = new Uint8Array([1, 2, 3]);
        const nonEmptyBytesB = new Uint8Array([4, 5, 6]);

        // A new byte array is created when merging an empty array.
        expect(mergeBytes([])).toStrictEqual(new Uint8Array(0));

        // The first empty byte array is returned when merging multiple empty byte arrays.
        expect(mergeBytes([emptyBytesA])).toBe(emptyBytesA);
        expect(mergeBytes([emptyBytesA, emptyBytesB])).toBe(emptyBytesA);
        expect(mergeBytes([emptyBytesB, emptyBytesA])).toBe(emptyBytesB);

        // The first non-empty byte array is returned when merging multiple byte arrays such that only one is non-empty.
        expect(mergeBytes([nonEmptyBytesA, emptyBytesA, emptyBytesB])).toBe(nonEmptyBytesA);
        expect(mergeBytes([emptyBytesA, emptyBytesB, nonEmptyBytesA])).toBe(nonEmptyBytesA);

        // A new byte array is created when merging multiple non-empty byte arrays.
        expect(mergeBytes([nonEmptyBytesA, nonEmptyBytesB, emptyBytesA])).not.toBe(nonEmptyBytesA);
        expect(mergeBytes([nonEmptyBytesA, nonEmptyBytesB, emptyBytesA])).not.toBe(nonEmptyBytesB);
    });
});

describe('padBytes', () => {
    it('can pad an array of bytes to the specified length', () => {
        expect(padBytes(new Uint8Array([1, 2, 3]), 5)).toStrictEqual(new Uint8Array([1, 2, 3, 0, 0]));
        expect(padBytes(new Uint8Array([1, 2, 3]), 2)).toStrictEqual(new Uint8Array([1, 2, 3]));
    });
    it('reuses the original byte array when applicable', () => {
        const bytes = new Uint8Array([1, 2, 3, 4, 5]);
        expect(padBytes(bytes, 5)).toBe(bytes);
        expect(padBytes(bytes, 2)).toBe(bytes);
        expect(padBytes(bytes, 10)).not.toBe(bytes);
    });
});

describe('fixBytes', () => {
    it('can fix an array of bytes to the specified length', () => {
        expect(fixBytes(new Uint8Array([1, 2, 3]), 5)).toStrictEqual(new Uint8Array([1, 2, 3, 0, 0]));
        expect(fixBytes(new Uint8Array([1, 2, 3]), 2)).toStrictEqual(new Uint8Array([1, 2]));
    });
    it('reuses the original byte array when applicable', () => {
        const bytes = new Uint8Array([1, 2, 3, 4, 5]);
        expect(fixBytes(bytes, 5)).toBe(bytes);
        expect(fixBytes(bytes, 2)).not.toBe(bytes);
        expect(fixBytes(bytes, 10)).not.toBe(bytes);
    });
});

describe('bytesEqual', () => {
    it('can check if two byte arrays are equal', () => {
        expect(bytesEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 3]))).toBe(true);
        expect(bytesEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 4]))).toBe(false);
    });
    it('treats empty byte arrays as equal', () => {
        expect(bytesEqual(new Uint8Array([]), new Uint8Array([]))).toBe(true);
        expect(bytesEqual(new Uint8Array([]), new Uint8Array([0]))).toBe(false);
        expect(bytesEqual(new Uint8Array([0]), new Uint8Array([]))).toBe(false);
    });
    it('returns false when byte arrays are different lengths', () => {
        expect(bytesEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 3, 4]))).toBe(false);
        expect(bytesEqual(new Uint8Array([1, 2, 3, 4]), new Uint8Array([1, 2, 3]))).toBe(false);
    });
});

describe('containsBytes', () => {
    it('returns true when the data contains the bytes at the given offset', () => {
        const data = new Uint8Array([1, 2, 3, 4]);
        expect(containsBytes(data, new Uint8Array([1, 2, 3, 4]), 0)).toBe(true);
        expect(containsBytes(data, new Uint8Array([2, 3]), 1)).toBe(true);
        expect(containsBytes(data, new Uint8Array([1, 2]), 2)).toBe(false);
    });

    it('does not slice the data when offset is 0', () => {
        const data = new Uint8Array([1, 2, 3]);
        // Spy on slice to confirm it is not called when offset === 0.
        const sliceSpy = jest.spyOn(data, 'slice');
        containsBytes(data, new Uint8Array([1, 2, 3]), 0);
        expect(sliceSpy).not.toHaveBeenCalled();
        sliceSpy.mockRestore();
    });

    it('does not slice the data when offset equals negative byteLength', () => {
        const data = new Uint8Array([1, 2, 3]);
        const sliceSpy = jest.spyOn(data, 'slice');
        containsBytes(data, new Uint8Array([1, 2, 3]), -3);
        expect(sliceSpy).not.toHaveBeenCalled();
        sliceSpy.mockRestore();
    });

    it('does not slice the data when offset is negative greater than byteLength', () => {
        const data = new Uint8Array([1, 2, 3]);
        const sliceSpy = jest.spyOn(data, 'slice');
        containsBytes(data, new Uint8Array([1, 2, 3]), -4);
        expect(sliceSpy).not.toHaveBeenCalled();
        sliceSpy.mockRestore();
    });

    it('returns true when the bytes match at a negative offset', () => {
        const data = new Uint8Array([1, 2, 3, 4]);
        expect(containsBytes(data, new Uint8Array([4]), -1)).toBe(true);
        expect(containsBytes(data, new Uint8Array([3, 4]), -2)).toBe(true);
        expect(containsBytes(data, new Uint8Array([2, 3]), -3)).toBe(true);
        expect(containsBytes(data, new Uint8Array([1, 2, 3]), -4)).toBe(true);
        expect(containsBytes(data, new Uint8Array([3]), -1)).toBe(false);
        expect(containsBytes(data, new Uint8Array([2, 4]), -2)).toBe(false);
    });

    it('returns false when the bytes would extend past the end at a negative offset', () => {
        const data = new Uint8Array([1, 2, 3, 4]);
        expect(containsBytes(data, new Uint8Array([3, 4, 5]), -2)).toBe(false);
        expect(containsBytes(data, new Uint8Array([4, 5]), -1)).toBe(false);
    });

    it('slices the data when offset is a non-zero partial offset', () => {
        const data = new Uint8Array([1, 2, 3]);
        const sliceSpy = jest.spyOn(data, 'slice');
        containsBytes(data, new Uint8Array([2, 3]), 1);
        expect(sliceSpy).toHaveBeenCalled();
        sliceSpy.mockRestore();
    });
});
