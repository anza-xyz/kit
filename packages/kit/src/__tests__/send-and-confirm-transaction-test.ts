import { Address } from '@solana/addresses';
import { getSolanaErrorFromTransactionError, SOLANA_ERROR__BLOCK_HEIGHT_EXCEEDED, SolanaError } from '@solana/errors';
import { SignatureBytes } from '@solana/keys';
import type { GetEpochInfoApi, GetSignatureStatusesApi, Rpc, SendTransactionApi } from '@solana/rpc';
import type { RpcSubscriptions, SignatureNotificationsApi, SlotNotificationsApi } from '@solana/rpc-subscriptions';
import {
    createBlockHeightExceedencePromiseFactory,
    createRecentSignatureConfirmationPromiseFactory,
    TransactionWithLastValidBlockHeight,
} from '@solana/transaction-confirmation';
import {
    getSignatureFromTransaction,
    SendableTransaction,
    Transaction,
    TransactionMessageBytes,
} from '@solana/transactions';

import { sendAndConfirmTransactionFactory } from '../send-and-confirm-transaction';

// Partially mock the transaction-confirmation module - keep the real waitForRecentTransactionConfirmation
jest.mock('@solana/transaction-confirmation', () => ({
    ...jest.requireActual('@solana/transaction-confirmation'),
    createBlockHeightExceedencePromiseFactory: jest.fn(),
    createRecentSignatureConfirmationPromiseFactory: jest.fn(),
}));

jest.mock('@solana/transactions', () => ({
    ...jest.requireActual('@solana/transactions'),
    getBase64EncodedWireTransaction: jest.fn().mockReturnValue('MOCK_WIRE_TRANSACTION'),
}));

const FOREVER_PROMISE = new Promise(() => {
    /* never resolve */
});

const DELAYED_SIGNATURE_INTERVAL = 1000;

describe('sendAndConfirmTransactionFactory', () => {
    const MOCK_BLOCKHASH_TRANSACTION = {
        lifetimeConstraint: { lastValidBlockHeight: 1000n },
        messageBytes: new Uint8Array([0x80]) as unknown as TransactionMessageBytes,
        signatures: {
            ['1234' as Address]: new Uint8Array(64).fill(1) as SignatureBytes,
        },
    } as SendableTransaction & Transaction & TransactionWithLastValidBlockHeight;
    const MOCK_SIGNATURE = getSignatureFromTransaction(MOCK_BLOCKHASH_TRANSACTION);

    const BLOCK_HEIGHT_EXCEEDED_ERROR = new SolanaError(SOLANA_ERROR__BLOCK_HEIGHT_EXCEEDED, {
        currentBlockHeight: 1001n,
        lastValidBlockHeight: 1000n,
    });

    let mockGetBlockHeightExceedencePromise: jest.Mock;
    let mockGetRecentSignatureConfirmationPromise: jest.Mock;
    let getSignatureStatusesMock: jest.Mock;
    let sendTransactionMock: jest.Mock;
    let rpc: Rpc<GetEpochInfoApi & GetSignatureStatusesApi & SendTransactionApi>;
    let rpcSubscriptions: RpcSubscriptions<SignatureNotificationsApi & SlotNotificationsApi>;

    beforeEach(() => {
        jest.useFakeTimers();

        mockGetBlockHeightExceedencePromise = jest.fn().mockReturnValue(FOREVER_PROMISE);
        jest.mocked(createBlockHeightExceedencePromiseFactory).mockReturnValue(mockGetBlockHeightExceedencePromise);

        mockGetRecentSignatureConfirmationPromise = jest.fn().mockReturnValue(FOREVER_PROMISE);
        jest.mocked(createRecentSignatureConfirmationPromiseFactory).mockReturnValue(
            mockGetRecentSignatureConfirmationPromise,
        );

        getSignatureStatusesMock = jest.fn().mockRejectedValue(new Error('not implemented'));
        sendTransactionMock = jest.fn();

        rpc = {
            getEpochInfo: jest.fn().mockReturnValue({
                send: jest.fn().mockRejectedValue(new Error('not implemented')),
            }),
            getSignatureStatuses: jest.fn().mockReturnValue({ send: getSignatureStatusesMock }),
            sendTransaction: jest.fn().mockReturnValue({ send: sendTransactionMock }),
        } as unknown as Rpc<GetEpochInfoApi & GetSignatureStatusesApi & SendTransactionApi>;

        rpcSubscriptions = {} as unknown as RpcSubscriptions<SignatureNotificationsApi & SlotNotificationsApi>;
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    describe('race condition handling', () => {
        it('resolves when the block height is exceeded but the transaction landed at the requested commitment', async () => {
            expect.assertions(2);

            // Given the block height is exceeded before the signature notification arrives.
            mockGetBlockHeightExceedencePromise.mockRejectedValue(BLOCK_HEIGHT_EXCEEDED_ERROR);

            // And the transaction has landed successfully at the requested commitment.
            getSignatureStatusesMock.mockResolvedValue({
                value: [{ confirmationStatus: 'finalized', err: null }],
            });

            // When we send and confirm the transaction.
            const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });
            const resultPromise = sendAndConfirm(MOCK_BLOCKHASH_TRANSACTION, { commitment: 'finalized' });
            await jest.runAllTimersAsync();

            // Then the status of the transaction's signature was looked up.
            expect(rpc.getSignatureStatuses).toHaveBeenCalledWith([MOCK_SIGNATURE]);

            // And the transaction is reported as confirmed.
            await expect(resultPromise).resolves.toBeUndefined();
        });

        it('passes the abort signal of the race to the signature status lookup', async () => {
            expect.assertions(1);

            // Given the block height is exceeded before the signature notification arrives.
            mockGetBlockHeightExceedencePromise.mockRejectedValue(BLOCK_HEIGHT_EXCEEDED_ERROR);

            // And the transaction has landed successfully at the requested commitment.
            getSignatureStatusesMock.mockResolvedValue({
                value: [{ confirmationStatus: 'finalized', err: null }],
            });

            // When we send and confirm the transaction.
            const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });
            const resultPromise = sendAndConfirm(MOCK_BLOCKHASH_TRANSACTION, { commitment: 'finalized' });
            await jest.runAllTimersAsync();
            await resultPromise;

            // Then the signature status lookup can be aborted along with the race.
            expect(getSignatureStatusesMock).toHaveBeenCalledWith({ abortSignal: expect.any(AbortSignal) });
        });

        it('waits for the signature notification when the transaction landed below the requested commitment', async () => {
            expect.assertions(3);

            // Given the block height is exceeded before the signature notification arrives.
            mockGetBlockHeightExceedencePromise.mockRejectedValue(BLOCK_HEIGHT_EXCEEDED_ERROR);

            // And the transaction has landed, but only at a lower commitment than requested.
            getSignatureStatusesMock.mockResolvedValue({
                value: [{ confirmationStatus: 'confirmed', err: null }],
            });

            // And the signature notification arrives later.
            mockGetRecentSignatureConfirmationPromise.mockImplementation(
                () => new Promise(resolve => setTimeout(resolve, DELAYED_SIGNATURE_INTERVAL)),
            );

            // When we send and confirm the transaction.
            const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });
            let settled = false;
            const resultPromise = sendAndConfirm(MOCK_BLOCKHASH_TRANSACTION, { commitment: 'finalized' }).finally(
                () => {
                    settled = true;
                },
            );

            // And we let the signature status lookup complete.
            await jest.advanceTimersByTimeAsync(0);

            // Then the status of the transaction's signature was looked up.
            expect(rpc.getSignatureStatuses).toHaveBeenCalledWith([MOCK_SIGNATURE]);

            // And the transaction is neither reported as expired nor as confirmed yet.
            expect(settled).toBe(false);

            // When the signature notification arrives.
            await jest.advanceTimersByTimeAsync(DELAYED_SIGNATURE_INTERVAL);

            // Then the transaction is reported as confirmed.
            await expect(resultPromise).resolves.toBeUndefined();
        });

        it('throws BLOCK_HEIGHT_EXCEEDED when the block height is exceeded and the transaction never landed', async () => {
            expect.assertions(1);

            // Given the block height is exceeded.
            mockGetBlockHeightExceedencePromise.mockRejectedValue(BLOCK_HEIGHT_EXCEEDED_ERROR);

            // And the transaction has no signature status.
            getSignatureStatusesMock.mockResolvedValue({ value: [null] });

            // When we send and confirm the transaction.
            const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });
            const resultPromise = sendAndConfirm(MOCK_BLOCKHASH_TRANSACTION, { commitment: 'finalized' });

            // Then the transaction is reported as expired.
            await expect(resultPromise).rejects.toThrow(BLOCK_HEIGHT_EXCEEDED_ERROR);
        });

        it('throws the transaction error when the transaction landed at the requested commitment but failed', async () => {
            expect.assertions(1);

            // Given the block height is exceeded before the signature notification arrives.
            mockGetBlockHeightExceedencePromise.mockRejectedValue(BLOCK_HEIGHT_EXCEEDED_ERROR);

            // And the transaction has landed at the requested commitment, but failed on-chain.
            getSignatureStatusesMock.mockResolvedValue({
                value: [{ confirmationStatus: 'finalized', err: { InstructionError: [0, 'InvalidAccountData'] } }],
            });

            // When we send and confirm the transaction.
            const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });
            const resultPromise = sendAndConfirm(MOCK_BLOCKHASH_TRANSACTION, { commitment: 'finalized' });

            // Then the on-chain error is thrown instead of BLOCK_HEIGHT_EXCEEDED.
            await expect(resultPromise).rejects.toThrow(
                getSolanaErrorFromTransactionError({ InstructionError: [0, 'InvalidAccountData'] }),
            );
        });

        it('throws BLOCK_HEIGHT_EXCEEDED when the signature status lookup fails', async () => {
            expect.assertions(2);

            // Given the block height is exceeded.
            mockGetBlockHeightExceedencePromise.mockRejectedValue(BLOCK_HEIGHT_EXCEEDED_ERROR);

            // And the signature status lookup fails.
            getSignatureStatusesMock.mockRejectedValue(new Error('RPC connection failed'));

            // When we send and confirm the transaction.
            const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });
            const resultPromise = sendAndConfirm(MOCK_BLOCKHASH_TRANSACTION, { commitment: 'finalized' });

            // Then the transaction is reported as expired rather than with the RPC error.
            await expect(resultPromise).rejects.toThrow(BLOCK_HEIGHT_EXCEEDED_ERROR);

            // And the status of the transaction's signature was looked up.
            expect(rpc.getSignatureStatuses).toHaveBeenCalledWith([MOCK_SIGNATURE]);
        });

        it('waits for the signature notification when the transaction failed below the requested commitment', async () => {
            expect.assertions(2);

            // Given the block height is exceeded before the signature notification arrives.
            mockGetBlockHeightExceedencePromise.mockRejectedValue(BLOCK_HEIGHT_EXCEEDED_ERROR);

            // And the transaction has an error, but only at a lower commitment than requested.
            getSignatureStatusesMock.mockResolvedValue({
                value: [{ confirmationStatus: 'processed', err: { InstructionError: [0, 'InvalidAccountData'] } }],
            });

            // And the signature notification later reports success at the requested commitment.
            mockGetRecentSignatureConfirmationPromise.mockImplementation(
                () => new Promise(resolve => setTimeout(resolve, DELAYED_SIGNATURE_INTERVAL)),
            );

            // When we send and confirm the transaction.
            const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });
            const resultPromise = sendAndConfirm(MOCK_BLOCKHASH_TRANSACTION, { commitment: 'finalized' });

            // And we let the signature status lookup complete.
            await jest.advanceTimersByTimeAsync(0);

            // Then the status of the transaction's signature was looked up.
            expect(rpc.getSignatureStatuses).toHaveBeenCalledWith([MOCK_SIGNATURE]);

            // When the signature notification arrives.
            await jest.advanceTimersByTimeAsync(DELAYED_SIGNATURE_INTERVAL);

            // Then the transaction is reported as confirmed.
            await expect(resultPromise).resolves.toBeUndefined();
        });

        it('rethrows other errors without looking up the signature status', async () => {
            expect.assertions(2);

            // Given the block height exceedence promise fails for an unrelated reason.
            const unrelatedError = new Error('o no');
            mockGetBlockHeightExceedencePromise.mockRejectedValue(unrelatedError);

            // When we send and confirm the transaction.
            const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });
            const resultPromise = sendAndConfirm(MOCK_BLOCKHASH_TRANSACTION, { commitment: 'finalized' });

            // Then that error is thrown.
            await expect(resultPromise).rejects.toThrow(unrelatedError);

            // And the signature status was not looked up.
            expect(rpc.getSignatureStatuses).not.toHaveBeenCalled();
        });

        it('does not look up the signature status when the signature notification arrives first', async () => {
            expect.assertions(2);

            // Given the signature notification reports that the transaction landed.
            mockGetRecentSignatureConfirmationPromise.mockResolvedValue(undefined);

            // When we send and confirm the transaction.
            const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });
            const resultPromise = sendAndConfirm(MOCK_BLOCKHASH_TRANSACTION, { commitment: 'finalized' });

            // Then the transaction is reported as confirmed.
            await expect(resultPromise).resolves.toBeUndefined();

            // And the signature status was not looked up.
            expect(rpc.getSignatureStatuses).not.toHaveBeenCalled();
        });
    });
});
