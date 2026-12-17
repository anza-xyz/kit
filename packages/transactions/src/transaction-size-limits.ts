/**
 * The maximum size of a legacy (and v0) transaction in bytes.
 *
 * @example
 * ```ts
 * import { LEGACY_TRANSACTION_SIZE_LIMIT } from '@solana/transactions';
 *
 * const remainingBytes = LEGACY_TRANSACTION_SIZE_LIMIT - getTransactionSize(transaction);
 * ```
 *
 * @see {@link V1_TRANSACTION_SIZE_LIMIT}
 * @see {@link getTransactionSizeLimit}
 */
export const LEGACY_TRANSACTION_SIZE_LIMIT = 1232;

/**
 * The maximum size of a version 1 or version 2 transaction in bytes.
 *
 * This is the limit from SIMD-0742, which raises it from 4096 bytes. Validators that support the
 * experimental version 2 transactions (SIMD-0759) activate it alongside them; check that it is
 * active on the cluster you send larger version 1 transactions to.
 *
 * @example
 * ```ts
 * import { V1_TRANSACTION_SIZE_LIMIT } from '@solana/transactions';
 *
 * const remainingBytes = V1_TRANSACTION_SIZE_LIMIT - getTransactionSize(transaction);
 * ```
 *
 * @see {@link LEGACY_TRANSACTION_SIZE_LIMIT}
 * @see {@link getTransactionSizeLimit}
 */
export const V1_TRANSACTION_SIZE_LIMIT = 8192;
