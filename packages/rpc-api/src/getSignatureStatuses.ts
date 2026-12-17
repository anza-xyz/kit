import type { Signature } from '@solana/keys';
import type { Commitment, Slot, SolanaRpcResponse, TransactionError } from '@solana/rpc-types';
import type { TransactionId } from '@solana/transactions';

/** @deprecated */
type TransactionStatusOk = Readonly<{
    Ok: null;
}>;

/** @deprecated */
type TransactionStatusErr = Readonly<{
    Err: TransactionError;
}>;

type SignatureStatusResult = Readonly<{
    /**
     * The transaction's cluster confirmation status; either `processed`, `confirmed`, or
     * `finalized`.
     */
    confirmationStatus: Commitment | null;
    /**
     * Number of blocks since signature confirmation or `null` if rooted as well as finalized by a
     * supermajority of the cluster.
     *
     * On Alpenglow clusters, this is `0n` until the transaction is finalized.
     */
    confirmations: bigint | null;
    /** If the transaction failed, this property will contain the error */
    err: TransactionError | null;
    /** The slot the transaction was processed */
    slot: Slot;
    /** @deprecated */
    status: TransactionStatusErr | TransactionStatusOk;
}>;

type GetSignatureStatusesApiResponse = readonly (SignatureStatusResult | null)[];

export type GetSignatureStatusesApi = {
    /**
     * Returns the statuses of a list of signatures.
     *
     * Each signature uniquely identifies a transaction by virtue of being the first or only
     * signature in its list of signatures.
     *
     * @see https://solana.com/docs/rpc/http/getsignaturestatuses
     */
    getSignatureStatuses(
        /**
         * An array of transaction signatures to confirm, as base-58 encoded strings, or
         * {@link TransactionId}s of v2 transactions (up to a maximum of 256)
         */
        signatures: readonly (Signature | TransactionId)[],
        config?: Readonly<{
            /**
             * Look up statuses as of the highest slot that has reached this level of commitment.
             *
             * @defaultValue Unlike most methods, the server default is `"processed"`, and the
             * `createSolanaRpc*()` helpers do not apply their default commitment to this method.
             */
            commitment?: Commitment;
            /**
             * Prevents accessing stale data by enforcing that the RPC node has processed
             * transactions up to this slot
             */
            minContextSlot?: Slot;
            /**
             * Determines whether the search for a transaction with a given signature will consider
             * any more than what is available in the recent status cache that retains statuses for
             * the active slots plus `MAX_RECENT_BLOCKHASHES` rooted slots. When `true` the search
             * will proceed into local block storage then, if available, archival storage.
             *
             * @defaultValue `false`
             */
            searchTransactionHistory?: boolean;
        }>,
    ): SolanaRpcResponse<GetSignatureStatusesApiResponse>;
};
