import type { RpcSubscriptionsTransport } from '@solana/rpc-subscriptions-spec';

import { getRpcSubscriptionsTransportWithSubscriptionCoalescing } from '../rpc-subscriptions-coalescer';

describe('getRpcSubscriptionsTransportWithSubscriptionCoalescing', () => {
    let mockInnerTransport: jest.Mock;
    let mockOn: jest.Mock;
    let coalescedTransport: RpcSubscriptionsTransport;
    function receiveError(err?: unknown) {
        mockOn.mock.calls.filter(([type]) => type === 'error').forEach(([_, listener]) => listener(err));
    }
    beforeEach(() => {
        mockOn = jest.fn();
        mockInnerTransport = jest.fn().mockResolvedValue({ on: mockOn });
        coalescedTransport = getRpcSubscriptionsTransportWithSubscriptionCoalescing(mockInnerTransport);
    });
    afterEach(() => {
        jest.useRealTimers();
    });
    it('returns the inner transport', async () => {
        expect.assertions(1);
        const expectedDataPublisher = { on: mockOn };
        mockInnerTransport.mockResolvedValue(expectedDataPublisher);
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
            signal: new AbortController().signal,
        };
        const transportPromise = coalescedTransport(config);
        await expect(transportPromise).resolves.toBe(expectedDataPublisher);
    });
    it('passes the `execute` config to the inner transport', () => {
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
            signal: new AbortController().signal,
        };
        coalescedTransport(config).catch(() => {});
        expect(mockInnerTransport).toHaveBeenCalledWith(
            expect.objectContaining({
                execute: config.execute,
            }),
        );
    });
    it('passes the `rpcRequest` config to the inner transport', () => {
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
            signal: new AbortController().signal,
        };
        coalescedTransport(config).catch(() => {});
        expect(mockInnerTransport).toHaveBeenCalledWith(
            expect.objectContaining({
                request: { methodName: 'foo', params: [] },
            }),
        );
    });
    it('calls the inner transport once per subscriber whose hashes do not match, in the same runloop', () => {
        const config = {
            execute: jest.fn(),
            signal: new AbortController().signal,
        };
        coalescedTransport({
            request: { methodName: 'methodA', params: [] },
            ...config,
        }).catch(() => {});
        coalescedTransport({
            request: { methodName: 'methodB', params: [] },
            ...config,
        }).catch(() => {});
        expect(mockInnerTransport).toHaveBeenCalledTimes(2);
    });
    it('calls the inner transport once per subscriber whose hashes do not match, in different runloops', async () => {
        expect.assertions(1);
        const config = {
            execute: jest.fn(),
            signal: new AbortController().signal,
        };
        await coalescedTransport({ ...config, request: { methodName: 'methodA', params: [] } });
        await coalescedTransport({ ...config, request: { methodName: 'methodB', params: [] } });
        expect(mockInnerTransport).toHaveBeenCalledTimes(2);
    });
    it('only calls the inner transport once, in the same runloop', () => {
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
            signal: new AbortController().signal,
        };
        coalescedTransport(config).catch(() => {});
        coalescedTransport(config).catch(() => {});
        expect(mockInnerTransport).toHaveBeenCalledTimes(1);
    });
    it('only calls the inner transport once, in different runloops', async () => {
        expect.assertions(1);
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
            signal: new AbortController().signal,
        };
        await coalescedTransport(config);
        await coalescedTransport(config);
        expect(mockInnerTransport).toHaveBeenCalledTimes(1);
    });
    it('delivers the same value to each subscriber, in the same runloop', async () => {
        expect.assertions(1);
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
            signal: new AbortController().signal,
        };
        const [publisherA, publisherB] = await Promise.all([coalescedTransport(config), coalescedTransport(config)]);
        expect(publisherA).toBe(publisherB);
    });
    it('delivers the same value to each subscriber, in different runloops', async () => {
        expect.assertions(1);
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
            signal: new AbortController().signal,
        };
        const publisherA = await coalescedTransport(config);
        const publisherB = await coalescedTransport(config);
        expect(publisherA).toBe(publisherB);
    });
    it('does not fire the inner abort signal if fewer than all subscribers abort, in the same runloop', async () => {
        expect.assertions(1);
        jest.useFakeTimers();
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
        };
        const abortControllerB = new AbortController();
        coalescedTransport({ ...config, signal: new AbortController().signal }).catch(() => {});
        coalescedTransport({ ...config, signal: abortControllerB.signal }).catch(() => {});
        abortControllerB.abort();
        await jest.runAllTimersAsync();
        expect(mockInnerTransport.mock.lastCall?.[0].signal).toHaveProperty('aborted', false);
    });
    it('fires the inner abort signal if all subscribers abort, in the same runloop', async () => {
        expect.assertions(1);
        jest.useFakeTimers();
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
        };
        const abortControllerA = new AbortController();
        const abortControllerB = new AbortController();
        coalescedTransport({ ...config, signal: abortControllerA.signal }).catch(() => {});
        coalescedTransport({ ...config, signal: abortControllerB.signal }).catch(() => {});
        abortControllerA.abort();
        abortControllerB.abort();
        await jest.runAllTimersAsync();
        expect(mockInnerTransport.mock.lastCall?.[0].signal).toHaveProperty('aborted', true);
    });
    it('fires the inner abort signal if all subscribers abort, in different runloops', async () => {
        expect.assertions(1);
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
        };
        const abortControllerA = new AbortController();
        const abortControllerB = new AbortController();
        coalescedTransport({ ...config, signal: abortControllerA.signal }).catch(() => {});
        await jest.runAllTimersAsync();
        coalescedTransport({ ...config, signal: abortControllerB.signal }).catch(() => {});
        await jest.runAllTimersAsync();
        abortControllerA.abort();
        abortControllerB.abort();
        await jest.runAllTimersAsync();
        expect(mockInnerTransport.mock.lastCall?.[0].signal).toHaveProperty('aborted', true);
    });
    it('does not fire the inner abort signal if the subscriber count is non zero at the end of the runloop, despite having aborted all in the middle of it', async () => {
        expect.assertions(1);
        jest.useFakeTimers();
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
        };
        const abortControllerA = new AbortController();
        coalescedTransport({ ...config, signal: abortControllerA.signal }).catch(() => {});
        abortControllerA.abort();
        coalescedTransport({ ...config, signal: new AbortController().signal }).catch(() => {});
        await jest.runAllTimersAsync();
        expect(mockInnerTransport.mock.lastCall?.[0].signal).toHaveProperty('aborted', false);
    });
    it('rejects with the signal reason when the signal is already aborted', async () => {
        expect.assertions(1);
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
        };
        await expect(coalescedTransport({ ...config, signal: AbortSignal.abort('o no') })).rejects.toBe('o no');
    });
    it('does not call the inner transport when the signal is already aborted', () => {
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
        };
        coalescedTransport({ ...config, signal: AbortSignal.abort('o no') }).catch(() => {});
        expect(mockInnerTransport).not.toHaveBeenCalled();
    });
    it('fires the inner abort signal when every subscriber whose signal was not already aborted aborts', async () => {
        expect.assertions(1);
        jest.useFakeTimers();
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
        };
        const abortController = new AbortController();
        coalescedTransport({ ...config, signal: AbortSignal.abort('o no') }).catch(() => {});
        coalescedTransport({ ...config, signal: abortController.signal }).catch(() => {});
        abortController.abort();
        await jest.runAllTimersAsync();
        expect(mockInnerTransport.mock.lastCall?.[0].signal).toHaveProperty('aborted', true);
    });
    it('does not re-coalesce new requests behind an errored transport', async () => {
        expect.assertions(1);
        jest.useFakeTimers();
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
        };
        coalescedTransport({ ...config, signal: new AbortController().signal }).catch(() => {});
        await jest.runAllTimersAsync();
        receiveError('o no');
        coalescedTransport({ ...config, signal: new AbortController().signal }).catch(() => {});
        expect(mockInnerTransport).toHaveBeenCalledTimes(2);
    });
    it('does not re-coalesce new requests behind a transport that rejects before creating a publisher', async () => {
        expect.assertions(4);
        jest.useFakeTimers();
        const transportError = new Error('o no');
        mockInnerTransport.mockRejectedValueOnce(transportError);
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
        };
        const firstTransportPromise = coalescedTransport({
            ...config,
            signal: new AbortController().signal,
        });
        await expect(firstTransportPromise).rejects.toBe(transportError);
        await jest.runAllTimersAsync();
        expect(mockInnerTransport.mock.calls[0][0].signal).toHaveProperty('aborted', true);

        const publisher = await coalescedTransport({
            ...config,
            signal: new AbortController().signal,
        });
        expect(publisher).toEqual({ on: mockOn });
        expect(mockInnerTransport).toHaveBeenCalledTimes(2);
    });
    it('re-dials when a subscriber retries from within the rejection handler of a transport that rejected before creating a publisher', async () => {
        expect.assertions(2);
        mockInnerTransport.mockRejectedValueOnce(new Error('o no'));
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
        };
        const retried = coalescedTransport({ ...config, signal: new AbortController().signal }).catch(() =>
            coalescedTransport({ ...config, signal: new AbortController().signal }),
        );
        await expect(retried).resolves.toEqual({ on: mockOn });
        expect(mockInnerTransport).toHaveBeenCalledTimes(2);
    });
    it('does not cancel a newly-coalesced transport when an old errored one is aborted', async () => {
        expect.assertions(2);
        jest.useFakeTimers();
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
        };
        const abortControllerA = new AbortController();
        /**
         * PHASE 1
         * Create and fail a transport.
         */
        await coalescedTransport({ ...config, signal: abortControllerA.signal });
        receiveError('o no');
        mockInnerTransport.mockClear();
        /**
         * PHASE 2
         * Create a new transport
         */
        const publisherA = await coalescedTransport({ ...config, signal: new AbortController().signal });
        /**
         * PHASE 3
         * Abort the original subscriber
         */
        abortControllerA.abort();
        await jest.runAllTimersAsync();
        /**
         * PHASE 4
         * Create a new transport and expect it to coalesce behind the one in phase 2
         */
        const publisherB = await coalescedTransport({ ...config, signal: new AbortController().signal });
        expect(publisherA).toBe(publisherB);
        expect(mockInnerTransport).toHaveBeenCalledTimes(1);
    });
    it('does not cancel a newly-coalesced transport when a rejected one is aborted', async () => {
        expect.assertions(3);
        jest.useFakeTimers();
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
        };
        const abortControllerA = new AbortController();
        /**
         * PHASE 1
         * Create a transport that rejects before establishing (eg: the WebSocket failed to connect).
         */
        mockInnerTransport.mockRejectedValueOnce(new Error('o no'));
        await expect(coalescedTransport({ ...config, signal: abortControllerA.signal })).rejects.toThrow('o no');
        await jest.runAllTimersAsync();
        mockInnerTransport.mockClear();
        /**
         * PHASE 2
         * Create a new transport
         */
        const publisherA = await coalescedTransport({ ...config, signal: new AbortController().signal });
        /**
         * PHASE 3
         * Abort the original subscriber
         */
        abortControllerA.abort();
        await jest.runAllTimersAsync();
        /**
         * PHASE 4
         * Create a new transport and expect it to coalesce behind the one in phase 2
         */
        const publisherB = await coalescedTransport({ ...config, signal: new AbortController().signal });
        expect(publisherA).toBe(publisherB);
        expect(mockInnerTransport).toHaveBeenCalledTimes(1);
    });
    it('does not evict a newer transport when a stale one rejects after all of its subscribers aborted', async () => {
        expect.assertions(2);
        jest.useFakeTimers();
        const config = {
            execute: jest.fn(),
            request: { methodName: 'foo', params: [] },
        };
        const { promise: stalePublisherPromise, reject: rejectStalePublisher } = Promise.withResolvers<never>();
        mockInnerTransport.mockReturnValueOnce(stalePublisherPromise);
        const abortControllerA = new AbortController();
        /**
         * PHASE 1
         * Subscribe with a transport whose dial is still pending, then abort every subscriber.
         */
        coalescedTransport({ ...config, signal: abortControllerA.signal }).catch(() => {});
        abortControllerA.abort();
        await jest.runAllTimersAsync();
        /**
         * PHASE 2
         * Subscribe again, creating a fresh transport.
         */
        const publisherB = await coalescedTransport({ ...config, signal: new AbortController().signal });
        /**
         * PHASE 3
         * The stale dial from phase 1 rejects late (eg: a shared pooled channel failed to connect).
         */
        rejectStalePublisher(new Error('o no'));
        await jest.runAllTimersAsync();
        /**
         * PHASE 4
         * Expect a new subscriber to coalesce behind the transport from phase 2.
         */
        const publisherC = await coalescedTransport({ ...config, signal: new AbortController().signal });
        expect(publisherC).toBe(publisherB);
        expect(mockInnerTransport).toHaveBeenCalledTimes(2);
    });
});
