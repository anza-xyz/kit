import type { Address } from '@solana/addresses';
import type { Signature } from '@solana/keys';
import { createRpc, type Rpc } from '@solana/rpc-spec';
import type { Base64EncodedWireTransaction } from '@solana/transactions';

import {
    createSolanaRpcApi,
    GetAgGenesisCertApi,
    GetBlockApi,
    GetInflationRewardApi,
    GetSignaturesForAddressApi,
    GetSignatureStatusesApi,
    GetTransactionApi,
    GetTransactionsForAddressApi,
    SimulateTransactionApi,
} from '../index';

const MOCK_SIGNATURE =
    '4nHvMbxHURt2AXd7yQpKSKM5XCVKQiNbfsFmvPtHNJnJPSJHFT6cGUUNQGYK3wcxDCTvBMTLpQFf6HGqhLTUsxwj' as Signature;

const MOCK_TRANSACTION_CONFIG = {
    computeUnitLimit: 20_000,
    heapSize: 32_768,
    loadedAccountsDataSizeLimit: 65_536,
    priorityFee: 5_000,
};

const MOCK_TOKEN_BALANCE = {
    accountIndex: 1,
    mint: 'So11111111111111111111111111111111111111112',
    uiTokenAmount: {
        amount: '1000000000',
        decimals: 9,
        uiAmount: 1,
        uiAmountString: '1',
    },
};

// Every `TransactionError` variant that carries a number, as the server sends it.
const MOCK_TRANSACTION_ERRORS = [
    { InstructionError: [2, { Custom: 6001 }] },
    { DuplicateInstruction: 3 },
    { InsufficientFundsForRent: { account_index: 4 } },
    { ProgramExecutionTemporarilyRestricted: { account_index: 5 } },
];

function createMockRpc<TApi>(result: unknown): Rpc<TApi> {
    return createRpc({
        api: createSolanaRpcApi<never>(),
        transport: jest.fn().mockResolvedValue({ result }),
    });
}

describe('the default response transformer for the Solana RPC', () => {
    describe('getAgGenesisCert', () => {
        it('upcasts the slot to a `bigint` but leaves the byte arrays as numbers', async () => {
            expect.assertions(4);
            const rpc = createMockRpc<GetAgGenesisCertApi>({
                block: { blockId: [1, 2, 3], slot: 42 },
                signature: { bitmap: [7, 8, 9], signature: [4, 5, 6] },
            });
            const result = await rpc.getAgGenesisCert().send();
            expect(result?.block.slot).toBe(42n);
            expect(result?.block.blockId).toStrictEqual([1, 2, 3]);
            expect(result?.signature.signature).toStrictEqual([4, 5, 6]);
            expect(result?.signature.bitmap).toStrictEqual([7, 8, 9]);
        });
    });
    describe('getInflationReward', () => {
        it('leaves reward `commission` and `commissionBps` as numbers but upcasts `blockRewardAmount`', async () => {
            expect.assertions(5);
            const rpc = createMockRpc<GetInflationRewardApi>([
                {
                    amount: 1,
                    blockRewardAmount: 42,
                    commission: 6,
                    commissionBps: 550,
                    effectiveSlot: 1,
                    epoch: 1,
                    postBalance: 1,
                },
                {
                    amount: 1,
                    blockRewardAmount: null,
                    commission: 6,
                    effectiveSlot: 1,
                    epoch: 1,
                    postBalance: 1,
                },
            ]);
            const result = await rpc
                .getInflationReward([
                    '11111111111111111111111111111111' as Address,
                    '22222222222222222222222222222222222222222222' as Address,
                ])
                .send();
            expect(result[0]?.commission).toBe(6);
            expect(result[0]?.commissionBps).toBe(550);
            expect(result[0]?.blockRewardAmount).toBe(42n);
            expect(result[1]?.blockRewardAmount).toBeNull();
            expect(result[1]).not.toHaveProperty('commissionBps');
        });
    });
    describe('getTransaction', () => {
        it('leaves `loadedAccountsDataSize` as a number', async () => {
            expect.assertions(1);
            const rpc = createMockRpc<GetTransactionApi>({ meta: { loadedAccountsDataSize: 65_536 }, slot: 1 });
            const result = await rpc
                .getTransaction(MOCK_SIGNATURE, { encoding: 'json', maxSupportedTransactionVersion: 0 })
                .send();
            expect(result?.meta?.loadedAccountsDataSize).toBe(65_536);
        });
        it('leaves `transactionIndex` as a number', async () => {
            expect.assertions(1);
            const rpc = createMockRpc<GetTransactionApi>({ meta: null, slot: 1, transactionIndex: 7 });
            const result = await rpc.getTransaction(MOCK_SIGNATURE, { encoding: 'json' }).send();
            expect(result?.transactionIndex).toBe(7);
        });
        it('leaves `version` as a number', async () => {
            expect.assertions(1);
            const rpc = createMockRpc<GetTransactionApi>({ meta: null, slot: 1, version: 0 });
            const result = await rpc
                .getTransaction(MOCK_SIGNATURE, { encoding: 'json', maxSupportedTransactionVersion: 0 })
                .send();
            expect(result?.version).toBe(0);
        });
        it('leaves the string `version` of a legacy transaction alone', async () => {
            expect.assertions(1);
            const rpc = createMockRpc<GetTransactionApi>({ meta: null, slot: 1, version: 'legacy' });
            const result = await rpc
                .getTransaction(MOCK_SIGNATURE, { encoding: 'json', maxSupportedTransactionVersion: 0 })
                .send();
            expect(result?.version).toBe('legacy');
        });
        it('leaves the `u32` fields of `transactionConfig` as numbers but upcasts `priorityFee`', async () => {
            expect.assertions(4);
            const rpc = createMockRpc<GetTransactionApi>({
                meta: null,
                slot: 1,
                transaction: { message: { transactionConfig: MOCK_TRANSACTION_CONFIG } },
                version: 1,
            });
            const result = await rpc
                .getTransaction(MOCK_SIGNATURE, { encoding: 'json', maxSupportedTransactionVersion: 1 })
                .send();
            const transactionConfig = result?.transaction.message.transactionConfig;
            expect(transactionConfig?.computeUnitLimit).toBe(20_000);
            expect(transactionConfig?.heapSize).toBe(32_768);
            expect(transactionConfig?.loadedAccountsDataSizeLimit).toBe(65_536);
            expect(transactionConfig?.priorityFee).toBe(5_000n);
        });
        it('leaves token balance `decimals` and `uiAmount` as numbers', async () => {
            expect.assertions(2);
            const rpc = createMockRpc<GetTransactionApi>({
                meta: { postTokenBalances: [MOCK_TOKEN_BALANCE], preTokenBalances: [MOCK_TOKEN_BALANCE] },
                slot: 1,
            });
            const result = await rpc
                .getTransaction(MOCK_SIGNATURE, { encoding: 'json', maxSupportedTransactionVersion: 0 })
                .send();
            expect(result?.meta?.preTokenBalances?.[0].uiTokenAmount).toMatchObject({ decimals: 9, uiAmount: 1 });
            expect(result?.meta?.postTokenBalances?.[0].uiTokenAmount).toMatchObject({ decimals: 9, uiAmount: 1 });
        });
    });

    describe('getBlock', () => {
        it('leaves the `loadedAccountsDataSize` of each transaction as a number', async () => {
            expect.assertions(1);
            const rpc = createMockRpc<GetBlockApi>({
                blockhash: '4nHvMbxHURt2AXd7yQpKSKM5XCVKQiNbfsFmvPtHNJnJ',
                transactions: [{ meta: { loadedAccountsDataSize: 65_536 } }],
            });
            const result = await rpc.getBlock(1n, { encoding: 'json', maxSupportedTransactionVersion: 0 }).send();
            expect(result?.transactions[0].meta?.loadedAccountsDataSize).toBe(65_536);
        });
        it('leaves the `version` of each transaction as a number', async () => {
            expect.assertions(1);
            const rpc = createMockRpc<GetBlockApi>({
                blockhash: '4nHvMbxHURt2AXd7yQpKSKM5XCVKQiNbfsFmvPtHNJnJ',
                transactions: [{ meta: null, version: 0 }],
            });
            const result = await rpc.getBlock(1n, { encoding: 'json', maxSupportedTransactionVersion: 0 }).send();
            expect(result?.transactions[0].version).toBe(0);
        });
        it('leaves block reward `commission` and `commissionBps` as numbers', async () => {
            expect.assertions(1);
            const rpc = createMockRpc<GetBlockApi>({
                blockhash: '4nHvMbxHURt2AXd7yQpKSKM5XCVKQiNbfsFmvPtHNJnJ',
                rewards: [
                    {
                        commission: 6,
                        commissionBps: 550,
                        lamports: 5,
                        postBalance: 10,
                        pubkey: '11111111111111111111111111111111',
                        rewardType: 'Voting',
                    },
                ],
            });
            const result = await rpc.getBlock(1n, { encoding: 'json', maxSupportedTransactionVersion: 0 }).send();
            expect(result?.rewards?.[0]).toMatchObject({ commission: 6, commissionBps: 550 });
        });
        it('leaves the `u32` fields of `transactionConfig` as numbers but upcasts `priorityFee`', async () => {
            expect.assertions(4);
            const rpc = createMockRpc<GetBlockApi>({
                blockhash: '4nHvMbxHURt2AXd7yQpKSKM5XCVKQiNbfsFmvPtHNJnJ',
                transactions: [
                    {
                        meta: null,
                        transaction: { message: { transactionConfig: MOCK_TRANSACTION_CONFIG } },
                        version: 1,
                    },
                ],
            });
            const result = await rpc.getBlock(1n, { encoding: 'json', maxSupportedTransactionVersion: 1 }).send();
            const transactionConfig = result?.transactions[0].transaction.message.transactionConfig;
            expect(transactionConfig?.computeUnitLimit).toBe(20_000);
            expect(transactionConfig?.heapSize).toBe(32_768);
            expect(transactionConfig?.loadedAccountsDataSizeLimit).toBe(65_536);
            expect(transactionConfig?.priorityFee).toBe(5_000n);
        });
        it('leaves token balance `decimals` and `uiAmount` as numbers', async () => {
            expect.assertions(1);
            const rpc = createMockRpc<GetBlockApi>({
                blockhash: '4nHvMbxHURt2AXd7yQpKSKM5XCVKQiNbfsFmvPtHNJnJ',
                transactions: [{ meta: { preTokenBalances: [MOCK_TOKEN_BALANCE] } }],
            });
            const result = await rpc.getBlock(1n, { encoding: 'json', maxSupportedTransactionVersion: 0 }).send();
            expect(result?.transactions[0].meta?.preTokenBalances?.[0].uiTokenAmount).toMatchObject({
                decimals: 9,
                uiAmount: 1,
            });
        });
    });

    describe('getTransactionsForAddress', () => {
        it('leaves the `loadedAccountsDataSize` of each transaction as a number', async () => {
            expect.assertions(1);
            const rpc = createMockRpc<GetTransactionsForAddressApi>({
                data: [{ meta: { loadedAccountsDataSize: 65_536 } }],
            });
            const result = await rpc
                .getTransactionsForAddress('11111111111111111111111111111111' as Address, {
                    encoding: 'json',
                    maxSupportedTransactionVersion: 0,
                    transactionDetails: 'full',
                })
                .send();
            expect(result.data[0].meta?.loadedAccountsDataSize).toBe(65_536);
        });
        it('leaves the `version` of each transaction as a number', async () => {
            expect.assertions(1);
            const rpc = createMockRpc<GetTransactionsForAddressApi>({
                data: [{ meta: null, version: 0 }],
            });
            const result = await rpc
                .getTransactionsForAddress('11111111111111111111111111111111' as Address, {
                    encoding: 'json',
                    maxSupportedTransactionVersion: 0,
                    transactionDetails: 'full',
                })
                .send();
            expect(result.data[0].version).toBe(0);
        });
        it('leaves token balance `decimals` and `uiAmount` as numbers', async () => {
            expect.assertions(2);
            const rpc = createMockRpc<GetTransactionsForAddressApi>({
                data: [{ meta: { postTokenBalances: [MOCK_TOKEN_BALANCE], preTokenBalances: [MOCK_TOKEN_BALANCE] } }],
            });
            const result = await rpc
                .getTransactionsForAddress('11111111111111111111111111111111' as Address, {
                    encoding: 'json',
                    maxSupportedTransactionVersion: 0,
                    transactionDetails: 'full',
                })
                .send();
            expect(result.data[0].meta?.preTokenBalances?.[0].uiTokenAmount).toMatchObject({
                decimals: 9,
                uiAmount: 1,
            });
            expect(result.data[0].meta?.postTokenBalances?.[0].uiTokenAmount).toMatchObject({
                decimals: 9,
                uiAmount: 1,
            });
        });
    });

    describe('simulateTransaction', () => {
        it('leaves token balance `accountIndex`, `decimals` and `uiAmount` as numbers', async () => {
            expect.assertions(2);
            const rpc = createMockRpc<SimulateTransactionApi>({
                context: { slot: 1 },
                value: { postTokenBalances: [MOCK_TOKEN_BALANCE], preTokenBalances: [MOCK_TOKEN_BALANCE] },
            });
            const result = await rpc.simulateTransaction('' as never, { encoding: 'base64' as const }).send();
            expect(result.value.preTokenBalances?.[0]).toMatchObject({
                accountIndex: 1,
                uiTokenAmount: { decimals: 9, uiAmount: 1 },
            });
            expect(result.value.postTokenBalances?.[0]).toMatchObject({
                accountIndex: 1,
                uiTokenAmount: { decimals: 9, uiAmount: 1 },
            });
        });
    });

    describe.each(MOCK_TRANSACTION_ERRORS)('the transaction error %j', err => {
        const status = { Err: err };

        it('keeps its numbers as numbers in `getBlock`', async () => {
            expect.assertions(2);
            const rpc = createMockRpc<GetBlockApi>({ transactions: [{ meta: { err, status } }] });
            const result = await rpc.getBlock(1n, { encoding: 'json', maxSupportedTransactionVersion: 0 }).send();
            expect(result?.transactions[0].meta?.err).toStrictEqual(err);
            expect(result?.transactions[0].meta?.status).toStrictEqual(status);
        });
        it('keeps its numbers as numbers in `getSignaturesForAddress`', async () => {
            expect.assertions(1);
            const rpc = createMockRpc<GetSignaturesForAddressApi>([{ err }]);
            const result = await rpc.getSignaturesForAddress('11111111111111111111111111111111' as Address).send();
            expect(result[0].err).toStrictEqual(err);
        });
        it('keeps its numbers as numbers in `getSignatureStatuses`', async () => {
            expect.assertions(2);
            const rpc = createMockRpc<GetSignatureStatusesApi>({ value: [{ err, status }] });
            const result = await rpc.getSignatureStatuses([MOCK_SIGNATURE]).send();
            expect(result.value[0]?.err).toStrictEqual(err);
            expect(result.value[0]?.status).toStrictEqual(status);
        });
        it('keeps its numbers as numbers in `getTransaction`', async () => {
            expect.assertions(2);
            const rpc = createMockRpc<GetTransactionApi>({ meta: { err, status } });
            const result = await rpc
                .getTransaction(MOCK_SIGNATURE, { encoding: 'json', maxSupportedTransactionVersion: 0 })
                .send();
            expect(result?.meta?.err).toStrictEqual(err);
            expect(result?.meta?.status).toStrictEqual(status);
        });
        it('keeps its numbers as numbers in `getTransactionsForAddress` with full details', async () => {
            expect.assertions(2);
            const rpc = createMockRpc<GetTransactionsForAddressApi>({ data: [{ meta: { err, status } }] });
            const result = await rpc
                .getTransactionsForAddress('11111111111111111111111111111111' as Address, {
                    encoding: 'json',
                    maxSupportedTransactionVersion: 0,
                    transactionDetails: 'full',
                })
                .send();
            expect(result.data[0].meta?.err).toStrictEqual(err);
            expect(result.data[0].meta?.status).toStrictEqual(status);
        });
        it('keeps its numbers as numbers in `getTransactionsForAddress` with signature details', async () => {
            expect.assertions(1);
            const rpc = createMockRpc<GetTransactionsForAddressApi>({ data: [{ err }] });
            const result = await rpc.getTransactionsForAddress('11111111111111111111111111111111' as Address).send();
            expect(result.data[0].err).toStrictEqual(err);
        });
        it('keeps its numbers as numbers in `simulateTransaction`', async () => {
            expect.assertions(1);
            const rpc = createMockRpc<SimulateTransactionApi>({ value: { err } });
            const result = await rpc
                .simulateTransaction('' as Base64EncodedWireTransaction, { encoding: 'base64' })
                .send();
            expect(result.value.err).toStrictEqual(err);
        });
    });
});
