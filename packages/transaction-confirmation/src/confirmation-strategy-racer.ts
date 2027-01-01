import { AbortController } from '@solana/event-target-impl';
import type { Signature } from '@solana/keys';
import { safeRace } from '@solana/promises';
import type { Commitment } from '@solana/rpc-types';
import type { TransactionId } from '@solana/transactions';

export type GetRecentSignatureConfirmationPromiseFn<
    TSignature extends Signature | TransactionId = Signature | TransactionId,
> = (config: {
    abortSignal: AbortSignal;
    /**
     * The level of commitment the transaction must have achieved in order for the promise to
     * resolve.
     */
    commitment: Commitment;
    /**
     * The first base58-encoded Ed25519 signature for legacy, v0 and v1 transactions, or the
     * hexadecimal transaction ID for v2 transactions.
     */
    signature: TSignature;
}) => Promise<void>;

export interface BaseTransactionConfirmationStrategyConfig<TSignature extends Signature | TransactionId = Signature> {
    abortSignal?: AbortSignal;
    commitment: Commitment;
    getRecentSignatureConfirmationPromise: GetRecentSignatureConfirmationPromiseFn<TSignature>;
}

type WithNonNullableAbortSignal<T> = Omit<T, 'abortSignal'> & Readonly<{ abortSignal: AbortSignal }>;

export async function raceStrategies<
    TSignature extends Signature | TransactionId,
    TConfig extends BaseTransactionConfirmationStrategyConfig<TSignature>,
>(
    signature: TSignature,
    config: TConfig,
    getSpecificStrategiesForRace: (config: WithNonNullableAbortSignal<TConfig>) => readonly Promise<unknown>[],
) {
    const { abortSignal: callerAbortSignal, commitment, getRecentSignatureConfirmationPromise } = config;
    callerAbortSignal?.throwIfAborted();
    const abortController = new AbortController();
    if (callerAbortSignal) {
        const handleAbort = () => {
            abortController.abort();
        };
        callerAbortSignal.addEventListener('abort', handleAbort, { signal: abortController.signal });
    }
    try {
        const specificStrategies = getSpecificStrategiesForRace({
            ...config,
            abortSignal: abortController.signal,
        });
        return await safeRace([
            getRecentSignatureConfirmationPromise({
                abortSignal: abortController.signal,
                commitment,
                signature,
            }),
            ...specificStrategies,
        ]);
    } finally {
        abortController.abort();
    }
}
