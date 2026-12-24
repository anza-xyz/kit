import { Address } from '@solana/addresses';
import { getBase58Encoder, getBase64Decoder } from '@solana/codecs-strings';
import { SOLANA_ERROR__INVALID_NONCE, SOLANA_ERROR__NONCE_ACCOUNT_NOT_FOUND, SolanaError } from '@solana/errors';
import { Nonce } from '@solana/transaction-messages';

import { createNonceInvalidationPromiseFactory } from '../confirmation-strategy-nonce';

const FOREVER_PROMISE = new Promise(() => {
    /* never resolve */
});

describe('createNonceInvalidationPromiseFactory', () => {
    function getBase64EncodedNonceAccountData(nonceValue: Nonce) {
        // This is mostly fake; we just put the nonce value in the correct spot in the byte buffer
        // without actually implementing the rest.
        const NONCE_VALUE_OFFSET =
            4 + // version(u32)
            4 + // state(u32)
            32; // nonce authority(pubkey)
        const bytes = new Uint8Array(
            NONCE_VALUE_OFFSET + // zeros up to the offset
                32, // nonce value(pubkey)
            // don't care about anything after this
        );
        bytes.set(getBase58Encoder().encode(nonceValue), NONCE_VALUE_OFFSET);
        return [getBase64Decoder().decode(bytes), 'base64'];
    }
    let accountNotificationGenerator: jest.Mock;
    let createPendingSubscription: jest.Mock;
    let createSubscriptionIterable: jest.Mock;
    let getAccountInfoMock: jest.Mock;
    let getNonceInvalidationPromise: ReturnType<typeof createNonceInvalidationPromiseFactory>;
    beforeEach(() => {
        jest.useFakeTimers();
        accountNotificationGenerator = jest.fn().mockImplementation(async function* () {
            yield await FOREVER_PROMISE;
        });
        getAccountInfoMock = jest.fn().mockReturnValue(FOREVER_PROMISE);
        const rpc = {
            getAccountInfo: () => ({
                reactiveStore: jest.fn().mockImplementation(() => {
                    throw new Error('not implemented');
                }),
                send: getAccountInfoMock,
            }),
        };
        createSubscriptionIterable = jest.fn().mockResolvedValue({
            [Symbol.asyncIterator]: accountNotificationGenerator,
        });
        createPendingSubscription = jest.fn().mockReturnValue({
            reactive: jest.fn().mockRejectedValue(new Error('not implemented')),
            reactiveStore: jest.fn().mockImplementation(() => {
                throw new Error('not implemented');
            }),
            subscribe: createSubscriptionIterable,
        });
        const rpcSubscriptions = {
            accountNotifications: createPendingSubscription,
        };
        getNonceInvalidationPromise = createNonceInvalidationPromiseFactory({ rpc, rpcSubscriptions });
    });
    it('calls the abort signal passed to the account info query when aborted', async () => {
        expect.assertions(2);
        const abortController = new AbortController();
        getNonceInvalidationPromise({
            abortSignal: abortController.signal,
            commitment: 'finalized',
            currentNonceValue: '4'.repeat(44) as Nonce,
            nonceAccountAddress: '9'.repeat(44) as Address,
        }).catch(() => {});
        await jest.runAllTimersAsync();
        expect(getAccountInfoMock).toHaveBeenCalledWith({
            abortSignal: expect.objectContaining({ aborted: false }),
        });
        abortController.abort();
        expect(getAccountInfoMock).toHaveBeenCalledWith({
            abortSignal: expect.objectContaining({ aborted: true }),
        });
    });
    it('calls the abort signal passed to the account subscription when aborted', () => {
        const abortController = new AbortController();
        getNonceInvalidationPromise({
            abortSignal: abortController.signal,
            commitment: 'finalized',
            currentNonceValue: '4'.repeat(44) as Nonce,
            nonceAccountAddress: '9'.repeat(44) as Address,
        }).catch(() => {});
        expect(createSubscriptionIterable).toHaveBeenCalledWith({
            abortSignal: expect.objectContaining({ aborted: false }),
        });
        abortController.abort();
        expect(createSubscriptionIterable).toHaveBeenCalledWith({
            abortSignal: expect.objectContaining({ aborted: true }),
        });
    });
    it('sets up a subscription for notifications about nonce account changes', async () => {
        expect.assertions(2);
        getNonceInvalidationPromise({
            abortSignal: new AbortController().signal,
            commitment: 'finalized',
            currentNonceValue: '4'.repeat(44) as Nonce,
            nonceAccountAddress: '9'.repeat(44) as Address,
        }).catch(() => {});
        await jest.runAllTimersAsync();
        expect(createPendingSubscription).toHaveBeenCalledWith('9'.repeat(44), {
            commitment: 'finalized',
            encoding: 'base64',
        });
        expect(createSubscriptionIterable).toHaveBeenCalled();
    });
    it('does not fire off the one shot query for the nonce value until the subscription is set up', async () => {
        expect.assertions(2);
        let setupSubscription;
        createSubscriptionIterable.mockReturnValue(
            new Promise(resolve => {
                setupSubscription = resolve;
            }),
        );
        getNonceInvalidationPromise({
            abortSignal: new AbortController().signal,
            commitment: 'finalized',
            currentNonceValue: '4'.repeat(44) as Nonce,
            nonceAccountAddress: '9'.repeat(44) as Address,
        }).catch(() => {});
        await jest.runAllTimersAsync();
        expect(getAccountInfoMock).not.toHaveBeenCalled();
        // FIXME: https://github.com/microsoft/TypeScript/issues/11498
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        setupSubscription({
            [Symbol.asyncIterator]: accountNotificationGenerator,
        });
        await jest.runAllTimersAsync();
        expect(getAccountInfoMock).toHaveBeenCalled();
    });
    it('continues to pend when the nonce value returned by the one-shot query is the same as the expected one', async () => {
        expect.assertions(1);
        getAccountInfoMock.mockResolvedValue({
            value: {
                data: ['4'.repeat(44), 'base58'],
            },
        });
        const invalidationPromise = getNonceInvalidationPromise({
            abortSignal: new AbortController().signal,
            commitment: 'finalized',
            currentNonceValue: '4'.repeat(44) as Nonce,
            nonceAccountAddress: '9'.repeat(44) as Address,
        });
        await jest.runAllTimersAsync();
        await expect(Promise.race([invalidationPromise, Promise.resolve('pending')])).resolves.toBe('pending');
    });
    it('fatals when the nonce account can not be found', async () => {
        expect.assertions(1);
        getAccountInfoMock.mockResolvedValue({ value: null });
        const invalidationPromise = getNonceInvalidationPromise({
            abortSignal: new AbortController().signal,
            commitment: 'finalized',
            currentNonceValue: '4'.repeat(44) as Nonce,
            nonceAccountAddress: '9'.repeat(44) as Address,
        });
        await expect(invalidationPromise).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__NONCE_ACCOUNT_NOT_FOUND, {
                nonceAccountAddress: '9'.repeat(44),
            }),
        );
    });
    it('fatals when the nonce value returned by the one-shot query is different than the expected one', async () => {
        expect.assertions(1);
        getAccountInfoMock.mockResolvedValue({
            value: {
                data: ['5'.repeat(44), 'base58'],
            },
        });
        const invalidationPromise = getNonceInvalidationPromise({
            abortSignal: new AbortController().signal,
            commitment: 'finalized',
            currentNonceValue: '4'.repeat(44) as Nonce,
            nonceAccountAddress: '9'.repeat(44) as Address,
        });
        await expect(invalidationPromise).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__INVALID_NONCE, {
                actualNonceValue: '55555555555555555555555555555555555555555555',
                expectedNonceValue: '44444444444444444444444444444444444444444444',
            }),
        );
    });
    it('continues to pend when the nonce value returned by the account subscription is the same as the expected one', async () => {
        expect.assertions(1);
        accountNotificationGenerator.mockImplementation(async function* () {
            yield {
                value: {
                    data: getBase64EncodedNonceAccountData('4'.repeat(44) as Nonce),
                },
            };
            yield FOREVER_PROMISE;
        });
        const invalidationPromise = getNonceInvalidationPromise({
            abortSignal: new AbortController().signal,
            commitment: 'finalized',
            currentNonceValue: '4'.repeat(44) as Nonce,
            nonceAccountAddress: '9'.repeat(44) as Address,
        });
        await jest.runAllTimersAsync();
        await expect(Promise.race([invalidationPromise, Promise.resolve('pending')])).resolves.toBe('pending');
    });
    it('fatals when the nonce value returned by the account subscription is different than the expected one', async () => {
        expect.assertions(1);
        accountNotificationGenerator.mockImplementation(async function* () {
            yield { value: { data: getBase64EncodedNonceAccountData('5'.repeat(44) as Nonce) } };
            yield FOREVER_PROMISE;
        });
        const invalidationPromise = getNonceInvalidationPromise({
            abortSignal: new AbortController().signal,
            commitment: 'finalized',
            currentNonceValue: '4'.repeat(44) as Nonce,
            nonceAccountAddress: '9'.repeat(44) as Address,
        });
        await expect(invalidationPromise).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__INVALID_NONCE, {
                actualNonceValue: '55555555555555555555555555555555555555555555',
                expectedNonceValue: '44444444444444444444444444444444444444444444',
            }),
        );
    });
    it('throws if started aborted', async () => {
        expect.assertions(3);
        const abortController = new AbortController();
        abortController.abort();
        await expect(
            getNonceInvalidationPromise({
                abortSignal: abortController.signal,
                commitment: 'finalized',
                currentNonceValue: '4'.repeat(44) as Nonce,
                nonceAccountAddress: '9'.repeat(44) as Address,
            }),
        ).rejects.toThrow(/operation was aborted/);
        expect(createSubscriptionIterable).not.toHaveBeenCalled();
        expect(getAccountInfoMock).not.toHaveBeenCalled();
    });
    it('throws if aborted while waiting for the account subscription', async () => {
        expect.assertions(2);
        const abortController = new AbortController();
        let resolveSubscription!: (value: unknown) => void;
        createSubscriptionIterable.mockReturnValue(
            new Promise(resolve => {
                resolveSubscription = resolve;
            }),
        );
        const invalidationPromise = getNonceInvalidationPromise({
            abortSignal: abortController.signal,
            commitment: 'finalized',
            currentNonceValue: '4'.repeat(44) as Nonce,
            nonceAccountAddress: '9'.repeat(44) as Address,
        });
        await jest.runAllTimersAsync();
        abortController.abort();
        resolveSubscription({
            [Symbol.asyncIterator]: accountNotificationGenerator,
        });
        await expect(invalidationPromise).rejects.toThrow(/operation was aborted/);
        expect(getAccountInfoMock).not.toHaveBeenCalled();
    });
    it('throws if aborted while waiting for the account info query', async () => {
        expect.assertions(1);
        const abortController = new AbortController();
        let resolveAccountInfo!: (value: { value: { data: [string, string] } }) => void;
        getAccountInfoMock.mockReturnValue(
            new Promise(resolve => {
                resolveAccountInfo = resolve;
            }),
        );
        const invalidationPromise = getNonceInvalidationPromise({
            abortSignal: abortController.signal,
            commitment: 'finalized',
            currentNonceValue: '4'.repeat(44) as Nonce,
            nonceAccountAddress: '9'.repeat(44) as Address,
        });
        await jest.runAllTimersAsync();
        abortController.abort();
        resolveAccountInfo({
            value: {
                data: ['5'.repeat(44), 'base58'],
            },
        });
        await expect(invalidationPromise).rejects.toThrow(/operation was aborted/);
    });
    it('throws if aborted while the account subscription is working', async () => {
        expect.assertions(1);
        const abortController = new AbortController();
        let resolveAccountSubscription!: () => void;
        const accountSubscriptionReturnPromise = new Promise<void>(resolve => {
            resolveAccountSubscription = resolve;
        });
        accountNotificationGenerator.mockImplementation(
            // eslint-disable-next-line require-yield
            async function* () {
                await accountSubscriptionReturnPromise;
            },
        );
        const invalidationPromise = getNonceInvalidationPromise({
            abortSignal: abortController.signal,
            commitment: 'finalized',
            currentNonceValue: '4'.repeat(44) as Nonce,
            nonceAccountAddress: '9'.repeat(44) as Address,
        });
        await jest.runAllTimersAsync();
        abortController.abort();
        resolveAccountSubscription();
        await expect(invalidationPromise).rejects.toThrow(/operation was aborted/);
    });
    it('continues to pend when the account subscription ends without yielding an invalid nonce', async () => {
        expect.assertions(1);
        accountNotificationGenerator.mockImplementation(
            // eslint-disable-next-line require-yield
            async function* () {
                await Promise.resolve();
            },
        );
        const invalidationPromise = getNonceInvalidationPromise({
            abortSignal: new AbortController().signal,
            commitment: 'finalized',
            currentNonceValue: '4'.repeat(44) as Nonce,
            nonceAccountAddress: '9'.repeat(44) as Address,
        });
        await jest.runAllTimersAsync();
        await expect(Promise.race([invalidationPromise, Promise.resolve('pending')])).resolves.toBe('pending');
    });
    it('aborts the cleanup signal when setting up the account subscription fails', async () => {
        expect.assertions(2);
        const abortController = new AbortController();
        const addEventListenerSpy = jest.spyOn(abortController.signal, 'addEventListener');
        createSubscriptionIterable.mockRejectedValue(new Error('o no'));
        await expect(
            getNonceInvalidationPromise({
                abortSignal: abortController.signal,
                commitment: 'finalized',
                currentNonceValue: '4'.repeat(44) as Nonce,
                nonceAccountAddress: '9'.repeat(44) as Address,
            }),
        ).rejects.toThrow('o no');
        const cleanupSignal = (addEventListenerSpy.mock.calls[0][2] as { signal: AbortSignal }).signal;
        expect(cleanupSignal.aborted).toBe(true);
    });
    it('forwards the abort reason when the caller aborts', async () => {
        expect.assertions(2);
        const abortController = new AbortController();
        const abortReason = new Error('custom abort reason');
        getNonceInvalidationPromise({
            abortSignal: abortController.signal,
            commitment: 'finalized',
            currentNonceValue: '4'.repeat(44) as Nonce,
            nonceAccountAddress: '9'.repeat(44) as Address,
        }).catch(() => {});
        await jest.runAllTimersAsync();
        abortController.abort(abortReason);
        expect(createSubscriptionIterable).toHaveBeenCalledWith({
            abortSignal: expect.objectContaining({ aborted: true, reason: abortReason }),
        });
        expect(getAccountInfoMock).toHaveBeenCalledWith({
            abortSignal: expect.objectContaining({ aborted: true, reason: abortReason }),
        });
    });
    it('throws if aborted after the account subscription ends without yielding an invalid nonce', async () => {
        expect.assertions(2);
        const abortController = new AbortController();
        const abortReason = new Error('custom abort reason');
        getAccountInfoMock.mockResolvedValue({
            value: {
                data: ['4'.repeat(44), 'base58'],
            },
        });
        accountNotificationGenerator.mockImplementation(
            // eslint-disable-next-line require-yield
            async function* () {
                await Promise.resolve();
            },
        );
        const invalidationPromise = getNonceInvalidationPromise({
            abortSignal: abortController.signal,
            commitment: 'finalized',
            currentNonceValue: '4'.repeat(44) as Nonce,
            nonceAccountAddress: '9'.repeat(44) as Address,
        });
        await jest.runAllTimersAsync();
        await expect(Promise.race([invalidationPromise, Promise.resolve('pending')])).resolves.toBe('pending');
        abortController.abort(abortReason);
        await expect(invalidationPromise).rejects.toBe(abortReason);
    });
    it('throws if aborted before processing a queued account notification', async () => {
        expect.assertions(1);
        const abortController = new AbortController();
        let resolveNotification!: (value: { value: { data: string[] } }) => void;
        accountNotificationGenerator.mockImplementation(async function* () {
            yield await new Promise(resolve => {
                resolveNotification = resolve;
            });
        });
        const invalidationPromise = getNonceInvalidationPromise({
            abortSignal: abortController.signal,
            commitment: 'finalized',
            currentNonceValue: '4'.repeat(44) as Nonce,
            nonceAccountAddress: '9'.repeat(44) as Address,
        });
        await jest.runAllTimersAsync();
        abortController.abort();
        resolveNotification({ value: { data: getBase64EncodedNonceAccountData('5'.repeat(44) as Nonce) } });
        await expect(invalidationPromise).rejects.toThrow(/operation was aborted/);
    });
});
