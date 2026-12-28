import {
    isSolanaError,
    SOLANA_ERROR__INSTRUCTION_PLANS__EMPTY_INSTRUCTION_PLAN,
    SOLANA_ERROR__INSTRUCTION_PLANS__MAX_INSTRUCTIONS_PER_TRANSACTION_EXCEEDED,
    SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_CANNOT_ACCOMMODATE_PLAN,
    SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_INSTRUCTION_PLAN_KIND,
    SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_TRANSACTION_PLAN_KIND,
    SolanaError,
} from '@solana/errors';
import { getAbortablePromise } from '@solana/promises';
import {
    appendTransactionMessageInstructions,
    TransactionMessage,
    TransactionMessageWithFeePayer,
} from '@solana/transaction-messages';
import { getTransactionMessageSize, getTransactionMessageSizeLimit } from '@solana/transactions';

import {
    InstructionPlan,
    MessagePackerInstructionPlan,
    ParallelInstructionPlan,
    SequentialInstructionPlan,
    SingleInstructionPlan,
} from './instruction-plan';
import {
    assertMaxInstructionsPerTransaction,
    isMessagePackerErrorThatRequiresNewCandidate,
    resolveMaxInstructionsPerTransaction,
} from './message-packer-errors';
import {
    flattenTransactionPlan,
    nonDivisibleSequentialTransactionPlan,
    parallelTransactionPlan,
    sequentialTransactionPlan,
    SingleTransactionPlan,
    singleTransactionPlan,
    TransactionPlan,
} from './transaction-plan';

/**
 * Plans one or more transactions according to the provided instruction plan.
 *
 * @param instructionPlan - The instruction plan to be planned and executed.
 * @param config - Optional configuration object for the planning process.
 *
 * @see {@link InstructionPlan}
 * @see {@link TransactionPlan}
 */
export type TransactionPlanner = (
    instructionPlan: InstructionPlan,
    config?: {
        abortSignal?: AbortSignal;
        /**
         * Maximum number of instructions allowed in each planned transaction.
         *
         * Must be a positive integer no greater than `64` — the number of top-level instructions
         * the transaction format can encode. Larger values throw
         * {@link SOLANA_ERROR__INSTRUCTION_PLANS__INVALID_MAX_INSTRUCTIONS_PER_TRANSACTION}.
         * Defaults to 16.
         */
        maxInstructionsPerTransaction?: number;
    },
) => Promise<TransactionPlan>;

type Mutable<T> = { -readonly [P in keyof T]: T[P] };

type CreateTransactionMessage = (config?: {
    abortSignal?: AbortSignal;
}) =>
    | Promise<TransactionMessage & TransactionMessageWithFeePayer>
    | (TransactionMessage & TransactionMessageWithFeePayer);

type OnTransactionMessageUpdated = (
    transactionMessage: TransactionMessage & TransactionMessageWithFeePayer,
    config?: { abortSignal?: AbortSignal },
) =>
    | Promise<TransactionMessage & TransactionMessageWithFeePayer>
    | (TransactionMessage & TransactionMessageWithFeePayer);

/**
 * Configuration object for creating a new transaction planner.
 *
 * @see {@link createTransactionPlanner}
 */
export type TransactionPlannerConfig = {
    /** Called whenever a new transaction message is needed. */
    createTransactionMessage: CreateTransactionMessage;
    /**
     * Maximum number of instructions allowed in each planned transaction.
     *
     * This includes any instructions already present in messages returned by
     * `createTransactionMessage` and any instructions added by
     * `onTransactionMessageUpdated`.
     *
     * Must be a positive integer no greater than `64` — the number of top-level instructions
     * the transaction format can encode. Larger values throw
     * {@link SOLANA_ERROR__INSTRUCTION_PLANS__INVALID_MAX_INSTRUCTIONS_PER_TRANSACTION}.
     * Defaults to 16.
     */
    maxInstructionsPerTransaction?: number;
    /**
     * Called whenever a transaction message is updated — e.g. new instructions were added.
     * This function must return the updated transaction message back — even if no changes were made.
     *
     * Note that it may be called several times on the same message, including on candidate messages
     * that the planner later discards because they do not fit. It should therefore be idempotent,
     * e.g. only adding an instruction if the message does not already contain it.
     */
    onTransactionMessageUpdated?: OnTransactionMessageUpdated;
};

/**
 * Creates a new transaction planner based on the provided configuration.
 *
 * At the very least, the `createTransactionMessage` function must be provided.
 * This function is used to create new transaction messages whenever needed.
 *
 * Additionally, the `onTransactionMessageUpdated` function can be provided
 * to update transaction messages during the planning process. This function will
 * be called whenever a transaction message is updated, e.g. when new instructions
 * are added to a transaction message. It accepts the updated transaction message
 * and must return a transaction message back, even if no changes were made.
 *
 * You may also provide `maxInstructionsPerTransaction` to limit the number of
 * instructions in each planned transaction message. This limit includes any
 * instructions already present in messages returned by `createTransactionMessage`
 * and any instructions added by `onTransactionMessageUpdated`. It must be a positive
 * integer no greater than the hard limit of `64` instructions per transaction; larger
 * values throw. Defaults to 16.
 *
 * @example
 * ```ts
 * const transactionPlanner = createTransactionPlanner({
 *   createTransactionMessage: () => pipe(
 *     createTransactionMessage({ version: 0 }),
 *     message => setTransactionMessageFeePayerSigner(mySigner, message),
 *   )
 * });
 * ```
 *
 * @see {@link TransactionPlannerConfig}
 */
export function createTransactionPlanner(config: TransactionPlannerConfig): TransactionPlanner {
    return async (instructionPlan, { abortSignal, maxInstructionsPerTransaction } = {}): Promise<TransactionPlan> => {
        // Reject up front any configured maximum the transaction format could never satisfy, rather
        // than discovering it mid-plan when a message fails to compile.
        const resolvedMaxInstructionsPerTransaction = resolveMaxInstructionsPerTransaction(
            maxInstructionsPerTransaction ?? config.maxInstructionsPerTransaction,
        );
        const plan = await traverse(instructionPlan, {
            abortSignal,
            createTransactionMessage: config.createTransactionMessage,
            maxInstructionsPerTransaction: resolvedMaxInstructionsPerTransaction,
            onTransactionMessageUpdated: config.onTransactionMessageUpdated ?? (msg => msg),
            parent: null,
            parentCandidates: [],
        });

        if (!plan) {
            throw new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__EMPTY_INSTRUCTION_PLAN);
        }

        return freezeTransactionPlan(plan);
    };
}

type MutableTransactionPlan = Mutable<TransactionPlan>;
type MutableSingleTransactionPlan = Mutable<SingleTransactionPlan>;

type TraverseContext = {
    abortSignal?: AbortSignal;
    createTransactionMessage: CreateTransactionMessage;
    maxInstructionsPerTransaction: number;
    onTransactionMessageUpdated: OnTransactionMessageUpdated;
    parent: InstructionPlan | null;
    parentCandidates: MutableSingleTransactionPlan[];
};

async function traverse(
    instructionPlan: InstructionPlan,
    context: TraverseContext,
): Promise<MutableTransactionPlan | null> {
    context.abortSignal?.throwIfAborted();
    const kind = instructionPlan.kind;
    switch (kind) {
        case 'sequential':
            return await traverseSequential(instructionPlan, context);
        case 'parallel':
            return await traverseParallel(instructionPlan, context);
        case 'single':
            return await traverseSingle(instructionPlan, context);
        case 'messagePacker':
            return await traverseMessagePacker(instructionPlan, context);
        default:
            instructionPlan satisfies never;
            throw new SolanaError(SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_INSTRUCTION_PLAN_KIND, { kind });
    }
}

async function traverseSequential(
    instructionPlan: SequentialInstructionPlan,
    context: TraverseContext,
): Promise<MutableTransactionPlan | null> {
    let candidate: MutableSingleTransactionPlan | null = null;

    // Check if the sequential plan must fit entirely in its parent candidates
    // due to constraints like being inside a parallel plan or not being divisible.
    const mustEntirelyFitInParentCandidate =
        context.parent && (context.parent.kind === 'parallel' || !instructionPlan.divisible);

    // If so, try to fit the entire plan inside one of the parent candidates.
    if (mustEntirelyFitInParentCandidate) {
        const candidate = await selectAndMutateCandidate(context.parentCandidates, message =>
            updateMessage(context, message, fitEntirePlanInsideMessage(context, instructionPlan, message)),
        );
        // If that's possible, we the candidate is mutated and we can return null.
        // Otherwise, we proceed with the normal traversal and no parent candidate.
        if (candidate) {
            return null;
        }
    } else {
        // Otherwise, we can use the first parent candidate, if any,
        // since we know it must be a divisible sequential plan.
        candidate = context.parentCandidates.length > 0 ? context.parentCandidates[0] : null;
    }

    const transactionPlans: TransactionPlan[] = [];
    for (const plan of instructionPlan.plans) {
        const transactionPlan = await traverse(plan, {
            ...context,
            parent: instructionPlan,
            parentCandidates: candidate ? [candidate] : [],
        });
        if (transactionPlan) {
            candidate = getSequentialCandidate(transactionPlan);
            const newPlans =
                transactionPlan.kind === 'sequential' && (transactionPlan.divisible || !instructionPlan.divisible)
                    ? transactionPlan.plans
                    : [transactionPlan];
            transactionPlans.push(...newPlans);
        }
    }

    // Wrap in a sequential plan or simplify.
    if (transactionPlans.length === 1) {
        return transactionPlans[0];
    }
    if (transactionPlans.length === 0) {
        return null;
    }
    return {
        divisible: instructionPlan.divisible,
        kind: 'sequential',
        planType: 'transactionPlan',
        plans: transactionPlans,
    };
}

async function traverseParallel(
    instructionPlan: ParallelInstructionPlan,
    context: TraverseContext,
): Promise<MutableTransactionPlan | null> {
    const candidates: MutableSingleTransactionPlan[] = [...context.parentCandidates];
    const transactionPlans: TransactionPlan[] = [];

    // Reorder children so message packer plans are last.
    const sortedChildren = Array.from(instructionPlan.plans).sort(
        (a, b) => Number(a.kind === 'messagePacker') - Number(b.kind === 'messagePacker'),
    );

    for (const plan of sortedChildren) {
        const transactionPlan = await traverse(plan, {
            ...context,
            parent: instructionPlan,
            parentCandidates: candidates,
        });
        if (transactionPlan) {
            candidates.push(...getParallelCandidates(transactionPlan));
            const newPlans = transactionPlan.kind === 'parallel' ? transactionPlan.plans : [transactionPlan];
            transactionPlans.push(...newPlans);
        }
    }

    // Wrap in a parallel plan or simplify.
    if (transactionPlans.length === 1) {
        return transactionPlans[0];
    }
    if (transactionPlans.length === 0) {
        return null;
    }
    return { kind: 'parallel', planType: 'transactionPlan', plans: transactionPlans };
}

async function traverseSingle(
    instructionPlan: SingleInstructionPlan,
    context: TraverseContext,
): Promise<MutableTransactionPlan | null> {
    const appendInstruction = (message: TransactionMessage & TransactionMessageWithFeePayer) =>
        updateMessage(context, message, appendTransactionMessageInstructions([instructionPlan.instruction], message));
    const candidate = await selectAndMutateCandidate(context.parentCandidates, appendInstruction);
    if (candidate) {
        return null;
    }
    const message = await createNewMessage(context, appendInstruction);
    return { kind: 'single', message, planType: 'transactionPlan' };
}

async function traverseMessagePacker(
    instructionPlan: MessagePackerInstructionPlan,
    context: TraverseContext,
): Promise<MutableTransactionPlan | null> {
    const messagePacker = createRewindableMessagePacker(context, instructionPlan);
    const transactionPlans: SingleTransactionPlan[] = [];
    const candidates = [...context.parentCandidates];

    while (!messagePacker.done()) {
        const candidate = await selectAndMutateCandidate(candidates, messagePacker.packMessage);
        if (!candidate) {
            const message = await createNewMessage(context, messagePacker.packMessage);
            const newPlan: MutableSingleTransactionPlan = { kind: 'single', message, planType: 'transactionPlan' };
            transactionPlans.push(newPlan);
            if (context.parent?.kind !== 'parallel') {
                candidates.splice(0, candidates.length, newPlan);
            }
        }
    }

    if (transactionPlans.length === 1) {
        return transactionPlans[0];
    }
    if (transactionPlans.length === 0) {
        return null;
    }
    if (context.parent?.kind === 'parallel') {
        return { kind: 'parallel', planType: 'transactionPlan', plans: transactionPlans };
    }
    return {
        divisible: context.parent?.kind === 'sequential' ? context.parent.divisible : true,
        kind: 'sequential',
        planType: 'transactionPlan',
        plans: transactionPlans,
    };
}

type MessagePackerConfig = { maxInstructions: number; reservedBytes?: number };

/**
 * Wraps a message packer so that instructions are only consumed when the message they were packed
 * into is accepted. Since message packers cannot go back, a rejected message is undone by replaying
 * the accepted ones on a new message packer. It is then packed again, leaving enough room for what
 * `onTransactionMessageUpdated` adds.
 */
function createRewindableMessagePacker(context: UpdateMessageContext, instructionPlan: MessagePackerInstructionPlan) {
    const acceptedPacks: {
        config: MessagePackerConfig;
        message: TransactionMessage & TransactionMessageWithFeePayer;
    }[] = [];
    const defaultConfig: MessagePackerConfig = { maxInstructions: context.maxInstructionsPerTransaction };
    let latestConfig = defaultConfig;
    let messagePacker = instructionPlan.getMessagePacker();

    const packMessage = async (
        message: TransactionMessage & TransactionMessageWithFeePayer,
        config: MessagePackerConfig,
        previousSize = Infinity,
    ): Promise<TransactionMessage & TransactionMessageWithFeePayer> => {
        const packedMessage = messagePacker.packMessageToCapacity(message, config);
        try {
            const updatedMessage = await updateMessage(context, message, packedMessage);
            acceptedPacks.push({ config, message });
            latestConfig = config;
            return updatedMessage;
        } catch (error) {
            messagePacker = instructionPlan.getMessagePacker();
            acceptedPacks.forEach(({ config, message }) => messagePacker.packMessageToCapacity(message, config));

            const nextConfig = getConfigWithMoreRoom(config, packedMessage, error);
            const size = getTransactionMessageSize(packedMessage);
            // Stop when packing with more room no longer makes the message smaller.
            if (!nextConfig || size >= previousSize) {
                throw error;
            }
            try {
                return await packMessage(message, nextConfig, size);
            } catch (retryError) {
                throw isMessagePackerErrorThatRequiresNewCandidate(retryError) ? error : retryError;
            }
        }
    };

    return {
        done: () => messagePacker.done(),
        // Start with the room the latest message needed, as the next one is likely to need it too.
        packMessage: async (message: TransactionMessage & TransactionMessageWithFeePayer) => {
            try {
                return await packMessage(message, latestConfig);
            } catch (error) {
                if (latestConfig === defaultConfig || !isMessagePackerErrorThatRequiresNewCandidate(error)) {
                    throw error;
                }
                return await packMessage(message, defaultConfig);
            }
        },
    };
}

function getConfigWithMoreRoom(
    config: MessagePackerConfig,
    packedMessage: TransactionMessage & TransactionMessageWithFeePayer,
    error: unknown,
): MessagePackerConfig | null {
    if (isSolanaError(error, SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_CANNOT_ACCOMMODATE_PLAN)) {
        const { numBytesRequired, numFreeBytes } = error.context;
        const unusedBytes = getTransactionMessageSizeLimit(packedMessage) - getTransactionMessageSize(packedMessage);
        return { ...config, reservedBytes: unusedBytes + numBytesRequired - numFreeBytes };
    }
    if (isSolanaError(error, SOLANA_ERROR__INSTRUCTION_PLANS__MAX_INSTRUCTIONS_PER_TRANSACTION_EXCEEDED)) {
        const { maxInstructions, numInstructions } = error.context;
        const nextMaxInstructions = packedMessage.instructions.length - (numInstructions - maxInstructions);
        return nextMaxInstructions > 0 ? { ...config, maxInstructions: nextMaxInstructions } : null;
    }
    return null;
}

function getSequentialCandidate(latestPlan: MutableTransactionPlan): MutableSingleTransactionPlan | null {
    if (latestPlan.kind === 'single') {
        return latestPlan;
    }
    if (latestPlan.kind === 'sequential' && latestPlan.plans.length > 0) {
        return getSequentialCandidate(latestPlan.plans[latestPlan.plans.length - 1]);
    }
    return null;
}

function getParallelCandidates(latestPlan: TransactionPlan): MutableSingleTransactionPlan[] {
    return flattenTransactionPlan(latestPlan);
}

type GetUpdatedMessage = (
    message: TransactionMessage & TransactionMessageWithFeePayer,
) => Promise<TransactionMessage & TransactionMessageWithFeePayer>;

async function selectAndMutateCandidate(
    candidates: MutableSingleTransactionPlan[],
    getUpdatedMessage: GetUpdatedMessage,
): Promise<MutableSingleTransactionPlan | null> {
    for (const candidate of candidates) {
        try {
            candidate.message = await getUpdatedMessage(candidate.message);
            return candidate;
        } catch (error) {
            if (!isMessagePackerErrorThatRequiresNewCandidate(error)) {
                throw error;
            }
            // Try the next candidate.
        }
    }
    return null;
}

async function createNewMessage(
    context: Pick<TraverseContext, 'abortSignal' | 'createTransactionMessage'>,
    getUpdatedMessage: GetUpdatedMessage,
): Promise<TransactionMessage & TransactionMessageWithFeePayer> {
    const newMessage = await getAbortablePromise(
        Promise.resolve(context.createTransactionMessage({ abortSignal: context.abortSignal })),
        context.abortSignal,
    );
    return await getUpdatedMessage(newMessage);
}

type UpdateMessageContext = Pick<
    TraverseContext,
    'abortSignal' | 'maxInstructionsPerTransaction' | 'onTransactionMessageUpdated'
>;

async function updateMessage(
    context: UpdateMessageContext,
    originalMessage: TransactionMessage & TransactionMessageWithFeePayer,
    message: TransactionMessage & TransactionMessageWithFeePayer,
): Promise<TransactionMessage & TransactionMessageWithFeePayer> {
    const updatedMessage = await getAbortablePromise(
        Promise.resolve(context.onTransactionMessageUpdated(message, { abortSignal: context.abortSignal })),
        context.abortSignal,
    );
    const updatedMessageSize = getTransactionMessageSize(updatedMessage);
    if (updatedMessageSize > getTransactionMessageSizeLimit(updatedMessage)) {
        const originalMessageSize = getTransactionMessageSize(originalMessage);
        throw new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_CANNOT_ACCOMMODATE_PLAN, {
            numBytesRequired: updatedMessageSize - originalMessageSize,
            numFreeBytes: getTransactionMessageSizeLimit(originalMessage) - originalMessageSize,
        });
    }
    assertMaxInstructionsPerTransaction(updatedMessage.instructions.length, context.maxInstructionsPerTransaction);
    return updatedMessage;
}

function freezeTransactionPlan(plan: MutableTransactionPlan): TransactionPlan {
    const kind = plan.kind;
    switch (kind) {
        case 'single':
            return singleTransactionPlan(plan.message);
        case 'sequential':
            return plan.divisible
                ? sequentialTransactionPlan(plan.plans.map(freezeTransactionPlan))
                : nonDivisibleSequentialTransactionPlan(plan.plans.map(freezeTransactionPlan));
        case 'parallel':
            return parallelTransactionPlan(plan.plans.map(freezeTransactionPlan));
        default:
            plan satisfies never;
            throw new SolanaError(SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_TRANSACTION_PLAN_KIND, { kind });
    }
}

function fitEntirePlanInsideMessage(
    context: Pick<TraverseContext, 'maxInstructionsPerTransaction'>,
    instructionPlan: InstructionPlan,
    message: TransactionMessage & TransactionMessageWithFeePayer,
): TransactionMessage & TransactionMessageWithFeePayer {
    let newMessage: TransactionMessage & TransactionMessageWithFeePayer = message;

    const kind = instructionPlan.kind;
    switch (kind) {
        case 'sequential':
        case 'parallel':
            for (const plan of instructionPlan.plans) {
                newMessage = fitEntirePlanInsideMessage(context, plan, newMessage);
            }
            return newMessage;
        case 'single':
            newMessage = appendTransactionMessageInstructions([instructionPlan.instruction], message);
            // eslint-disable-next-line no-case-declarations
            const newMessageSize = getTransactionMessageSize(newMessage);
            if (newMessageSize > getTransactionMessageSizeLimit(newMessage)) {
                const baseMessageSize = getTransactionMessageSize(message);
                throw new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_CANNOT_ACCOMMODATE_PLAN, {
                    numBytesRequired: newMessageSize - baseMessageSize,
                    numFreeBytes: getTransactionMessageSizeLimit(message) - baseMessageSize,
                });
            }
            assertMaxInstructionsPerTransaction(newMessage.instructions.length, context.maxInstructionsPerTransaction);
            return newMessage;
        case 'messagePacker':
            // eslint-disable-next-line no-case-declarations
            const messagePacker = instructionPlan.getMessagePacker();
            while (!messagePacker.done()) {
                newMessage = messagePacker.packMessageToCapacity(newMessage, {
                    maxInstructions: context.maxInstructionsPerTransaction,
                });
                assertMaxInstructionsPerTransaction(
                    newMessage.instructions.length,
                    context.maxInstructionsPerTransaction,
                );
            }
            return newMessage;
        default:
            instructionPlan satisfies never;
            throw new SolanaError(SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_INSTRUCTION_PLAN_KIND, { kind });
    }
}
