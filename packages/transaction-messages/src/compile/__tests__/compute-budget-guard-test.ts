import { Address } from '@solana/addresses';
import { SOLANA_ERROR__TRANSACTION__COMPUTE_BUDGET_INSTRUCTION_NOT_ALLOWED, SolanaError } from '@solana/errors';

import {
    compileTransactionMessage,
    TransactionMessage,
    TransactionMessageWithBlockhashLifetime,
    TransactionMessageWithFeePayer,
} from '../..';
import { COMPUTE_BUDGET_PROGRAM_ADDRESS, getSetComputeUnitLimitInstruction } from '../../compute-budget-instruction';

const FEE_PAYER = '11111111111111111111111111111112' as Address;
const OTHER_PROGRAM = '11111111111111111111111111111111' as Address;
const LIFETIME_CONSTRAINT = {
    blockhash: '11111111111111111111111111111111',
    lastValidBlockHeight: 100n,
} as TransactionMessageWithBlockhashLifetime['lifetimeConstraint'];

describe('compileTransactionMessage ComputeBudgetProgram guard', () => {
    it('allows ComputeBudgetProgram instructions on legacy messages', () => {
        const tx: TransactionMessage & TransactionMessageWithBlockhashLifetime & TransactionMessageWithFeePayer = {
            feePayer: { address: FEE_PAYER },
            instructions: [getSetComputeUnitLimitInstruction(200_000)],
            lifetimeConstraint: LIFETIME_CONSTRAINT,
            version: 'legacy',
        };
        expect(() => compileTransactionMessage(tx)).not.toThrow();
    });

    it('allows ComputeBudgetProgram instructions on v0 messages', () => {
        const tx: TransactionMessage & TransactionMessageWithBlockhashLifetime & TransactionMessageWithFeePayer = {
            feePayer: { address: FEE_PAYER },
            instructions: [getSetComputeUnitLimitInstruction(200_000)],
            lifetimeConstraint: LIFETIME_CONSTRAINT,
            version: 0,
        };
        expect(() => compileTransactionMessage(tx)).not.toThrow();
    });

    it.each([1, 2] as const)('rejects ComputeBudgetProgram instructions on v%i messages', version => {
        const tx: TransactionMessage & TransactionMessageWithBlockhashLifetime & TransactionMessageWithFeePayer = {
            feePayer: { address: FEE_PAYER },
            instructions: [
                { programAddress: OTHER_PROGRAM },
                { data: new Uint8Array([2, 0x40, 0x0d, 0x03, 0x00]), programAddress: COMPUTE_BUDGET_PROGRAM_ADDRESS },
            ],
            lifetimeConstraint: LIFETIME_CONSTRAINT,
            version,
        };
        expect(() => compileTransactionMessage(tx)).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__COMPUTE_BUDGET_INSTRUCTION_NOT_ALLOWED, {
                instructionIndex: 1,
                version,
            }),
        );
    });

    it.each([1, 2] as const)('allows non-ComputeBudgetProgram instructions on v%i messages', version => {
        const tx: TransactionMessage & TransactionMessageWithBlockhashLifetime & TransactionMessageWithFeePayer = {
            feePayer: { address: FEE_PAYER },
            instructions: [{ programAddress: OTHER_PROGRAM }],
            lifetimeConstraint: LIFETIME_CONSTRAINT,
            version,
        };
        expect(() => compileTransactionMessage(tx)).not.toThrow();
    });
});
