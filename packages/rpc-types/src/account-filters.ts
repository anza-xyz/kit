import { Base58EncodedBytes, Base64EncodedBytes } from './encoded-bytes';

export type DataSlice = Readonly<{
    /** The number of bytes to return */
    length: number;
    /** The byte offset from which to start reading */
    offset: number;
}>;

type ProgramNotificationsMemcmpFilterBase58 = Readonly<{
    /**
     * The bytes to match, as a base-58 encoded string.
     *
     * Data is limited to a maximum of 128 decoded bytes.
     */
    bytes: Base58EncodedBytes;
    /**
     * The encoding to use when decoding the supplied byte string
     *
     * @defaultValue `'base58'`
     */
    encoding?: 'base58';
    /** The byte offset into the account data from which to start the comparison */
    offset: bigint;
}>;

type ProgramNotificationsMemcmpFilterBase64 = Readonly<{
    /**
     * The bytes to match, as a base-64 encoded string.
     *
     * Data is limited to a maximum of 128 decoded bytes.
     */
    bytes: Base64EncodedBytes;
    /** The encoding to use when decoding the supplied byte string */
    encoding: 'base64';
    /** The byte offset into the account data from which to start the comparison */
    offset: bigint;
}>;

type ProgramNotificationsMemcmpFilterRawBytes = Readonly<{
    /**
     * The bytes to match, as an array of byte values (integers from 0 to 255).
     *
     * Data is limited to a maximum of 128 bytes. A `Uint8Array` is not accepted, because it
     * serializes to a JSON object rather than an array; convert it with `Array.from()` first.
     */
    bytes: readonly number[];
    /** The `encoding` option only applies to string `bytes`, so it is not accepted here */
    encoding?: never;
    /** The byte offset into the account data from which to start the comparison */
    offset: bigint;
}>;

export type GetProgramAccountsMemcmpFilter = Readonly<{
    /**
     * This filter matches when the bytes supplied are equal to the account data at the given offset
     *
     * The bytes can be supplied as a base58 or base64 encoded string, or as an array of byte
     * values.
     *
     * @example
     * ```ts
     * // Match accounts whose first byte is `1`.
     * const filter: GetProgramAccountsMemcmpFilter = { memcmp: { bytes: [1], offset: 0n } };
     * ```
     */
    memcmp:
        | ProgramNotificationsMemcmpFilterBase58
        | ProgramNotificationsMemcmpFilterBase64
        | ProgramNotificationsMemcmpFilterRawBytes;
}>;

export type GetProgramAccountsDatasizeFilter = Readonly<{
    /** This filter matches when the account data length is equal to this */
    dataSize: bigint;
}>;

/**
 * A filter that matches accounts that deserialize as an initialized SPL Token or Token-2022
 * token account.
 *
 * @example
 * ```ts
 * const tokenAccounts = await rpc
 *     .getProgramAccounts(TOKEN_PROGRAM_ADDRESS, {
 *         filters: ['tokenAccountState', { memcmp: { bytes: mintAddress, offset: 0n } }],
 *     })
 *     .send();
 * ```
 */
export type GetProgramAccountsTokenAccountStateFilter = 'tokenAccountState';
