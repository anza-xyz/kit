/* eslint-disable @typescript-eslint/ban-ts-comment */
import { GetSignatureStatusesApi, Rpc, RpcDevnet, RpcMainnet, RpcTestnet } from '@solana/rpc';
import {
    RpcSubscriptions,
    RpcSubscriptionsDevnet,
    RpcSubscriptionsMainnet,
    RpcSubscriptionsTestnet,
    SignatureNotificationsApi,
} from '@solana/rpc-subscriptions';
import type { TransactionId } from '@solana/transactions';

import { raceStrategies } from '../confirmation-strategy-racer';
import { createRecentSignatureConfirmationPromiseFactory } from '../confirmation-strategy-recent-signature';
import { getTimeoutPromise } from '../confirmation-strategy-timeout';
import { waitForRecentTransactionConfirmationUntilTimeout } from '../waiters';

const rpc = null as unknown as Rpc<GetSignatureStatusesApi>;
const rpcDevnet = null as unknown as RpcDevnet<GetSignatureStatusesApi>;
const rpcTestnet = null as unknown as RpcTestnet<GetSignatureStatusesApi>;
const rpcMainnet = null as unknown as RpcMainnet<GetSignatureStatusesApi>;

const rpcSubscriptions = null as unknown as RpcSubscriptions<SignatureNotificationsApi>;
const rpcSubscriptionsDevnet = null as unknown as RpcSubscriptionsDevnet<SignatureNotificationsApi>;
const rpcSubscriptionsMainnet = null as unknown as RpcSubscriptionsMainnet<SignatureNotificationsApi>;
const rpcSubscriptionsTestnet = null as unknown as RpcSubscriptionsTestnet<SignatureNotificationsApi>;

// [DESCRIBE] createRecentSignatureConfirmationPromiseFactory
{
    {
        // It typechecks when the RPC clusters match.
        createRecentSignatureConfirmationPromiseFactory({ rpc, rpcSubscriptions });
        createRecentSignatureConfirmationPromiseFactory({ rpc: rpcDevnet, rpcSubscriptions: rpcSubscriptionsDevnet });
        createRecentSignatureConfirmationPromiseFactory({ rpc: rpcTestnet, rpcSubscriptions: rpcSubscriptionsTestnet });
        createRecentSignatureConfirmationPromiseFactory({ rpc: rpcMainnet, rpcSubscriptions: rpcSubscriptionsMainnet });
    }
    {
        // It typechecks when either RPC is generic.
        createRecentSignatureConfirmationPromiseFactory({ rpc, rpcSubscriptions });
        createRecentSignatureConfirmationPromiseFactory({ rpc: rpcDevnet, rpcSubscriptions });
        createRecentSignatureConfirmationPromiseFactory({ rpc: rpcTestnet, rpcSubscriptions });
        createRecentSignatureConfirmationPromiseFactory({ rpc: rpcMainnet, rpcSubscriptions });
        createRecentSignatureConfirmationPromiseFactory({ rpc, rpcSubscriptions: rpcSubscriptionsDevnet });
        createRecentSignatureConfirmationPromiseFactory({ rpc, rpcSubscriptions: rpcSubscriptionsTestnet });
        createRecentSignatureConfirmationPromiseFactory({ rpc, rpcSubscriptions: rpcSubscriptionsMainnet });
    }
    {
        // It fails to typecheck when explicit RPC clusters mismatch.
        // @ts-expect-error
        createRecentSignatureConfirmationPromiseFactory({ rpc: rpcDevnet, rpcSubscriptions: rpcSubscriptionsTestnet });
        // @ts-expect-error
        createRecentSignatureConfirmationPromiseFactory({ rpc: rpcDevnet, rpcSubscriptions: rpcSubscriptionsMainnet });
        // @ts-expect-error
        createRecentSignatureConfirmationPromiseFactory({ rpc: rpcTestnet, rpcSubscriptions: rpcSubscriptionsMainnet });
        // @ts-expect-error
        createRecentSignatureConfirmationPromiseFactory({ rpc: rpcTestnet, rpcSubscriptions: rpcSubscriptionsDevnet });
        // @ts-expect-error
        createRecentSignatureConfirmationPromiseFactory({ rpc: rpcMainnet, rpcSubscriptions: rpcSubscriptionsDevnet });
        // @ts-expect-error
        createRecentSignatureConfirmationPromiseFactory({ rpc: rpcMainnet, rpcSubscriptions: rpcSubscriptionsTestnet });
    }
}

// [DESCRIBE] TransactionId support
{
    const transactionId = null as unknown as TransactionId;
    const abortSignal = null as unknown as AbortSignal;
    const getRecentSignatureConfirmationPromise = createRecentSignatureConfirmationPromiseFactory({
        rpc,
        rpcSubscriptions,
    });

    {
        // It accepts a hex TransactionId in createRecentSignatureConfirmationPromiseFactory.
        void getRecentSignatureConfirmationPromise({
            abortSignal,
            commitment: 'confirmed',
            signature: transactionId,
        });
    }

    {
        // It rejects a plain string in createRecentSignatureConfirmationPromiseFactory.
        void getRecentSignatureConfirmationPromise({
            abortSignal,
            commitment: 'confirmed',
            // @ts-expect-error Transaction IDs and signatures are branded strings.
            signature: 'abc',
        });
    }

    {
        // It accepts a hex TransactionId in raceStrategies.
        void raceStrategies(
            transactionId,
            {
                commitment: 'confirmed',
                getRecentSignatureConfirmationPromise,
            },
            () => [],
        );
    }

    {
        // It accepts a hex TransactionId in waitForRecentTransactionConfirmationUntilTimeout.
        void waitForRecentTransactionConfirmationUntilTimeout({
            commitment: 'confirmed',
            getRecentSignatureConfirmationPromise,
            getTimeoutPromise,
            signature: transactionId,
        });
    }
}
