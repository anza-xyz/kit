import '@solana/test-matchers/toBeFrozenObject';

import { Address, getAddressDecoder } from '@solana/addresses';
import {
    SOLANA_ERROR__INSTRUCTION_PLANS__INVALID_MAX_INSTRUCTIONS_PER_TRANSACTION,
    SOLANA_ERROR__INSTRUCTION_PLANS__MAX_INSTRUCTIONS_PER_TRANSACTION_EXCEEDED,
    SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_CANNOT_ACCOMMODATE_PLAN,
    SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_REJECTED_BY_PACKER,
    SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNT_ADDRESSES,
    SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNTS_IN_INSTRUCTION,
    SOLANA_ERROR__TRANSACTION__TOO_MANY_INSTRUCTIONS,
    SOLANA_ERROR__TRANSACTION__TOO_MANY_SIGNER_ADDRESSES,
    SolanaError,
} from '@solana/errors';
import { AccountRole, Instruction } from '@solana/instructions';
import {
    appendTransactionMessageInstructions,
    TransactionMessage,
    TransactionMessageWithFeePayer,
} from '@solana/transaction-messages';
import { getTransactionMessageSize } from '@solana/transactions';

import {
    createTransactionPlanner,
    flattenTransactionPlan,
    getLinearMessagePackerInstructionPlan,
    getMessagePackerInstructionPlanFromInstructions,
    InstructionPlan,
    nonDivisibleSequentialInstructionPlan,
    nonDivisibleSequentialTransactionPlan,
    parallelInstructionPlan,
    ParallelTransactionPlan,
    parallelTransactionPlan,
    sequentialInstructionPlan,
    SequentialTransactionPlan,
    sequentialTransactionPlan,
    singleInstructionPlan,
    SingleTransactionPlan,
    singleTransactionPlan,
    TransactionPlan,
    TransactionPlanner,
    TransactionPlannerConfig,
} from '../index';
import {
    createMessage,
    createMessagePackerInstructionPlan,
    createRejectingMessagePackerInstructionPlan,
    createSingleInstructionAtATimeMessagePackerInstructionPlan,
    FOREVER_PROMISE,
    instructionFactory,
    rejectNonEmptyMessages,
    transactionPercentFactory,
} from './__setup__';

const legacyTransactionSizeLimit = 1232;

function createMockTransactionMessage(): TransactionMessage & TransactionMessageWithFeePayer {
    return createMessage('mock-message');
}

function getHelpers(createTransactionMessage: () => TransactionMessage & TransactionMessageWithFeePayer) {
    return {
        instruction: instructionFactory(),
        singleTransactionPlan: (instructions: Instruction[]) =>
            singleTransactionPlan(appendTransactionMessageInstructions(instructions, createTransactionMessage())),
        txPercent: transactionPercentFactory(createTransactionMessage),
    };
}

function appendInstructionWhen(
    instruction: Instruction,
    predicate: (instructions: readonly Instruction[]) => boolean,
): NonNullable<TransactionPlannerConfig['onTransactionMessageUpdated']> {
    return message =>
        predicate(message.instructions) ? appendTransactionMessageInstructions([instruction], message) : message;
}

describe('createTransactionPlanner', () => {
    describe('single scenarios', () => {
        /**
         *  [A: 42] ───────────────────▶ [Tx: A]
         */
        it('plans a single instruction', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', 42);

            await expect(planner(singleInstructionPlan(instructionA))).resolves.toEqual(
                singleTransactionPlan([instructionA]),
            );
        });

        /**
         *  [A: 200%] ───────────────────▶ Error
         */
        it('fail if a single instruction is too large', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(200));
            const instructionPlan = singleInstructionPlan(instructionA);

            const newMessage = createTransactionMessage();
            const newMessageSize = getTransactionMessageSize(newMessage);
            const impossibleMessageSize = getTransactionMessageSize(
                appendTransactionMessageInstructions([instructionA], newMessage),
            );

            await expect(planner(instructionPlan)).rejects.toThrow(
                new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_CANNOT_ACCOMMODATE_PLAN, {
                    numBytesRequired: impossibleMessageSize - newMessageSize,
                    numFreeBytes: legacyTransactionSizeLimit - newMessageSize,
                }),
            );
        });
    });

    describe('transaction constraint scenarios', () => {
        const addressDecoder = getAddressDecoder();
        function makeAddress(i: number): Address {
            return addressDecoder.decode(new Uint8Array(32).fill(i));
        }
        function makeAddresses(n: number, offset = 0): Address[] {
            return Array.from({ length: n }, (_, i) => makeAddress(offset + i));
        }

        /**
         *  [Seq]           ──────────────────────────────────────▶   [Seq]
         *   │  (65 instructions, same program address)                  │
         *   ├── [I0]                                                    ├── [Tx: I0…I63]
         *   ├── …                                                       └── [Tx: I64]
         *   └── [I64]
         */
        it('splits into a new transaction when there are too many instructions', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { singleTransactionPlan } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage, maxInstructionsPerTransaction: 64 });

            // All 65 instructions share the same program address so they don't add
            // to the unique-account count. The 65th triggers TOO_MANY_INSTRUCTIONS.
            const instruction: Instruction = { programAddress: makeAddress(1) };
            const instructions = Array.from({ length: 65 }, () => instruction);

            await expect(
                planner(sequentialInstructionPlan(instructions.map(i => singleInstructionPlan(i)))),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan(instructions.slice(0, 64)),
                    singleTransactionPlan([instruction]),
                ]),
            );
        });

        it('throws if the configured maximum exceeds the hard 64-instruction transaction limit', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const planner = createTransactionPlanner({ createTransactionMessage, maxInstructionsPerTransaction: 65 });
            const instruction: Instruction = { programAddress: makeAddress(1) };
            const instructions = Array.from({ length: 66 }, () => instruction);

            await expect(
                planner(sequentialInstructionPlan(instructions.map(i => singleInstructionPlan(i)))),
            ).rejects.toThrow(
                new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__INVALID_MAX_INSTRUCTIONS_PER_TRANSACTION, {
                    maxInstructions: 65,
                    transactionInstructionLimit: 64,
                }),
            );
        });

        it('throws if a per-call maximum override exceeds the hard 64-instruction transaction limit', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instruction: Instruction = { programAddress: makeAddress(1) };

            await expect(
                planner(singleInstructionPlan(instruction), { maxInstructionsPerTransaction: 100 }),
            ).rejects.toThrow(
                new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__INVALID_MAX_INSTRUCTIONS_PER_TRANSACTION, {
                    maxInstructions: 100,
                    transactionInstructionLimit: 64,
                }),
            );
        });

        it.each([0, -1, 1.5])(
            'throws if the configured maximum is not a positive integer (%p)',
            async maxInstructionsPerTransaction => {
                expect.assertions(1);
                const createTransactionMessage = createMockTransactionMessage;
                const planner = createTransactionPlanner({
                    createTransactionMessage,
                    maxInstructionsPerTransaction,
                });
                const instruction: Instruction = { programAddress: makeAddress(1) };

                await expect(planner(singleInstructionPlan(instruction))).rejects.toThrow(
                    new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__INVALID_MAX_INSTRUCTIONS_PER_TRANSACTION, {
                        maxInstructions: maxInstructionsPerTransaction,
                        transactionInstructionLimit: 64,
                    }),
                );
            },
        );

        /**
         *  [MessagePacker]   ────────────────────────────────────▶   [Seq]
         *   (70 instructions, same program address, max 64)             │
         *                                                               ├── [Tx: I0…I63]
         *                                                               └── [Tx: I64…I69]
         */
        it('caps a message packer at the configured maximum of 64 instructions', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { singleTransactionPlan } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({
                createTransactionMessage,
                maxInstructionsPerTransaction: 64,
            });
            const instruction: Instruction = { programAddress: makeAddress(1) };
            const instructions = Array.from({ length: 70 }, () => instruction);

            await expect(planner(getMessagePackerInstructionPlanFromInstructions(instructions))).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan(instructions.slice(0, 64)),
                    singleTransactionPlan(instructions.slice(64)),
                ]),
            );
        });

        it('throws if the configured maximum exceeds the transaction instruction limit when packing a message', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const planner = createTransactionPlanner({
                createTransactionMessage,
                maxInstructionsPerTransaction: 100,
            });
            const instruction: Instruction = { programAddress: makeAddress(1) };
            const instructions = Array.from({ length: 70 }, () => instruction);

            await expect(planner(getMessagePackerInstructionPlanFromInstructions(instructions))).rejects.toThrow(
                new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__INVALID_MAX_INSTRUCTIONS_PER_TRANSACTION, {
                    maxInstructions: 100,
                    transactionInstructionLimit: 64,
                }),
            );
        });

        /**
         *  [Seq]           ──────────────────────────────────────▶   [Seq]
         *   │  (17 instructions, same program address)                  │
         *   ├── [I0]                                                    ├── [Tx: I0…I15]
         *   ├── …                                                       └── [Tx: I16]
         *   └── [I16]
         */
        it('splits into a new transaction after 16 instructions by default', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { singleTransactionPlan } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instruction: Instruction = { programAddress: makeAddress(1) };
            const instructions = Array.from({ length: 17 }, () => instruction);

            await expect(
                planner(sequentialInstructionPlan(instructions.map(i => singleInstructionPlan(i)))),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan(instructions.slice(0, 16)),
                    singleTransactionPlan([instruction]),
                ]),
            );
        });

        /**
         *  [Seq]           ──────────────────────────────────────▶   [Seq]
         *   │  (3 instructions, max 2)                              │
         *   ├── [A]                                                 ├── [Tx: A + B]
         *   ├── [B]                                                 └── [Tx: C]
         *   └── [C]
         */
        it('supports a max instruction override on the planner config', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage, maxInstructionsPerTransaction: 2 });
            const instructionA = instruction('A', 42);
            const instructionB = instruction('B', 42);
            const instructionC = instruction('C', 42);

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                        singleInstructionPlan(instructionC),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA, instructionB]),
                    singleTransactionPlan([instructionC]),
                ]),
            );
        });

        it('supports a max instruction override on an individual planner call', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage, maxInstructionsPerTransaction: 2 });
            const instructionA = instruction('A', 42);
            const instructionB = instruction('B', 42);
            const instructionC = instruction('C', 42);

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                        singleInstructionPlan(instructionC),
                    ]),
                    { maxInstructionsPerTransaction: 3 },
                ),
            ).resolves.toEqual(singleTransactionPlan([instructionA, instructionB, instructionC]));
        });

        it('counts instructions added by createTransactionMessage against the max instruction limit', async () => {
            expect.assertions(1);
            const instruction = instructionFactory();
            const structuralInstruction = instruction('structural', 42);
            const createTransactionMessage = () =>
                appendTransactionMessageInstructions([structuralInstruction], createMockTransactionMessage());
            const { singleTransactionPlan } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage, maxInstructionsPerTransaction: 2 });
            const instructionA = instruction('A', 42);
            const instructionB = instruction('B', 42);

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA]),
                    singleTransactionPlan([instructionB]),
                ]),
            );
        });

        it('counts instructions added by onTransactionMessageUpdated against the max instruction limit', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan } = getHelpers(createTransactionMessage);
            const structuralInstruction = instruction('structural', 42);
            const planner = createTransactionPlanner({
                createTransactionMessage,
                maxInstructionsPerTransaction: 2,
                onTransactionMessageUpdated: message =>
                    appendTransactionMessageInstructions([structuralInstruction], message),
            });
            const instructionA = instruction('A', 42);
            const instructionB = instruction('B', 42);

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA, structuralInstruction]),
                    singleTransactionPlan([instructionB, structuralInstruction]),
                ]),
            );
        });

        it('does not lose packed instructions when onTransactionMessageUpdated makes a candidate exceed the limit', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan } = getHelpers(createTransactionMessage);
            const guard = instruction('guard', 42);
            const instructionA = instruction('A', 42);
            const instructionB = instruction('B', 42);
            const instructionC = instruction('C', 42);
            const instructionD = instruction('D', 42);
            const planner = createTransactionPlanner({
                createTransactionMessage,
                maxInstructionsPerTransaction: 2,
                onTransactionMessageUpdated: appendInstructionWhen(guard, instructions =>
                    [instructionA, instructionB].every(ix => instructions.includes(ix)),
                ),
            });

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        getMessagePackerInstructionPlanFromInstructions([instructionB, instructionC, instructionD]),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA]),
                    singleTransactionPlan([instructionB, instructionC]),
                    singleTransactionPlan([instructionD]),
                ]),
            );
        });

        it('leaves room for the instructions added by onTransactionMessageUpdated when packing', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan } = getHelpers(createTransactionMessage);
            const guard = instruction('guard', 42);
            const instructionA = instruction('A', 42);
            const packed = ['B', 'C', 'D', 'E'].map(seed => instruction(seed, 42));
            const planner = createTransactionPlanner({
                createTransactionMessage,
                maxInstructionsPerTransaction: 3,
                onTransactionMessageUpdated: appendInstructionWhen(guard, instructions =>
                    instructions.some(ix => packed.includes(ix)),
                ),
            });

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        getMessagePackerInstructionPlanFromInstructions(packed),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA, packed[0], guard]),
                    singleTransactionPlan([packed[1], packed[2], guard]),
                    singleTransactionPlan([packed[3], guard]),
                ]),
            );
        });

        it('leaves room for the bytes added by onTransactionMessageUpdated when packing', async () => {
            expect.assertions(2);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction } = getHelpers(createTransactionMessage);
            const guard = instruction('guard', 100);
            const writtenRanges = new Map<Instruction, [start: number, end: number]>();
            const planner = createTransactionPlanner({
                createTransactionMessage,
                onTransactionMessageUpdated: message => appendTransactionMessageInstructions([guard], message),
            });

            const plan = await planner(
                getLinearMessagePackerInstructionPlan({
                    getInstruction: (offset, length) => {
                        const write = { ...instruction('write', 35), data: new Uint8Array(length) };
                        writtenRanges.set(write, [offset, offset + length]);
                        return write;
                    },
                    totalLength: 2500,
                }),
            );

            const messages = flattenTransactionPlan(plan).map(({ message }) => message);
            const ranges = messages.map(({ instructions }) => writtenRanges.get(instructions[0])!);
            expect(ranges.map(([start]) => start)).toEqual([0, ...ranges.slice(0, -1).map(([, end]) => end)]);
            expect(ranges[ranges.length - 1][1]).toBe(2500);
        });

        it('throws when a message packer does not leave room for the instructions added by onTransactionMessageUpdated', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction } = getHelpers(createTransactionMessage);
            const guard = instruction('guard', 42);
            const planner = createTransactionPlanner({
                createTransactionMessage,
                maxInstructionsPerTransaction: 2,
                onTransactionMessageUpdated: message => appendTransactionMessageInstructions([guard, guard], message),
            });

            await expect(
                planner(createSingleInstructionAtATimeMessagePackerInstructionPlan([instruction('A', 42)])),
            ).rejects.toThrow(
                new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__MAX_INSTRUCTIONS_PER_TRANSACTION_EXCEEDED, {
                    maxInstructions: 2,
                    numInstructions: 3,
                }),
            );
        });

        it('reuses the room left for onTransactionMessageUpdated in the next messages', async () => {
            expect.assertions(2);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction } = getHelpers(createTransactionMessage);
            const guard = instruction('guard', 42);
            const planner = createTransactionPlanner({
                createTransactionMessage,
                maxInstructionsPerTransaction: 3,
                onTransactionMessageUpdated: message => appendTransactionMessageInstructions([guard], message),
            });
            const instructionPlan = getMessagePackerInstructionPlanFromInstructions(
                Array.from({ length: 10 }, (_, i) => instruction(`${i}`, 42)),
            );
            const getMessagePacker = jest.fn(instructionPlan.getMessagePacker);

            const plan = await planner({ ...instructionPlan, getMessagePacker });

            expect(flattenTransactionPlan(plan)).toHaveLength(5);
            expect(getMessagePacker).toHaveBeenCalledTimes(2);
        });

        it('stops leaving room for onTransactionMessageUpdated when the next instruction needs it', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const guard = instruction('guard', txPercent(50));
            const instructionA = instruction('A', txPercent(30));
            const instructionB = instruction('B', txPercent(30));
            const instructionC = instruction('C', txPercent(100));
            const planner = createTransactionPlanner({
                createTransactionMessage,
                onTransactionMessageUpdated: appendInstructionWhen(guard, instructions =>
                    instructions.includes(instructionA),
                ),
            });

            await expect(
                planner(getMessagePackerInstructionPlanFromInstructions([instructionA, instructionB, instructionC])),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA, guard]),
                    singleTransactionPlan([instructionB]),
                    singleTransactionPlan([instructionC]),
                ]),
            );
        });

        it('does not lose packed instructions when a parallel plan offers several candidates', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const guard = instruction('guard', 42);
            const instructionA = instruction('A', txPercent(60));
            const instructionB = instruction('B', txPercent(60));
            const packed = ['C', 'D', 'E'].map(seed => instruction(seed, 42));
            const planner = createTransactionPlanner({
                createTransactionMessage,
                maxInstructionsPerTransaction: 2,
                onTransactionMessageUpdated: appendInstructionWhen(guard, instructions =>
                    instructions.some(ix => packed.includes(ix)),
                ),
            });

            await expect(
                planner(
                    parallelInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                        getMessagePackerInstructionPlanFromInstructions(packed),
                    ]),
                ),
            ).resolves.toEqual(
                parallelTransactionPlan([
                    singleTransactionPlan([instructionA]),
                    singleTransactionPlan([instructionB]),
                    ...packed.map(ix => singleTransactionPlan([ix, guard])),
                ]),
            );
        });

        it('uses the max instruction limit when packing message packer plans', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage, maxInstructionsPerTransaction: 2 });
            const instructionA = instruction('A', 42);
            const instructionB = instruction('B', 42);
            const instructionC = instruction('C', 42);
            const instructionPlan = getMessagePackerInstructionPlanFromInstructions([
                instructionA,
                instructionB,
                instructionC,
            ]);

            await expect(planner(instructionPlan)).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA, instructionB]),
                    singleTransactionPlan([instructionC]),
                ]),
            );
        });

        /**
         *  [Par]           ──────────────────────────────────────▶   [Par]
         *   │  (3 instructions, max 2, all fit size-wise)            │
         *   ├── [A]                                                  ├── [Tx: A + B]
         *   ├── [B]                                                  └── [Tx: C]
         *   └── [C]
         */
        it('opens a new transaction for a parallel sibling that overflows the max instruction limit', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage, maxInstructionsPerTransaction: 2 });
            const instructionA = instruction('A', 42);
            const instructionB = instruction('B', 42);
            const instructionC = instruction('C', 42);

            // C overflows the per-transaction instruction count (not the size limit), so it must
            // open a new transaction rather than be silently dropped during candidate selection.
            await expect(
                planner(
                    parallelInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                        singleInstructionPlan(instructionC),
                    ]),
                ),
            ).resolves.toEqual(
                parallelTransactionPlan([
                    singleTransactionPlan([instructionA, instructionB]),
                    singleTransactionPlan([instructionC]),
                ]),
            );
        });

        it('rejects with MAX_INSTRUCTIONS_PER_TRANSACTION_EXCEEDED when a fresh message already exceeds the limit', async () => {
            expect.assertions(1);
            const instruction = instructionFactory();
            const structuralA = instruction('structuralA', 42);
            const structuralB = instruction('structuralB', 42);
            // The fresh message already contains two structural instructions, so a single planned
            // instruction cannot be added without exceeding the configured maximum of one.
            const createTransactionMessage = () =>
                appendTransactionMessageInstructions([structuralA, structuralB], createMockTransactionMessage());
            const planner = createTransactionPlanner({ createTransactionMessage, maxInstructionsPerTransaction: 1 });
            const instructionA = instruction('A', 42);

            await expect(planner(singleInstructionPlan(instructionA))).rejects.toThrow(
                new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__MAX_INSTRUCTIONS_PER_TRANSACTION_EXCEEDED, {
                    maxInstructions: 1,
                    numInstructions: 3,
                }),
            );
        });

        /**
         *  [Seq]    ──────────────────────────────────────────────────▶   [Seq]
         *   │  (A fills to 33 unique accounts; B adds 33 more               │
         *   │   pushing the combined total to 66 > 64)                      ├── [Tx: A]
         *   ├── [A]                                                         └── [Tx: B]
         *   └── [B]
         */
        it('splits into a new transaction when there are too many account addresses', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { singleTransactionPlan } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            // Base message: feePayer (1)
            // A: A's program (1) + 31 READONLY accounts = 32 new unique accounts.
            // B: B's program (1) + 32 new READONLY accounts = 33 new unique accounts.
            // Combined: 66 unique accounts → TOO_MANY_ACCOUNT_ADDRESSES.
            // A alone: fee payer (1) + A's program (1) + 31 accounts = 33 unique accounts (within limit).
            // B alone: fee payer (1) + B's program (1) + 32 accounts = 34 accounts (within limit).
            const instructionA: Instruction = {
                accounts: makeAddresses(31).map(address => ({ address, role: AccountRole.READONLY })),
                programAddress: makeAddress(32),
            };
            const instructionB: Instruction = {
                accounts: makeAddresses(32, 32).map(address => ({ address, role: AccountRole.READONLY })),
                programAddress: makeAddress(100),
            };

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA]),
                    singleTransactionPlan([instructionB]),
                ]),
            );
        });

        /**
         *  [Seq]    ──────────────────────────────────────────────────▶   [Seq]
         *   │  (A fills to 11 signers; B adds 2 more                        │
         *   │   pushing the combined total to 13 > 12)                      ├── [Tx: A]
         *   ├── [A]                                                         └── [Tx: B]
         *   └── [B]
         */
        it('splits into a new transaction when there are too many signer addresses', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { singleTransactionPlan } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            // Base message: feePayer (1 signer)
            // A: 10 new READONLY_SIGNER
            // B: 2 new READONLY_SIGNER
            // Combined: 13 signers → TOO_MANY_SIGNER_ADDRESSES.
            // A alone: fee payer (1) + A's 10 signers = 11 signers (within limit).
            // B alone: fee payer (1) + B's 2 signers = 3 signers (within limit).
            const instructionA: Instruction = {
                accounts: makeAddresses(10).map(address => ({ address, role: AccountRole.READONLY_SIGNER })),
                programAddress: makeAddress(20),
            };
            const instructionB: Instruction = {
                accounts: makeAddresses(2, 10).map(address => ({ address, role: AccountRole.READONLY_SIGNER })),
                programAddress: makeAddress(30),
            };

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA]),
                    singleTransactionPlan([instructionB]),
                ]),
            );
        });

        const CONSTRAINT_ERRORS: [string, SolanaError][] = [
            [
                'TOO_MANY_ACCOUNT_ADDRESSES',
                new SolanaError(SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNT_ADDRESSES, {
                    actualCount: 65,
                    maxAllowed: 64,
                }),
            ],
            [
                'TOO_MANY_SIGNER_ADDRESSES',
                new SolanaError(SOLANA_ERROR__TRANSACTION__TOO_MANY_SIGNER_ADDRESSES, {
                    actualCount: 13,
                    maxAllowed: 12,
                }),
            ],
            [
                'TOO_MANY_INSTRUCTIONS',
                new SolanaError(SOLANA_ERROR__TRANSACTION__TOO_MANY_INSTRUCTIONS, {
                    actualCount: 65,
                    maxAllowed: 64,
                }),
            ],
            [
                'TOO_MANY_ACCOUNTS_IN_INSTRUCTION',
                new SolanaError(SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNTS_IN_INSTRUCTION, {
                    actualCount: 256,
                    instructionIndex: 0,
                    maxAllowed: 255,
                }),
            ],
        ];

        /**
         *  [A] ──────────▶  Error
         *  (createTransactionMessage always throws the constraint error)
         */
        it.each(CONSTRAINT_ERRORS)(
            'propagates %s when createTransactionMessage cannot create a fresh message',
            async (_name, constraintError) => {
                expect.assertions(1);
                const instruction: Instruction = { programAddress: makeAddress(1) };
                const planner = createTransactionPlanner({
                    createTransactionMessage: () => {
                        throw constraintError;
                    },
                });
                await expect(planner(singleInstructionPlan(instruction))).rejects.toThrow(constraintError);
            },
        );
    });

    describe('sequential scenarios', () => {
        /**
         *  [Seq] ───────────────────▶ [Tx: A + B]
         *   │
         *   ├── [A: 50%]
         *   └── [B: 50%]
         */
        it('plans a sequential plan with instructions that all fit in a single transaction', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(50));
            const instructionB = instruction('B', txPercent(50));

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                    ]),
                ),
            ).resolves.toEqual(singleTransactionPlan([instructionA, instructionB]));
        });

        /**
         *  [Seq] ───────────────────▶ [Seq]
         *   │                          │
         *   ├── [A: 50%]               ├── [Tx: A + B]
         *   ├── [B: 50%]               └── [Tx: C]
         *   └── [C: 50%]
         */
        it('plans a sequential plan with instructions that must be split accross multiple transactions (v1)', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(50));
            const instructionB = instruction('B', txPercent(50));
            const instructionC = instruction('C', txPercent(50));

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                        singleInstructionPlan(instructionC),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA, instructionB]),
                    singleTransactionPlan([instructionC]),
                ]),
            );
        });

        /**
         *  [Seq] ───────────────────▶ [Seq]
         *   │                          │
         *   ├── [A: 60%]               ├── [Tx: A]
         *   ├── [B: 50%]               └── [Tx: B + C]
         *   └── [C: 50%]
         */
        it('plans a sequential plan with instructions that must be split accross multiple transactions (v2)', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(60)); // Tx A cannot have Ix B.
            const instructionB = instruction('B', txPercent(50));
            const instructionC = instruction('C', txPercent(50));

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                        singleInstructionPlan(instructionC),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA]),
                    singleTransactionPlan([instructionB, instructionC]),
                ]),
            );
        });

        /**
         *  [Seq] ───────────────────▶ [Tx: A + B]
         *   │
         *   ├── [A: 50%]
         *   ├── [Seq]
         *   └── [Seq]
         *        └── [B: 50%]
         */
        it('simplifies sequential plans with one child or less', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(50));
            const instructionB = instruction('B', txPercent(50));

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        sequentialInstructionPlan([]),
                        sequentialInstructionPlan([singleInstructionPlan(instructionB)]),
                    ]),
                ),
            ).resolves.toEqual(singleTransactionPlan([instructionA, instructionB]));
        });

        /**
         *  [Seq] ──────────────────────▶ [Seq]
         *   │                             │
         *   ├── [A: 100%]                 ├── [Tx: A]
         *   └── [Seq]                     ├── [Tx: B]
         *        ├── [B: 100%]            └── [Tx: C]
         *        └── [C: 100%]
         */
        it('simplifies nested sequential plans', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(100));
            const instructionB = instruction('B', txPercent(100));
            const instructionC = instruction('C', txPercent(100));

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        sequentialInstructionPlan([
                            singleInstructionPlan(instructionB),
                            singleInstructionPlan(instructionC),
                        ]),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA]),
                    singleTransactionPlan([instructionB]),
                    singleTransactionPlan([instructionC]),
                ]),
            );
        });

        /**
         *  [Seq] ──────────────────────▶ [Seq]
         *   │                             │
         *   ├── [A: 50%]                  ├── [Tx: A + B]
         *   ├── [Seq]                     └── [Tx: C + D]
         *   │    ├── [B: 50%]
         *   │    └── [C: 50%]
         *   └── [D: 50%]
         */
        it('simplifies sequential plans nested in the middle', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(50));
            const instructionB = instruction('B', txPercent(50));
            const instructionC = instruction('C', txPercent(50));
            const instructionD = instruction('D', txPercent(50));

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        sequentialInstructionPlan([
                            singleInstructionPlan(instructionB),
                            singleInstructionPlan(instructionC),
                        ]),
                        singleInstructionPlan(instructionD),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA, instructionB]),
                    singleTransactionPlan([instructionC, instructionD]),
                ]),
            );
        });
    });

    describe('parallel scenarios', () => {
        /**
         *  [Par] ───────────────────▶ [Tx: A + B]
         *   │
         *   ├── [A: 50%]
         *   └── [B: 50%]
         */
        it('plans a parallel plan with instructions that all fit in a single transaction', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(50));
            const instructionB = instruction('B', txPercent(50));

            await expect(
                planner(
                    parallelInstructionPlan([singleInstructionPlan(instructionA), singleInstructionPlan(instructionB)]),
                ),
            ).resolves.toEqual(singleTransactionPlan([instructionA, instructionB]));
        });

        /**
         *  [Par] ───────────────────▶ [Par]
         *   │                          │
         *   ├── [A: 50%]               ├── [Tx: A + B]
         *   ├── [B: 50%]               └── [Tx: C]
         *   └── [C: 50%]
         */
        it('plans a parallel plan with instructions that must be split accross multiple transactions (v1)', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(50));
            const instructionB = instruction('B', txPercent(50));
            const instructionC = instruction('C', txPercent(50));

            await expect(
                planner(
                    parallelInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                        singleInstructionPlan(instructionC),
                    ]),
                ),
            ).resolves.toEqual(
                parallelTransactionPlan([
                    singleTransactionPlan([instructionA, instructionB]),
                    singleTransactionPlan([instructionC]),
                ]),
            );
        });

        /**
         *  [Par] ───────────────────▶ [Par]
         *   │                          │
         *   ├── [A: 60%]               ├── [Tx: A]
         *   ├── [B: 50%]               └── [Tx: B + C]
         *   └── [C: 50%]
         */
        it('plans a parallel plan with instructions that must be split accross multiple transactions (v2)', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(60)); // Tx A cannot have Ix B.
            const instructionB = instruction('B', txPercent(50));
            const instructionC = instruction('C', txPercent(50));

            await expect(
                planner(
                    parallelInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                        singleInstructionPlan(instructionC),
                    ]),
                ),
            ).resolves.toEqual(
                parallelTransactionPlan([
                    singleTransactionPlan([instructionA]),
                    singleTransactionPlan([instructionB, instructionC]),
                ]),
            );
        });

        /**
         *  [Par] ───────────────────▶ [Tx: A + B]
         *   │
         *   ├── [A: 50%]
         *   ├── [Par]
         *   └── [Par]
         *        └── [B: 50%]
         */
        it('simplifies parallel plans with one child or less', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(50));
            const instructionB = instruction('B', txPercent(50));

            await expect(
                planner(
                    parallelInstructionPlan([
                        singleInstructionPlan(instructionA),
                        parallelInstructionPlan([]),
                        parallelInstructionPlan([singleInstructionPlan(instructionB)]),
                    ]),
                ),
            ).resolves.toEqual(singleTransactionPlan([instructionA, instructionB]));
        });

        /**
         *  [Par] ──────────────────────▶ [Par]
         *   │                             │
         *   ├── [A: 100%]                 ├── [Tx: A]
         *   └── [Par]                     ├── [Tx: B]
         *        ├── [B: 100%]            └── [Tx: C]
         *        └── [C: 100%]
         */
        it('simplifies nested parallel plans', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(100));
            const instructionB = instruction('B', txPercent(100));
            const instructionC = instruction('C', txPercent(100));

            await expect(
                planner(
                    parallelInstructionPlan([
                        singleInstructionPlan(instructionA),
                        parallelInstructionPlan([
                            singleInstructionPlan(instructionB),
                            singleInstructionPlan(instructionC),
                        ]),
                    ]),
                ),
            ).resolves.toEqual(
                parallelTransactionPlan([
                    singleTransactionPlan([instructionA]),
                    singleTransactionPlan([instructionB]),
                    singleTransactionPlan([instructionC]),
                ]),
            );
        });

        /**
         *  [Par] ───────────────────▶ [Par]
         *   │                          │
         *   ├── [Seq]                  ├── [Tx: A + B + D]
         *   │    ├── [A: 50%]          └── [Tx: C]
         *   │    └── [B: 25%]
         *   ├── [C: 90%]
         *   └── [D: 25%]
         */
        it('re-uses previous parallel transactions if there is space', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(50));
            const instructionB = instruction('B', txPercent(25));
            const instructionC = instruction('C', txPercent(90));
            const instructionD = instruction('D', txPercent(25));

            await expect(
                planner(
                    parallelInstructionPlan([
                        sequentialInstructionPlan([
                            singleInstructionPlan(instructionA),
                            singleInstructionPlan(instructionB),
                        ]),
                        singleInstructionPlan(instructionC),
                        singleInstructionPlan(instructionD),
                    ]),
                ),
            ).resolves.toEqual(
                parallelTransactionPlan([
                    singleTransactionPlan([instructionA, instructionB, instructionD]),
                    singleTransactionPlan([instructionC]),
                ]),
            );
        });

        /**
         *  [Par] ───────────────────▶ [Tx: A + B + C + D]
         *   │
         *   ├── [Seq]
         *   │    ├── [A: 25%]
         *   │    └── [B: 25%]
         *   └── [Seq]
         *        ├── [C: 25%]
         *        └── [D: 25%]
         */
        it('can merge sequential plans in a parallel plan if the whole sequential plan fits', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(25));
            const instructionB = instruction('B', txPercent(25));
            const instructionC = instruction('C', txPercent(25));
            const instructionD = instruction('D', txPercent(25));

            await expect(
                planner(
                    parallelInstructionPlan([
                        sequentialInstructionPlan([
                            singleInstructionPlan(instructionA),
                            singleInstructionPlan(instructionB),
                        ]),
                        sequentialInstructionPlan([
                            singleInstructionPlan(instructionC),
                            singleInstructionPlan(instructionD),
                        ]),
                    ]),
                ),
            ).resolves.toEqual(singleTransactionPlan([instructionA, instructionB, instructionC, instructionD]));
        });

        /**
         *  [Par] ───────────────────▶ [Par]
         *   │                          │
         *   ├── [Seq]                  ├── [Tx: A + B]
         *   │    ├── [A: 33%]          └── [Tx: C + D]
         *   │    └── [B: 33%]
         *   └── [Seq]
         *        ├── [C: 33%]
         *        └── [D: 33%]
         */
        it('does not split a sequential plan on a parallel parent', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(33));
            const instructionB = instruction('B', txPercent(33));
            const instructionC = instruction('C', txPercent(33));
            const instructionD = instruction('D', txPercent(33));

            await expect(
                planner(
                    parallelInstructionPlan([
                        sequentialInstructionPlan([
                            singleInstructionPlan(instructionA),
                            singleInstructionPlan(instructionB),
                        ]),
                        sequentialInstructionPlan([
                            singleInstructionPlan(instructionC),
                            singleInstructionPlan(instructionD),
                        ]),
                    ]),
                ),
            ).resolves.toEqual(
                parallelTransactionPlan([
                    singleTransactionPlan([instructionA, instructionB]),
                    singleTransactionPlan([instructionC, instructionD]),
                ]),
            );
        });

        /**
         *  [Seq] ───────────────────▶ [Seq]
         *   │                          │
         *   ├── [Par]                  ├── [Tx: A + B + C]
         *   │    ├── [A: 33%]          └── [Tx: D]
         *   │    └── [B: 33%]
         *   └── [Par]
         *        ├── [C: 33%]
         *        └── [D: 33%]
         */
        it('can split parallel plans inside sequential plans as long as they follow the sequence', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(33));
            const instructionB = instruction('B', txPercent(33));
            const instructionC = instruction('C', txPercent(33));
            const instructionD = instruction('D', txPercent(33));

            await expect(
                planner(
                    sequentialInstructionPlan([
                        parallelInstructionPlan([
                            singleInstructionPlan(instructionA),
                            singleInstructionPlan(instructionB),
                        ]),
                        parallelInstructionPlan([
                            singleInstructionPlan(instructionC),
                            singleInstructionPlan(instructionD),
                        ]),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA, instructionB, instructionC]),
                    singleTransactionPlan([instructionD]),
                ]),
            );
        });

        /**
         *  [Seq] ───────────────────▶ [Seq]
         *   │                          │
         *   ├── [Par]                  ├── [Tx: A + B]
         *   │    ├── [A: 33%]          ├── [Tx: C + D]
         *   │    └── [B: 33%]          └── [Tx: E + F]
         *   ├── [Par]
         *   │    ├── [C: 50%]
         *   │    └── [D: 50%]
         *   └── [Par]
         *         ├── [E: 33%]
         *         └── [F: 33%]
         */
        it('cannnot split a parallel plan in a sequential plan if that would break the sequence', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(33));
            const instructionB = instruction('B', txPercent(33));
            const instructionC = instruction('C', txPercent(50));
            const instructionD = instruction('D', txPercent(50));
            const instructionE = instruction('E', txPercent(33));
            const instructionF = instruction('F', txPercent(33));

            await expect(
                planner(
                    sequentialInstructionPlan([
                        parallelInstructionPlan([
                            singleInstructionPlan(instructionA),
                            singleInstructionPlan(instructionB),
                        ]),
                        parallelInstructionPlan([
                            singleInstructionPlan(instructionC),
                            singleInstructionPlan(instructionD),
                        ]),
                        parallelInstructionPlan([
                            singleInstructionPlan(instructionE),
                            singleInstructionPlan(instructionF),
                        ]),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA, instructionB]),
                    singleTransactionPlan([instructionC, instructionD]),
                    singleTransactionPlan([instructionE, instructionF]),
                ]),
            );
        });
    });

    describe('non-divisible sequential scenarios', () => {
        /**
         *  [NonDivSeq] ───────────────────▶ [Tx: A + B]
         *   │
         *   ├── [A: 50%]
         *   └── [B: 50%]
         */
        it('plans an non-divisible sequential plan with instructions that all fit in a single transaction', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(50));
            const instructionB = instruction('B', txPercent(50));

            await expect(
                planner(
                    nonDivisibleSequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                    ]),
                ),
            ).resolves.toEqual(singleTransactionPlan([instructionA, instructionB]));
        });

        /**
         *  [NonDivSeq] ─────────────▶ [NonDivSeq]
         *   │                          │
         *   ├── [A: 50%]               ├── [Tx: A + B]
         *   ├── [B: 50%]               └── [Tx: C]
         *   └── [C: 50%]
         */
        it('plans a non-divisible sequential plan with instructions that must be split accross multiple transactions (v1)', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(50));
            const instructionB = instruction('B', txPercent(50));
            const instructionC = instruction('C', txPercent(50));

            await expect(
                planner(
                    nonDivisibleSequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                        singleInstructionPlan(instructionC),
                    ]),
                ),
            ).resolves.toEqual(
                nonDivisibleSequentialTransactionPlan([
                    singleTransactionPlan([instructionA, instructionB]),
                    singleTransactionPlan([instructionC]),
                ]),
            );
        });

        /**
         *  [NonDivSeq] ─────────────▶ [NonDivSeq]
         *   │                          │
         *   ├── [A: 60%]               ├── [Tx: A]
         *   ├── [B: 50%]               └── [Tx: B + C]
         *   └── [C: 50%]
         */
        it('plans a non-divisible sequential plan with instructions that must be split accross multiple transactions (v2)', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(60)); // Tx A cannot have Ix B.
            const instructionB = instruction('B', txPercent(50));
            const instructionC = instruction('C', txPercent(50));

            await expect(
                planner(
                    nonDivisibleSequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                        singleInstructionPlan(instructionC),
                    ]),
                ),
            ).resolves.toEqual(
                nonDivisibleSequentialTransactionPlan([
                    singleTransactionPlan([instructionA]),
                    singleTransactionPlan([instructionB, instructionC]),
                ]),
            );
        });

        /**
         *  [NonDivSeq] ─────────────▶ [Tx: A + B]
         *   │
         *   ├── [A: 50%]
         *   ├── [NonDivSeq]
         *   └── [NonDivSeq]
         *        └── [B: 50%]
         */
        it('simplifies non-divisible sequential plans with one child or less', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(50));
            const instructionB = instruction('B', txPercent(50));

            await expect(
                planner(
                    nonDivisibleSequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        nonDivisibleSequentialInstructionPlan([]),
                        nonDivisibleSequentialInstructionPlan([singleInstructionPlan(instructionB)]),
                    ]),
                ),
            ).resolves.toEqual(singleTransactionPlan([instructionA, instructionB]));
        });

        /**
         *  [NonDivSeq] ────────────────▶ [NonDivSeq]
         *   │                             │
         *   ├── [A: 100%]                 ├── [Tx: A]
         *   └── [NonDivSeq]               ├── [Tx: B]
         *        ├── [B: 100%]            └── [Tx: C]
         *        └── [C: 100%]
         */
        it('simplifies nested non-divisible sequential plans', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(100));
            const instructionB = instruction('B', txPercent(100));
            const instructionC = instruction('C', txPercent(100));

            await expect(
                planner(
                    nonDivisibleSequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        nonDivisibleSequentialInstructionPlan([
                            singleInstructionPlan(instructionB),
                            singleInstructionPlan(instructionC),
                        ]),
                    ]),
                ),
            ).resolves.toEqual(
                nonDivisibleSequentialTransactionPlan([
                    singleTransactionPlan([instructionA]),
                    singleTransactionPlan([instructionB]),
                    singleTransactionPlan([instructionC]),
                ]),
            );
        });

        /**
         *  [NonDivSeq] ────────────────▶ [NonDivSeq]
         *   │                             │
         *   ├── [A: 100%]                 ├── [Tx: A]
         *   └── [Seq]                     ├── [Tx: B]
         *        ├── [B: 100%]            └── [Tx: C]
         *        └── [C: 100%]
         */
        it('simplifies divisible sequential plans inside non-divisible sequential plans', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(100));
            const instructionB = instruction('B', txPercent(100));
            const instructionC = instruction('C', txPercent(100));

            await expect(
                planner(
                    nonDivisibleSequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        sequentialInstructionPlan([
                            singleInstructionPlan(instructionB),
                            singleInstructionPlan(instructionC),
                        ]),
                    ]),
                ),
            ).resolves.toEqual(
                nonDivisibleSequentialTransactionPlan([
                    singleTransactionPlan([instructionA]),
                    singleTransactionPlan([instructionB]),
                    singleTransactionPlan([instructionC]),
                ]),
            );
        });

        /**
         *  [Seq] ──────────────────────▶ [Seq]
         *   │                             │
         *   ├── [A: 100%]                 ├── [Tx: A]
         *   └── [NonDivSeq]               └── [NonDivSeq]
         *        ├── [B: 100%]                 ├── [Tx: B]
         *        └── [C: 100%]                 └── [Tx: C]
         */
        it('does not simplify non-divisible sequential plans inside divisible sequential plans', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(100));
            const instructionB = instruction('B', txPercent(100));
            const instructionC = instruction('C', txPercent(100));

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        nonDivisibleSequentialInstructionPlan([
                            singleInstructionPlan(instructionB),
                            singleInstructionPlan(instructionC),
                        ]),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA]),
                    nonDivisibleSequentialTransactionPlan([
                        singleTransactionPlan([instructionB]),
                        singleTransactionPlan([instructionC]),
                    ]),
                ]),
            );
        });

        /**
         *  [Par] ───────────────────▶ [Tx: A + B + C + D]
         *   │
         *   ├── [NonDivSeq]
         *   │    ├── [A: 25%]
         *   │    └── [B: 25%]
         *   └── [NonDivSeq]
         *        ├── [C: 25%]
         *        └── [D: 25%]
         */
        it('can merge non-divisible sequential plans in a parallel plan if the whole sequential plan fits', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(25));
            const instructionB = instruction('B', txPercent(25));
            const instructionC = instruction('C', txPercent(25));
            const instructionD = instruction('D', txPercent(25));

            await expect(
                planner(
                    parallelInstructionPlan([
                        nonDivisibleSequentialInstructionPlan([
                            singleInstructionPlan(instructionA),
                            singleInstructionPlan(instructionB),
                        ]),
                        nonDivisibleSequentialInstructionPlan([
                            singleInstructionPlan(instructionC),
                            singleInstructionPlan(instructionD),
                        ]),
                    ]),
                ),
            ).resolves.toEqual(singleTransactionPlan([instructionA, instructionB, instructionC, instructionD]));
        });

        /**
         *  [Par] ───────────────────▶ [Par]
         *   │                          │
         *   ├── [NonDivSeq]            ├── [Tx: A + B]
         *   │    ├── [A: 33%]          └── [Tx: C + D]
         *   │    └── [B: 33%]
         *   └── [NonDivSeq]
         *        ├── [C: 33%]
         *        └── [D: 33%]
         */
        it('does not split a non-divisible sequential plan on a parallel parent', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(33));
            const instructionB = instruction('B', txPercent(33));
            const instructionC = instruction('C', txPercent(33));
            const instructionD = instruction('D', txPercent(33));

            await expect(
                planner(
                    parallelInstructionPlan([
                        nonDivisibleSequentialInstructionPlan([
                            singleInstructionPlan(instructionA),
                            singleInstructionPlan(instructionB),
                        ]),
                        nonDivisibleSequentialInstructionPlan([
                            singleInstructionPlan(instructionC),
                            singleInstructionPlan(instructionD),
                        ]),
                    ]),
                ),
            ).resolves.toEqual(
                parallelTransactionPlan([
                    singleTransactionPlan([instructionA, instructionB]),
                    singleTransactionPlan([instructionC, instructionD]),
                ]),
            );
        });

        /**
         *  [Seq] ───────────────────▶ [Tx: A + B + C + D]
         *   │
         *   ├── [NonDivSeq]
         *   │    ├── [A: 25%]
         *   │    └── [B: 25%]
         *   └── [NonDivSeq]
         *        ├── [C: 25%]
         *        └── [D: 25%]
         */
        it('can merge non-divisible sequential plans in a sequential plan if the whole plan fits', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(25));
            const instructionB = instruction('B', txPercent(25));
            const instructionC = instruction('C', txPercent(25));
            const instructionD = instruction('D', txPercent(25));

            await expect(
                planner(
                    sequentialInstructionPlan([
                        nonDivisibleSequentialInstructionPlan([
                            singleInstructionPlan(instructionA),
                            singleInstructionPlan(instructionB),
                        ]),
                        nonDivisibleSequentialInstructionPlan([
                            singleInstructionPlan(instructionC),
                            singleInstructionPlan(instructionD),
                        ]),
                    ]),
                ),
            ).resolves.toEqual(singleTransactionPlan([instructionA, instructionB, instructionC, instructionD]));
        });

        /**
         *  [Seq] ───────────────────▶ [Seq]
         *   │                          │
         *   ├── [NonDivSeq]            ├── [Tx: A + B]
         *   │    ├── [A: 33%]          └── [Tx: C + D]
         *   │    └── [B: 33%]
         *   └── [NonDivSeq]
         *        ├── [C: 33%]
         *        └── [D: 33%]
         */
        it('does not split a non-divisible sequential plan on a sequential parent', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(33));
            const instructionB = instruction('B', txPercent(33));
            const instructionC = instruction('C', txPercent(33));
            const instructionD = instruction('D', txPercent(33));

            await expect(
                planner(
                    sequentialInstructionPlan([
                        nonDivisibleSequentialInstructionPlan([
                            singleInstructionPlan(instructionA),
                            singleInstructionPlan(instructionB),
                        ]),
                        nonDivisibleSequentialInstructionPlan([
                            singleInstructionPlan(instructionC),
                            singleInstructionPlan(instructionD),
                        ]),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA, instructionB]),
                    singleTransactionPlan([instructionC, instructionD]),
                ]),
            );
        });

        /**
         *  [NonDivSeq] ─────────────▶ [NonDivSeq]
         *   │                          │
         *   ├── [Par]                  ├── [Tx: A + B]
         *   │    ├── [A: 50%]          └── [Par]
         *   │    └── [B: 50%]               ├── [Tx: C]
         *   └── [Par]                       └── [Tx: D]
         *        ├── [C: 100%]
         *        └── [D: 100%]
         */
        it('plans non-divisible sequentials plans with parallel children', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(50));
            const instructionB = instruction('B', txPercent(50));
            const instructionC = instruction('C', txPercent(100));
            const instructionD = instruction('D', txPercent(100));

            await expect(
                planner(
                    nonDivisibleSequentialInstructionPlan([
                        parallelInstructionPlan([
                            singleInstructionPlan(instructionA),
                            singleInstructionPlan(instructionB),
                        ]),
                        parallelInstructionPlan([
                            singleInstructionPlan(instructionC),
                            singleInstructionPlan(instructionD),
                        ]),
                    ]),
                ),
            ).resolves.toEqual(
                nonDivisibleSequentialTransactionPlan([
                    singleTransactionPlan([instructionA, instructionB]),
                    parallelTransactionPlan([
                        singleTransactionPlan([instructionC]),
                        singleTransactionPlan([instructionD]),
                    ]),
                ]),
            );
        });

        /**
         *  [NonDivSeq] ─────────────▶ [NonDivSeq]
         *   │                          │
         *   ├── [Seq]                  ├── [Tx: A + B]
         *   │    ├── [A: 50%]          ├── [Tx: C]
         *   │    └── [B: 50%]          └── [Tx: D]
         *   └── [Seq]
         *        ├── [C: 100%]
         *        └── [D: 100%]
         */
        it('plans non-divisible sequentials plans with divisible sequential children', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(50));
            const instructionB = instruction('B', txPercent(50));
            const instructionC = instruction('C', txPercent(100));
            const instructionD = instruction('D', txPercent(100));

            await expect(
                planner(
                    nonDivisibleSequentialInstructionPlan([
                        sequentialInstructionPlan([
                            singleInstructionPlan(instructionA),
                            singleInstructionPlan(instructionB),
                        ]),
                        sequentialInstructionPlan([
                            singleInstructionPlan(instructionC),
                            singleInstructionPlan(instructionD),
                        ]),
                    ]),
                ),
            ).resolves.toEqual(
                nonDivisibleSequentialTransactionPlan([
                    singleTransactionPlan([instructionA, instructionB]),
                    singleTransactionPlan([instructionC]),
                    singleTransactionPlan([instructionD]),
                ]),
            );
        });
    });

    describe('message packer scenarios', () => {
        /**
         *  [A(x, 250%)] ─────────────▶ [Seq]
         *                               │
         *                               ├── [Tx: A(1, 100%)]
         *                               ├── [Tx: A(2, 100%)]
         *                               └── [Tx: A(3, 50%)]
         */
        it('iterate over message packer instruction plans', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const messagePackerIx = createMessagePackerInstructionPlan(txPercent(250));

            await expect(planner(messagePackerIx)).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([messagePackerIx.get(0, txPercent(100))]),
                    singleTransactionPlan([messagePackerIx.get(txPercent(100), txPercent(100))]),
                    singleTransactionPlan([messagePackerIx.get(txPercent(200), txPercent(50))]),
                ]),
            );
        });

        /**
         *  [Seq] ───────────────────▶ [Tx: A + B(1, 50%)]
         *   │
         *   ├── [A: 50%]
         *   └── [B(x, 50%)]
         */
        it('combines single instruction plans with message packer instruction plans', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instructionA = instruction('A', txPercent(50));
            const messagePackerB = createMessagePackerInstructionPlan(txPercent(50));

            await expect(
                planner(sequentialInstructionPlan([singleInstructionPlan(instructionA), messagePackerB])),
            ).resolves.toEqual(singleTransactionPlan([instructionA, messagePackerB.get(0, txPercent(50))]));
        });

        /**
         *  [Par] ────────────────────▶ [Par]
         *   │                           │
         *   └── [A(x, 250%)]            ├── [Tx: A(1, 100%)]
         *                               ├── [Tx: A(2, 100%)]
         *                               └── [Tx: A(3, 50%)]
         */
        it('can handle parallel message packer instruction plans', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const messagePackerA = createMessagePackerInstructionPlan(txPercent(250));

            await expect(planner(parallelInstructionPlan([messagePackerA]))).resolves.toEqual(
                parallelTransactionPlan([
                    singleTransactionPlan([messagePackerA.get(0, txPercent(100))]),
                    singleTransactionPlan([messagePackerA.get(txPercent(100), txPercent(100))]),
                    singleTransactionPlan([messagePackerA.get(txPercent(200), txPercent(50))]),
                ]),
            );
        });

        /**
         *  [NonDivSeq] ──────────────▶ [NonDivSeq]
         *   │                           │
         *   └── [A(x, 250%)]            ├── [Tx: A(1, 100%)]
         *                               ├── [Tx: A(2, 100%)]
         *                               └── [Tx: A(3, 50%)]
         */
        it('can handle non-divisible sequential message packer instruction plans', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const messagePackerA = createMessagePackerInstructionPlan(txPercent(250));

            await expect(planner(nonDivisibleSequentialInstructionPlan([messagePackerA]))).resolves.toEqual(
                nonDivisibleSequentialTransactionPlan([
                    singleTransactionPlan([messagePackerA.get(0, txPercent(100))]),
                    singleTransactionPlan([messagePackerA.get(txPercent(100), txPercent(100))]),
                    singleTransactionPlan([messagePackerA.get(txPercent(200), txPercent(50))]),
                ]),
            );
        });

        /**
         *  [A(x, 100%)] ─────────────▶ [Tx: A(1, 100%)]
         */
        it('simplifies message packer instruction plans that fit in a single transaction', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const messagePackerA = createMessagePackerInstructionPlan(txPercent(100));

            await expect(planner(messagePackerA)).resolves.toEqual(
                singleTransactionPlan([messagePackerA.get(0, txPercent(100))]),
            );
        });

        /**
         *  [Par] ─────────────────────▶ [Par]
         *   │                            │
         *   ├── [A: 75%]                 ├── [Tx: A + C(1, 25%)]
         *   ├── [B: 50%]                 ├── [Tx: B + C(2, 50%)]
         *   └── [C(x, 125%)]             └── [Tx: C(3, 50%)]
         */
        it('uses message packer instruction plans to fill gaps in parallel candidates', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instructionA = instruction('A', txPercent(75));
            const instructionB = instruction('B', txPercent(50));
            const messagePackerC = createMessagePackerInstructionPlan(txPercent(25) + txPercent(50) + txPercent(50)); // 125%

            await expect(
                planner(
                    parallelInstructionPlan([
                        singleInstructionPlan(instructionA),
                        singleInstructionPlan(instructionB),
                        messagePackerC,
                    ]),
                ),
            ).resolves.toEqual(
                parallelTransactionPlan([
                    singleTransactionPlan([instructionA, messagePackerC.get(0, txPercent(25))]),
                    singleTransactionPlan([instructionB, messagePackerC.get(txPercent(25), txPercent(50))]),
                    singleTransactionPlan([messagePackerC.get(txPercent(25) + txPercent(50), txPercent(50))]),
                ]),
            );
        });

        /**
         *  [Par] ─────────────────────▶ [Par]
         *   │                            │
         *   ├── [A(x, 125%)]             ├── [Tx: B + A(1, 25%)]
         *   ├── [C: 50%]                 ├── [Tx: C + A(2, 50%)]
         *   └── [B: 75%]                 └── [Tx: A(3, 50%)]
         */
        it('handles parallel message packer instruction plans last to fill gaps in previous parallel candidates', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const messagePackerA = createMessagePackerInstructionPlan(txPercent(25) + txPercent(50) + txPercent(50)); // 125%
            const instructionB = instruction('B', txPercent(75));
            const instructionC = instruction('C', txPercent(50));

            await expect(
                planner(
                    parallelInstructionPlan([
                        messagePackerA,
                        singleInstructionPlan(instructionB),
                        singleInstructionPlan(instructionC),
                    ]),
                ),
            ).resolves.toEqual(
                parallelTransactionPlan([
                    singleTransactionPlan([instructionB, messagePackerA.get(0, txPercent(25))]),
                    singleTransactionPlan([instructionC, messagePackerA.get(txPercent(25), txPercent(50))]),
                    singleTransactionPlan([messagePackerA.get(txPercent(25) + txPercent(50), txPercent(50))]),
                ]),
            );
        });

        /**
         *  [Seq] ─────────────────────▶ [Seq]
         *   │                            │
         *   ├── [A: 75%]                 ├── [Tx: A + B(1, 25%)]
         *   ├── [B(x, 75%)]              └── [Tx: B(2, 50%) + C]
         *   └── [C: 50%]
         */
        it('uses message packer instruction plans to fill gaps in sequential candidates', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instructionA = instruction('A', txPercent(75));
            const messagePackerB = createMessagePackerInstructionPlan(txPercent(25) + txPercent(50)); // 75%
            const instructionC = instruction('C', txPercent(50));

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        messagePackerB,
                        singleInstructionPlan(instructionC),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA, messagePackerB.get(0, txPercent(25))]),
                    singleTransactionPlan([messagePackerB.get(txPercent(25), txPercent(50)), instructionC]),
                ]),
            );
        });

        /**
         *  [NonDivSeq] ───────────────▶ [NonDivSeq]
         *   │                            │
         *   ├── [A: 75%]                 ├── [Tx: A + B(1, 25%)]
         *   ├── [B(x, 75%)]              └── [Tx: B(2, 50%) + C]
         *   └── [C: 50%]
         */
        it('uses message packer instruction plans to fill gaps in non-divisible sequential candidates', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instructionA = instruction('A', txPercent(75));
            const messagePackerB = createMessagePackerInstructionPlan(txPercent(25) + txPercent(50)); // 75%
            const instructionC = instruction('C', txPercent(50));

            await expect(
                planner(
                    nonDivisibleSequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        messagePackerB,
                        singleInstructionPlan(instructionC),
                    ]),
                ),
            ).resolves.toEqual(
                nonDivisibleSequentialTransactionPlan([
                    singleTransactionPlan([instructionA, messagePackerB.get(0, txPercent(25))]),
                    singleTransactionPlan([messagePackerB.get(txPercent(25), txPercent(50)), instructionC]),
                ]),
            );
        });

        /**
         *  [Seq] ───────────────────────▶ [Seq]
         *   │                              │
         *   ├── [A: 75%]                   ├── [Tx: A + B(1, 25%)]
         *   └── [Par]                      └── [Tx: C + B(2, 50%)]
         *        ├── [B(x, 75%)]
         *        └── [C: 50%]
         */
        it('uses parallel message packer instruction plans to fill gaps in sequential candidates', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instructionA = instruction('A', txPercent(75));
            const messagePackerB = createMessagePackerInstructionPlan(txPercent(25) + txPercent(50)); // 75%
            const instructionC = instruction('C', txPercent(50));

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        parallelInstructionPlan([messagePackerB, singleInstructionPlan(instructionC)]),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA, messagePackerB.get(0, txPercent(25))]),
                    singleTransactionPlan([instructionC, messagePackerB.get(txPercent(25), txPercent(50))]),
                ]),
            );
        });

        /**
         *  [MessagePacker] ───────────▶ [Seq]
         *   ├── I1: 50%                  ├── [Tx: I1]
         *   ├── I2: 80%                  ├── [Tx: I2]
         *   └── I3: 25%                  └── [Tx: I3]
         */
        it('keeps message packer instructions in order when packing them from scratch', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instruction1 = instruction('I1', txPercent(50));
            const instruction2 = instruction('I2', txPercent(80));
            const instruction3 = instruction('I3', txPercent(25));
            const messagePacker = getMessagePackerInstructionPlanFromInstructions([
                instruction1,
                instruction2,
                instruction3,
            ]);

            await expect(planner(messagePacker)).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instruction1]),
                    singleTransactionPlan([instruction2]),
                    singleTransactionPlan([instruction3]),
                ]),
            );
        });

        /**
         *  [Seq] ─────────────────────▶ [Seq]
         *   │                            │
         *   ├── [A: 20%]                 ├── [Tx: A + I1]
         *   └── [MessagePacker]          ├── [Tx: I2]
         *        ├── I1: 50%             └── [Tx: I3]
         *        ├── I2: 80%
         *        └── I3: 25%
         *
         * I3 would fit in the first transaction, but placing it there would execute it before I2.
         */
        it('does not move message packer instructions into earlier sequential candidates', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instructionA = instruction('A', txPercent(20));
            const instruction1 = instruction('I1', txPercent(50));
            const instruction2 = instruction('I2', txPercent(80));
            const instruction3 = instruction('I3', txPercent(25));
            const messagePacker = getMessagePackerInstructionPlanFromInstructions([
                instruction1,
                instruction2,
                instruction3,
            ]);

            await expect(
                planner(sequentialInstructionPlan([singleInstructionPlan(instructionA), messagePacker])),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA, instruction1]),
                    singleTransactionPlan([instruction2]),
                    singleTransactionPlan([instruction3]),
                ]),
            );
        });

        /**
         *  [Par] ─────────────────────▶ [Par]
         *   │                            │
         *   ├── [X: 50%]                 ├── [Tx: X]
         *   └── [Seq]                    └── [Seq]
         *        ├── [A: 20%]                 ├── [Tx: A + I1]
         *        └── [MessagePacker]          ├── [Tx: I2]
         *             ├── I1: 50%             └── [Tx: I3]
         *             ├── I2: 80%
         *             └── I3: 25%
         */
        it('does not move message packer instructions into earlier sequential candidates inside a parallel plan', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instructionX = instruction('X', txPercent(50));
            const instructionA = instruction('A', txPercent(20));
            const instruction1 = instruction('I1', txPercent(50));
            const instruction2 = instruction('I2', txPercent(80));
            const instruction3 = instruction('I3', txPercent(25));
            const messagePacker = getMessagePackerInstructionPlanFromInstructions([
                instruction1,
                instruction2,
                instruction3,
            ]);

            await expect(
                planner(
                    parallelInstructionPlan([
                        singleInstructionPlan(instructionX),
                        sequentialInstructionPlan([singleInstructionPlan(instructionA), messagePacker]),
                    ]),
                ),
            ).resolves.toEqual(
                parallelTransactionPlan([
                    singleTransactionPlan([instructionX]),
                    sequentialTransactionPlan([
                        singleTransactionPlan([instructionA, instruction1]),
                        singleTransactionPlan([instruction2]),
                        singleTransactionPlan([instruction3]),
                    ]),
                ]),
            );
        });

        /**
         *  [Seq] ─────────────────────────▶ [Seq]
         *   │                                │
         *   ├── [Seq]                        ├── [Tx: A + I1]
         *   │    ├── [A: 20%]                ├── [Tx: I2]
         *   │    └── [MessagePacker]         └── [Tx: I3 + C]
         *   │         ├── I1: 50%
         *   │         ├── I2: 80%
         *   │         └── I3: 25%
         *   └── [C: 50%]
         */
        it('lets subsequent plans fill gaps in the last transaction of an ordered message packer', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instructionA = instruction('A', txPercent(20));
            const instruction1 = instruction('I1', txPercent(50));
            const instruction2 = instruction('I2', txPercent(80));
            const instruction3 = instruction('I3', txPercent(25));
            const instructionC = instruction('C', txPercent(50));
            const messagePacker = getMessagePackerInstructionPlanFromInstructions([
                instruction1,
                instruction2,
                instruction3,
            ]);

            await expect(
                planner(
                    sequentialInstructionPlan([
                        sequentialInstructionPlan([singleInstructionPlan(instructionA), messagePacker]),
                        singleInstructionPlan(instructionC),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA, instruction1]),
                    singleTransactionPlan([instruction2]),
                    singleTransactionPlan([instruction3, instructionC]),
                ]),
            );
        });

        /**
         *  [Seq] ─────────────────────▶ [Seq]
         *   │                            │
         *   ├── [A: 20%]                 ├── [Tx: A + I1 + I3]
         *   └── [Par]                    └── [Tx: I2]
         *        └── [MessagePacker]
         *             ├── I1: 50%
         *             ├── I2: 80%
         *             └── I3: 25%
         *
         * Wrapping the message packer in a parallel plan signals that its instructions may run in
         * any order, so I3 can fill the gap left in the first transaction.
         */
        it('lets parallel message packer instructions fill gaps in earlier sequential candidates', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instructionA = instruction('A', txPercent(20));
            const instruction1 = instruction('I1', txPercent(50));
            const instruction2 = instruction('I2', txPercent(80));
            const instruction3 = instruction('I3', txPercent(25));
            const messagePacker = getMessagePackerInstructionPlanFromInstructions([
                instruction1,
                instruction2,
                instruction3,
            ]);

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        parallelInstructionPlan([messagePacker]),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA, instruction1, instruction3]),
                    singleTransactionPlan([instruction2]),
                ]),
            );
        });

        /**
         *  [Par] ─────────────────────────▶ [Tx: A + B(1, 50%) + C]
         *   │
         *   ├── [A: 25%]
         *   └── [Seq]
         *        ├── [B(x, 50%)]
         *        └── [C: 25%]
         */
        it('uses the whole sequential message packer instruction plan when it fits in the parent parallel candidate', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instructionA = instruction('A', txPercent(25));
            const messagePackerB = createMessagePackerInstructionPlan(txPercent(50));
            const instructionC = instruction('C', txPercent(25));

            await expect(
                planner(
                    parallelInstructionPlan([
                        singleInstructionPlan(instructionA),
                        sequentialInstructionPlan([messagePackerB, singleInstructionPlan(instructionC)]),
                    ]),
                ),
            ).resolves.toEqual(
                singleTransactionPlan([instructionA, messagePackerB.get(0, txPercent(50)), instructionC]),
            );
        });

        /**
         *  [Seq] ─────────────────────────▶ [Tx: A + B(1, 50%) + C]
         *   │
         *   ├── [A: 25%]
         *   └── [NonDivSeq]
         *        ├── [B(x, 50%)]
         *        └── [C: 25%]
         */
        it('uses the whole non-divisible sequential message packer instruction plan when it fits in the parent sequential candidate', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instructionA = instruction('A', txPercent(25));
            const messagePackerB = createMessagePackerInstructionPlan(txPercent(50));
            const instructionC = instruction('C', txPercent(25));

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        nonDivisibleSequentialInstructionPlan([messagePackerB, singleInstructionPlan(instructionC)]),
                    ]),
                ),
            ).resolves.toEqual(
                singleTransactionPlan([instructionA, messagePackerB.get(0, txPercent(50)), instructionC]),
            );
        });

        /**
         *  [Par] ─────────────────────────▶ [Tx: A + B + C]
         *   │
         *   ├── [A: 25%]
         *   └── [NonDivSeq]
         *        └── [MessagePackerWithMultipleIterations(B: 25%, C: 25%)]
         *
         * This tests a case where the entire message packer must be packed into a single transaction.
         * It uses a message packer that has instructions that can fit, but require multiple iterations
         * to be fully added.
         */
        it('accumulates all instructions when a message packer requires multiple iterations in fitEntirePlanInsideMessage', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instructionA = instruction('A', txPercent(25));
            const instructionB = instruction('B', txPercent(25));
            const instructionC = instruction('C', txPercent(25));

            const multiIterPacker = createSingleInstructionAtATimeMessagePackerInstructionPlan([
                instructionB,
                instructionC,
            ]);

            await expect(
                planner(
                    parallelInstructionPlan([
                        singleInstructionPlan(instructionA),
                        nonDivisibleSequentialInstructionPlan([multiIterPacker]),
                    ]),
                ),
            ).resolves.toEqual(singleTransactionPlan([instructionA, instructionB, instructionC]));
        });

        /**
         *  [Seq] ───────────────────▶ [Seq]
         *   │                           │
         *   ├── [A: 25%]                ├── [Tx: A]
         *   └── [B(x), C(x)]            ├── [Tx: B]
         *       (rejects non-empty)     └── [Tx: C]
         *
         * This tests a message packer that refuses any message already holding instructions by
         * throwing `MESSAGE_REJECTED_BY_PACKER`. The planner must treat the rejection like any
         * other capacity error and open a new transaction message for each instruction.
         */
        it('opens a new transaction message when a message packer rejects the candidate message', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instructionA = instruction('A', txPercent(25));
            const instructionB = instruction('B', txPercent(25));
            const instructionC = instruction('C', txPercent(25));
            const rejectingPacker = createRejectingMessagePackerInstructionPlan(
                [instructionB, instructionC],
                rejectNonEmptyMessages,
            );

            await expect(
                planner(sequentialInstructionPlan([singleInstructionPlan(instructionA), rejectingPacker])),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA]),
                    singleTransactionPlan([instructionB]),
                    singleTransactionPlan([instructionC]),
                ]),
            );
        });

        /**
         *  [Seq] ───────────────────▶ [Seq]
         *   │                           │
         *   ├── [A: 25%]                ├── [Tx: A]
         *   └── [NonDivSeq]             └── [Tx: B]
         *        └── [B(x)]
         *            (rejects non-empty)
         *
         * This tests the path where a non-divisible plan first attempts to fit entirely into the
         * parent candidate. The message packer rejects that candidate, so the planner must swallow
         * the rejection and fall back to planning the non-divisible plan in a new transaction message.
         */
        it('falls back to a new transaction message when a message packer rejects the parent candidate of a non-divisible plan', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instructionA = instruction('A', txPercent(25));
            const instructionB = instruction('B', txPercent(25));
            const rejectingPacker = createRejectingMessagePackerInstructionPlan([instructionB], rejectNonEmptyMessages);

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        nonDivisibleSequentialInstructionPlan([rejectingPacker]),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([instructionA]),
                    singleTransactionPlan([instructionB]),
                ]),
            );
        });

        /**
         * A message packer that rejects even a fresh transaction message can never make progress,
         * so the rejection must propagate to the caller rather than loop forever.
         */
        it('propagates the rejection when a message packer rejects a fresh transaction message', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instructionA = instruction('A', txPercent(25));
            const alwaysRejectingPacker = createRejectingMessagePackerInstructionPlan(
                [instructionA],
                () => 'this packer rejects every message',
            );

            await expect(planner(alwaysRejectingPacker)).rejects.toThrow(
                new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_REJECTED_BY_PACKER, {
                    reason: 'this packer rejects every message',
                }),
            );
        });
    });

    describe('complex scenarios', () => {
        /**
         *  [Par] ───────────────────────────▶ [Par]
         *   │                                 │
         *   ├── [Seq]                         ├── [Tx: A + B]
         *   │    ├── [A: 40%]                 └── [NonDivSeq]
         *   │    └── [B: 40%]                      ├── [Tx: C + D + E + G]
         *   ├── [NonDivSeq]                        └── [Tx: F]
         *   │    ├── [Par]
         *   │    │    ├── [C: 25%]
         *   │    │    └── [D: 25%]
         *   │    └── [Par]
         *   │         ├── [E: 25%]
         *   │         └── [F: 50%]
         *   └── [G: 25%]
         */
        it('can plan complex scenarios (1)', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const instructionA = instruction('A', txPercent(40));
            const instructionB = instruction('B', txPercent(40));
            const instructionC = instruction('C', txPercent(25));
            const instructionD = instruction('D', txPercent(25));
            const instructionE = instruction('E', txPercent(25));
            const instructionF = instruction('F', txPercent(50));
            const instructionG = instruction('G', txPercent(25));

            await expect(
                planner(
                    parallelInstructionPlan([
                        sequentialInstructionPlan([
                            singleInstructionPlan(instructionA),
                            singleInstructionPlan(instructionB),
                        ]),
                        nonDivisibleSequentialInstructionPlan([
                            parallelInstructionPlan([
                                singleInstructionPlan(instructionC),
                                singleInstructionPlan(instructionD),
                            ]),
                            parallelInstructionPlan([
                                singleInstructionPlan(instructionE),
                                singleInstructionPlan(instructionF),
                            ]),
                        ]),
                        singleInstructionPlan(instructionG),
                    ]),
                ),
            ).resolves.toEqual(
                parallelTransactionPlan([
                    singleTransactionPlan([instructionA, instructionB]),
                    nonDivisibleSequentialTransactionPlan([
                        singleTransactionPlan([instructionC, instructionD, instructionE, instructionG]),
                        singleTransactionPlan([instructionF]),
                    ]),
                ]),
            );
        });

        /**
         *  [Seq] ─────────────────────────────────▶ [Seq]
         *   │                                        │
         *   ├── [A: 20%]                             ├── [Tx: A + B + C + E(1, 40%)]
         *   ├── [NonDivSeq]                          ├── [Par]
         *   │    ├── [B: 20%]                        │    ├── [Tx: D + E(2, 50%)]
         *   │    └── [C: 20%]                        │    ├── [Tx: E(3, 100%)]
         *   ├── [Par]                                │    └── [Tx: E(4, 60%)]
         *   │    ├── [D: 50%]                        └── [Tx: F + G]
         *   │    └── [E(x, 250%)]
         *   ├── [F: 50%]
         *   └── [G: 50%]
         */
        it('can plan complex scenarios (2)', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, singleTransactionPlan, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });

            const instructionA = instruction('A', txPercent(20));
            const instructionB = instruction('B', txPercent(20));
            const instructionC = instruction('C', txPercent(20));
            const instructionD = instruction('D', txPercent(50));
            const messagePackerE = createMessagePackerInstructionPlan(txPercent(250));
            const instructionF = instruction('F', txPercent(50));
            const instructionG = instruction('G', txPercent(50));

            await expect(
                planner(
                    sequentialInstructionPlan([
                        singleInstructionPlan(instructionA),
                        nonDivisibleSequentialInstructionPlan([
                            singleInstructionPlan(instructionB),
                            singleInstructionPlan(instructionC),
                        ]),
                        parallelInstructionPlan([singleInstructionPlan(instructionD), messagePackerE]),
                        singleInstructionPlan(instructionF),
                        singleInstructionPlan(instructionG),
                    ]),
                ),
            ).resolves.toEqual(
                sequentialTransactionPlan([
                    singleTransactionPlan([
                        instructionA,
                        instructionB,
                        instructionC,
                        messagePackerE.get(0, txPercent(40) - 3),
                    ]),
                    parallelTransactionPlan([
                        singleTransactionPlan([instructionD, messagePackerE.get(txPercent(40) - 3, txPercent(50))]),
                        singleTransactionPlan([messagePackerE.get(txPercent(40) - 3 + txPercent(50), txPercent(100))]),
                        singleTransactionPlan([
                            messagePackerE.get(txPercent(40) - 3 + txPercent(50) + txPercent(100), txPercent(60) + 3),
                        ]),
                    ]),
                    singleTransactionPlan([instructionF, instructionG]),
                ]),
            );
        });
    });

    describe('freezability', () => {
        it('freezes single transaction plans', async () => {
            expect.assertions(1);
            const instruction = instructionFactory();
            const planner = createTransactionPlanner({ createTransactionMessage: createMockTransactionMessage });
            const plan = (await planner(singleInstructionPlan(instruction('A', 42)))) as SingleTransactionPlan;
            expect(plan).toBeFrozenObject();
        });

        it('freezes messages inside single transaction plans', async () => {
            expect.assertions(1);
            const instruction = instructionFactory();
            const planner = createTransactionPlanner({ createTransactionMessage: createMockTransactionMessage });
            const plan = (await planner(singleInstructionPlan(instruction('A', 42)))) as SingleTransactionPlan;
            expect(plan.message).toBeFrozenObject();
        });

        it('freezes sequential transaction plans', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const plan = (await planner(
                sequentialInstructionPlan([instruction('A', txPercent(100)), instruction('B', txPercent(100))]),
            )) as SequentialTransactionPlan;
            expect(plan).toBeFrozenObject();
        });

        it('freezes the children of sequential transaction plans', async () => {
            expect.assertions(2);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const plan = (await planner(
                sequentialInstructionPlan([instruction('A', txPercent(100)), instruction('B', txPercent(100))]),
            )) as SequentialTransactionPlan;
            expect(plan.plans[0]).toBeFrozenObject();
            expect(plan.plans[1]).toBeFrozenObject();
        });

        it('freezes non-divisible sequential transaction plans', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const plan = (await planner(
                nonDivisibleSequentialInstructionPlan([
                    instruction('A', txPercent(100)),
                    instruction('B', txPercent(100)),
                ]),
            )) as SequentialTransactionPlan & { divisible: false };
            expect(plan).toBeFrozenObject();
        });

        it('freezes the children of non-divisible sequential transaction plans', async () => {
            expect.assertions(2);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const plan = (await planner(
                nonDivisibleSequentialInstructionPlan([
                    instruction('A', txPercent(100)),
                    instruction('B', txPercent(100)),
                ]),
            )) as SequentialTransactionPlan & { divisible: false };
            expect(plan.plans[0]).toBeFrozenObject();
            expect(plan.plans[1]).toBeFrozenObject();
        });

        it('freezes parallel transaction plans', async () => {
            expect.assertions(1);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const plan = (await planner(
                parallelInstructionPlan([instruction('A', txPercent(100)), instruction('B', txPercent(100))]),
            )) as ParallelTransactionPlan;
            expect(plan).toBeFrozenObject();
        });

        it('freezes the children of parallel transaction plans', async () => {
            expect.assertions(2);
            const createTransactionMessage = createMockTransactionMessage;
            const { instruction, txPercent } = getHelpers(createTransactionMessage);
            const planner = createTransactionPlanner({ createTransactionMessage });
            const plan = (await planner(
                parallelInstructionPlan([instruction('A', txPercent(100)), instruction('B', txPercent(100))]),
            )) as ParallelTransactionPlan;
            expect(plan.plans[0]).toBeFrozenObject();
            expect(plan.plans[1]).toBeFrozenObject();
        });
    });

    describe('abort signals', () => {
        function runAndAbortPlanner(planner: TransactionPlanner, plan?: InstructionPlan): Promise<TransactionPlan> {
            const abortController = new AbortController();
            const promise = planner(plan ?? singleInstructionPlan(instructionFactory()('A', 42)), {
                abortSignal: abortController.signal,
            });
            abortController.abort();
            return promise;
        }

        it('can abort the planner should `createTransactionMessage` never resolve', async () => {
            expect.assertions(1);
            const foreverCreateMessage = jest.fn().mockReturnValue(FOREVER_PROMISE);
            const planner = createTransactionPlanner({ createTransactionMessage: foreverCreateMessage });

            const promise = runAndAbortPlanner(planner);
            await expect(promise).rejects.toThrow('aborted');
        });

        it('can abort the planner should `onTransactionMessageUpdated` never resolve', async () => {
            expect.assertions(1);
            const foreverOnMessageUpdated = jest.fn().mockReturnValue(FOREVER_PROMISE);
            const planner = createTransactionPlanner({
                createTransactionMessage: createMockTransactionMessage,
                onTransactionMessageUpdated: foreverOnMessageUpdated,
            });

            const promise = runAndAbortPlanner(planner);
            await expect(promise).rejects.toThrow('aborted');
        });

        it('does not continue execution after being aborted in `createTransactionMessage` function', async () => {
            expect.assertions(1);
            const foreverCreateMessage = jest.fn().mockReturnValue(FOREVER_PROMISE);
            const onMessageUpdated = jest.fn();
            const planner = createTransactionPlanner({
                createTransactionMessage: foreverCreateMessage,
                onTransactionMessageUpdated: onMessageUpdated,
            });

            await runAndAbortPlanner(planner).catch(() => {});
            expect(onMessageUpdated).not.toHaveBeenCalled();
        });

        it('does not continue execution after being aborted in `onTransactionMessageUpdated` function', async () => {
            expect.assertions(1);
            const createMessage = jest.fn();
            const foreverOnMessageUpdated = jest.fn().mockReturnValue(FOREVER_PROMISE);
            const planner = createTransactionPlanner({
                createTransactionMessage: createMessage,
                onTransactionMessageUpdated: foreverOnMessageUpdated,
            });

            await runAndAbortPlanner(planner).catch(() => {});
            expect(createMessage).toHaveBeenCalledTimes(1);
        });
    });
});
