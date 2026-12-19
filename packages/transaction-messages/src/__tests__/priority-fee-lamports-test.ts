import '@solana/test-matchers/toBeFrozenObject';

import {
    getTransactionMessagePriorityFeeLamports,
    setTransactionMessagePriorityFeeLamports,
} from '../priority-fee-lamports';
import { TransactionMessage } from '../transaction-message';

const COMPUTE_UNIT_LIMIT_A = 200_000;
const HEAP_SIZE_A = 30_000;

const PRIORITY_FEE_LAMPORTS_A = 5_000n;
const PRIORITY_FEE_LAMPORTS_B = 10_000n;

describe('setTransactionMessagePriorityFeeLamports', () => {
    describe.each([1, 2] as const)('given a v%s transaction', version => {
        const baseTx: TransactionMessage & { version: 1 | 2 } = { instructions: [], version };

        it('sets the priority fee lamports on the transaction', () => {
            const txWithFee = setTransactionMessagePriorityFeeLamports(PRIORITY_FEE_LAMPORTS_A, baseTx);
            expect(txWithFee).toHaveProperty('config', { priorityFeeLamports: PRIORITY_FEE_LAMPORTS_A });
        });

        it('freezes the transaction object', () => {
            const txWithFee = setTransactionMessagePriorityFeeLamports(PRIORITY_FEE_LAMPORTS_A, baseTx);
            expect(txWithFee).toBeFrozenObject();
        });

        it('freezes the config object', () => {
            const txWithFee = setTransactionMessagePriorityFeeLamports(PRIORITY_FEE_LAMPORTS_A, baseTx);
            expect(txWithFee.config).toBeFrozenObject();
        });

        describe('given a transaction with an existing config', () => {
            const txWithConfig = {
                ...baseTx,
                config: {
                    computeUnitLimit: COMPUTE_UNIT_LIMIT_A,
                    heapSize: HEAP_SIZE_A,
                },
            };

            it('sets the priority fee lamports while preserving other config properties', () => {
                const txWithFee = setTransactionMessagePriorityFeeLamports(PRIORITY_FEE_LAMPORTS_A, txWithConfig);
                expect(txWithFee.config).toMatchObject({
                    computeUnitLimit: COMPUTE_UNIT_LIMIT_A,
                    heapSize: HEAP_SIZE_A,
                    priorityFeeLamports: PRIORITY_FEE_LAMPORTS_A,
                });
            });

            it('returns the same reference when setting the same priority fee lamports', () => {
                const txWithFeeA = setTransactionMessagePriorityFeeLamports(PRIORITY_FEE_LAMPORTS_A, baseTx);
                const txWithSameFee = setTransactionMessagePriorityFeeLamports(PRIORITY_FEE_LAMPORTS_A, txWithFeeA);
                expect(txWithFeeA).toBe(txWithSameFee);
            });

            it('returns a new reference when setting different priority fee lamports', () => {
                const txWithFeeA = setTransactionMessagePriorityFeeLamports(PRIORITY_FEE_LAMPORTS_A, baseTx);
                const txWithFeeB = setTransactionMessagePriorityFeeLamports(PRIORITY_FEE_LAMPORTS_B, txWithFeeA);
                expect(txWithFeeA).not.toBe(txWithFeeB);
                expect(txWithFeeB.config).toHaveProperty('priorityFeeLamports', PRIORITY_FEE_LAMPORTS_B);
            });
        });

        describe('empty config normalization', () => {
            it('removes config when setting to undefined as only property', () => {
                const txWithFee = setTransactionMessagePriorityFeeLamports(PRIORITY_FEE_LAMPORTS_A, baseTx);
                const txWithoutConfig = setTransactionMessagePriorityFeeLamports(undefined, txWithFee);
                expect(txWithoutConfig).not.toHaveProperty('config');
            });

            it('preserves config when setting to undefined with other properties present', () => {
                const txWithConfig = {
                    ...baseTx,
                    config: {
                        computeUnitLimit: COMPUTE_UNIT_LIMIT_A,
                        priorityFeeLamports: PRIORITY_FEE_LAMPORTS_A,
                    },
                };
                const txWithoutFee = setTransactionMessagePriorityFeeLamports(undefined, txWithConfig);
                expect(txWithoutFee).toHaveProperty('config', {
                    computeUnitLimit: COMPUTE_UNIT_LIMIT_A,
                    priorityFeeLamports: undefined,
                });
            });
        });
    });
});

describe('getTransactionMessagePriorityFeeLamports', () => {
    describe.each([1, 2] as const)('given a v%s transaction', version => {
        it('returns undefined without config', () => {
            const tx: TransactionMessage & { version: 1 | 2 } = { instructions: [], version };
            expect(getTransactionMessagePriorityFeeLamports(tx)).toBeUndefined();
        });

        it('returns the value from config', () => {
            const tx: TransactionMessage & { version: 1 | 2 } = {
                config: { priorityFeeLamports: PRIORITY_FEE_LAMPORTS_A },
                instructions: [],
                version,
            };
            expect(getTransactionMessagePriorityFeeLamports(tx)).toBe(PRIORITY_FEE_LAMPORTS_A);
        });
    });
});

describe('runtime validation for priorityFeeLamports', () => {
    it.each(['legacy', 0] as const)('throws on unsupported %s message version in setter and getter', version => {
        const message = { instructions: [], version } as unknown as TransactionMessage & { version: 1 | 2 };
        expect(() => setTransactionMessagePriorityFeeLamports(1_000n, message)).toThrow();
        expect(() => getTransactionMessagePriorityFeeLamports(message)).toThrow();
    });

    it.each([-1n, 0x1_0000_0000_0000_0000n])('rejects out-of-range priorityFeeLamports %s', badFee => {
        const message: TransactionMessage & { version: 2 } = { instructions: [], version: 2 };
        expect(() => setTransactionMessagePriorityFeeLamports(badFee, message)).toThrow();
    });

    it.each([0n, 0xffff_ffff_ffff_ffffn])('accepts u64 boundary priorityFeeLamports %s', validFee => {
        const message: TransactionMessage & { version: 2 } = { instructions: [], version: 2 };
        expect(setTransactionMessagePriorityFeeLamports(validFee, message).config?.priorityFeeLamports).toBe(validFee);
    });
});
