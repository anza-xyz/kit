import { AccountMeta, Instruction } from '@solana/instructions';

import { V1TransactionConfig } from './v1-transaction-config';

type BaseTransactionMessage<
    TVersion extends TransactionVersion = TransactionVersion,
    TInstruction extends Instruction = Instruction,
> = Readonly<{
    instructions: readonly TInstruction[];
    version: TVersion;
}>;

export const MAX_SUPPORTED_TRANSACTION_VERSION = 2;

type InstructionWithoutLookupTables<TProgramAddress extends string = string> = Instruction<
    TProgramAddress,
    readonly AccountMeta[]
>;
type LegacyTransactionMessage = BaseTransactionMessage<'legacy', InstructionWithoutLookupTables>;
type V0TransactionMessage = BaseTransactionMessage<0, Instruction>;
type V1TransactionMessage = BaseTransactionMessage<1, InstructionWithoutLookupTables> &
    Readonly<{
        /** A set of optional configuration values for the transaction */
        config?: V1TransactionConfig;
    }>;
/**
 * A v2 transaction message (SIMD-0759). Its message format is identical to that of a v1 message;
 * v2 transactions differ from v1 only in how their signatures are encoded on the wire.
 */
type V2TransactionMessage = BaseTransactionMessage<2, InstructionWithoutLookupTables> &
    Readonly<{
        /** A set of optional configuration values for the transaction */
        config?: V1TransactionConfig;
    }>;
export type TransactionMessage =
    | LegacyTransactionMessage
    | V0TransactionMessage
    | V1TransactionMessage
    | V2TransactionMessage;
export type TransactionVersion = 'legacy' | 0 | 1 | 2;
