import { Signature } from '@solana/keys';

import { raceStrategies } from '../confirmation-strategy-racer';
import { createRecentSignatureConfirmationPromiseFactory } from '../confirmation-strategy-recent-signature';

const FOREVER_PROMISE = new Promise(() => {
    /* never resolve */
});

describe('raceStrategies', () => {
    beforeEach(() => {
        jest.useFakeTimers();
    });
    it('aborts the `AbortController` passed to `getRecentSignatureConfirmationPromise` when finished', async () => {
        expect.assertions(2);
        const getRecentSignatureConfirmationPromise = jest.fn();
        raceStrategies(
            'abc' as Signature,
            {
                commitment: 'finalized',
                getRecentSignatureConfirmationPromise,
            },
            function getSpecificStrategiesForRace() {
                return [];
            },
        ).catch(() => {});
        expect(getRecentSignatureConfirmationPromise).toHaveBeenCalledWith(
            expect.objectContaining({ abortSignal: expect.objectContaining({ aborted: false }) }),
        );
        await jest.runAllTimersAsync();
        expect(getRecentSignatureConfirmationPromise).toHaveBeenCalledWith(
            expect.objectContaining({ abortSignal: expect.objectContaining({ aborted: true }) }),
        );
    });
    it('aborts the `AbortController` passed to `getRecentSignatureConfirmationPromise` when the caller-supplied `AbortSignal` aborts', () => {
        const getRecentSignatureConfirmationPromise = jest.fn().mockReturnValue(FOREVER_PROMISE);
        const abortController = new AbortController();
        raceStrategies(
            'abc' as Signature,
            {
                abortSignal: abortController.signal,
                commitment: 'finalized',
                getRecentSignatureConfirmationPromise,
            },
            function getSpecificStrategiesForRace() {
                return [];
            },
        ).catch(() => {});
        expect(getRecentSignatureConfirmationPromise).toHaveBeenCalledWith(
            expect.objectContaining({ abortSignal: expect.objectContaining({ aborted: false }) }),
        );
        abortController.abort();
        expect(getRecentSignatureConfirmationPromise).toHaveBeenCalledWith(
            expect.objectContaining({ abortSignal: expect.objectContaining({ aborted: true }) }),
        );
    });
    it('aborts the `AbortController` passed to the specific strategies when finished', async () => {
        expect.assertions(2);
        const getSpecificStrategiesForRace = jest.fn().mockReturnValue([]);
        raceStrategies(
            'abc' as Signature,
            {
                commitment: 'finalized',
                getRecentSignatureConfirmationPromise: jest.fn(),
            },
            getSpecificStrategiesForRace,
        ).catch(() => {});
        expect(getSpecificStrategiesForRace).toHaveBeenCalledWith(
            expect.objectContaining({ abortSignal: expect.objectContaining({ aborted: false }) }),
        );
        await jest.runAllTimersAsync();
        expect(getSpecificStrategiesForRace).toHaveBeenCalledWith(
            expect.objectContaining({ abortSignal: expect.objectContaining({ aborted: true }) }),
        );
    });
    it('aborts the `AbortController` passed to the specific strategies when the caller-supplied `AbortSignal` aborts', () => {
        const getSpecificStrategiesForRace = jest.fn().mockReturnValue([]);
        const abortController = new AbortController();
        raceStrategies(
            'abc' as Signature,
            {
                abortSignal: abortController.signal,
                commitment: 'finalized',
                getRecentSignatureConfirmationPromise: jest.fn().mockReturnValue(FOREVER_PROMISE),
            },
            getSpecificStrategiesForRace,
        ).catch(() => {});
        expect(getSpecificStrategiesForRace).toHaveBeenCalledWith(
            expect.objectContaining({ abortSignal: expect.objectContaining({ aborted: false }) }),
        );
        abortController.abort();
        expect(getSpecificStrategiesForRace).toHaveBeenCalledWith(
            expect.objectContaining({ abortSignal: expect.objectContaining({ aborted: true }) }),
        );
    });
    it('forwards the caller abort reason to the strategies when aborted', () => {
        const getRecentSignatureConfirmationPromise = jest.fn().mockReturnValue(FOREVER_PROMISE);
        const getSpecificStrategiesForRace = jest.fn().mockReturnValue([]);
        const abortController = new AbortController();
        const abortReason = new Error('custom abort reason');
        raceStrategies(
            'abc' as Signature,
            {
                abortSignal: abortController.signal,
                commitment: 'finalized',
                getRecentSignatureConfirmationPromise,
            },
            getSpecificStrategiesForRace,
        ).catch(() => {});
        abortController.abort(abortReason);
        expect(getRecentSignatureConfirmationPromise).toHaveBeenCalledWith(
            expect.objectContaining({ abortSignal: expect.objectContaining({ aborted: true, reason: abortReason }) }),
        );
        expect(getSpecificStrategiesForRace).toHaveBeenCalledWith(
            expect.objectContaining({ abortSignal: expect.objectContaining({ aborted: true, reason: abortReason }) }),
        );
    });
    it('rejects with the caller abort reason instead of resolving when an abortable signature subscription ends on abort', async () => {
        expect.assertions(1);
        const abortController = new AbortController();
        const abortReason = new Error('custom abort reason');
        const getRecentSignatureConfirmationPromise = createRecentSignatureConfirmationPromiseFactory({
            rpc: {
                getSignatureStatuses: () => ({
                    reactiveStore: jest.fn().mockImplementation(() => {
                        throw new Error('not implemented');
                    }),
                    send: jest.fn().mockReturnValue(FOREVER_PROMISE),
                }),
            },
            rpcSubscriptions: {
                signatureNotifications: () => ({
                    reactive: jest.fn().mockRejectedValue(new Error('not implemented')),
                    reactiveStore: jest.fn().mockImplementation(() => {
                        throw new Error('not implemented');
                    }),
                    subscribe: jest.fn().mockImplementation(({ abortSignal }: { abortSignal: AbortSignal }) =>
                        Promise.resolve({
                            // eslint-disable-next-line require-yield
                            async *[Symbol.asyncIterator]() {
                                await new Promise<void>(resolve => {
                                    abortSignal.addEventListener('abort', () => resolve(), { once: true });
                                });
                            },
                        }),
                    ),
                }),
            },
        });
        const racePromise = raceStrategies(
            'abc' as Signature,
            {
                abortSignal: abortController.signal,
                commitment: 'finalized',
                getRecentSignatureConfirmationPromise,
            },
            function getSpecificStrategiesForRace() {
                return [FOREVER_PROMISE];
            },
        );
        await jest.runAllTimersAsync();
        abortController.abort(abortReason);
        await expect(racePromise).rejects.toBe(abortReason);
    });
});
