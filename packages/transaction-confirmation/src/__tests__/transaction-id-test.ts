import type { TransactionId } from '@solana/transactions';

import { createRecentSignatureConfirmationPromiseFactory } from '../confirmation-strategy-recent-signature';
import { waitForRecentTransactionConfirmationUntilTimeout } from '../waiters';

const signature = '91452d7930f08c0cfab02a16d58b85c619028b2cb8883f31669c6b41c83124d9' as TransactionId;

describe('v2 transaction ID confirmation', () => {
    it.each([
        {
            expected: { message: 'confirmation timed out' },
            mode: 'timeout',
            trigger: (_controller: AbortController, reject: (reason: Error) => void) =>
                reject(new Error('confirmation timed out')),
        },
        {
            expected: { name: 'AbortError' },
            mode: 'abort',
            trigger: (controller: AbortController) => controller.abort(),
        },
    ])('forwards the hex ID and cancels both RPC paths on $mode', async ({ trigger, expected }) => {
        expect.assertions(5);
        const controller = new AbortController();
        let signalStarted!: () => void;
        const started = new Promise<void>(resolve => {
            signalStarted = resolve;
        });
        let rejectTimeout!: (reason: Error) => void;
        const timeout = new Promise<never>((_, reject) => {
            rejectTimeout = reject;
        });
        const subscribe = jest.fn().mockResolvedValue({
            [Symbol.asyncIterator]: jest.fn().mockReturnValue({
                next: () =>
                    new Promise(() => {
                        /* pending */
                    }),
            }),
        });
        const send = jest.fn().mockImplementation(({ abortSignal }: { abortSignal: AbortSignal }) => {
            signalStarted();
            return new Promise((_, reject) => {
                abortSignal.addEventListener('abort', () => reject(new DOMException('RPC aborted', 'AbortError')), {
                    once: true,
                });
            });
        });
        const signatureNotifications = jest.fn().mockReturnValue({ subscribe });
        const getSignatureStatuses = jest.fn().mockReturnValue({ send });
        const getRecentSignatureConfirmationPromise = createRecentSignatureConfirmationPromiseFactory({
            rpc: { getSignatureStatuses },
            rpcSubscriptions: { signatureNotifications },
        });
        const confirmation = waitForRecentTransactionConfirmationUntilTimeout({
            abortSignal: controller.signal,
            commitment: 'confirmed',
            getRecentSignatureConfirmationPromise,
            getTimeoutPromise: () => timeout,
            signature,
        });
        await started;
        expect(signatureNotifications).toHaveBeenCalledWith(signature, { commitment: 'confirmed' });
        expect(getSignatureStatuses).toHaveBeenCalledWith([signature]);
        trigger(controller, rejectTimeout);
        await expect(confirmation).rejects.toMatchObject(expected);
        expect(subscribe.mock.calls[0][0].abortSignal.aborted).toBe(true);
        expect(send.mock.calls[0][0].abortSignal.aborted).toBe(true);
    });
});
