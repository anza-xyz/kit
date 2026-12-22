import type { Address } from '@solana/addresses';
import type { Brand } from '@solana/nominal-types';

import type { Blockhash } from './blockhash';
import type { Base58EncodedBytes, Base58EncodedDataResponse, Base64EncodedDataResponse } from './encoded-bytes';
import type { Lamports } from './lamports';
import type { TokenBalance } from './token-balance';
import type { TransactionError } from './transaction-error';
import type { SignedLamports } from './typed-numbers';

type TransactionVersion = 'legacy' | 0 | 1 | 2;

/**
 * The lookup ID of a transaction: 64 lowercase hex characters encoding the BLAKE3 hash of
 * `solana-tx-message-v1` followed by the transaction's message bytes for v2 transactions
 * (SIMD-0759), or 128 lowercase hex characters encoding the first signature for pre-v2
 * transactions in Agave's hex transaction ID format.
 *
 * It is returned by RPC methods such as `sendTransaction`, `getSignaturesForAddress`,
 * `getTransaction` (`transactionId`), `getBlock` (`transactionDetails: 'ids'` and full
 * `transactionId`), and `logsNotifications`, and is accepted wherever the RPC accepts a
 * transaction signature. It is not a `Signature`, so `isSignature` and `assertIsSignature` reject
 * it.
 *
 * This follows the transaction ID prototype in the reference implementation of SIMD-0759, which
 * may still change.
 */
export type TransactionId = Brand<string, 'TransactionId'>;

/**
 * Structured Ed25519 signature entry returned in JSON RPC responses for v2 transactions.
 */
export type Ed25519TransactionSignature = Readonly<{
    scheme: 'ed25519';
    /** Lowercase hex-encoded 64-byte Ed25519 signature */
    signature: string;
}>;

/**
 * Structured ML-DSA-44 post-quantum signature entry returned in JSON RPC responses for v2
 * transactions.
 */
export type MlDsa44TransactionSignature = Readonly<{
    /** PDA derivation bump used to derive the signer's on-chain address from its public key */
    bump: number;
    /** Lowercase hex-encoded 1,312-byte ML-DSA-44 public key */
    publicKey: string;
    scheme: 'mlDsa44';
    /** Lowercase hex-encoded 2,420-byte ML-DSA-44 signature */
    signature: string;
}>;

/**
 * Structured signature entry returned in JSON RPC responses for v2 transactions.
 */
export type StructuredTransactionSignature = Ed25519TransactionSignature | MlDsa44TransactionSignature;

/**
 * A signature entry in a JSON RPC transaction response: a base-58 string for pre-v2 transactions,
 * or a {@link StructuredTransactionSignature} object for v2 transactions.
 */
export type TransactionSignature = Base58EncodedBytes | StructuredTransactionSignature;

type AddressTableLookup = Readonly<{
    /** Address of the address lookup table account. */
    accountKey: Address;
    /** Indexes of accounts in a lookup table to load as read-only. */
    readonlyIndexes: readonly number[];
    /** Indexes of accounts in a lookup table to load as writable. */
    writableIndexes: readonly number[];
}>;

type InstructionWithStackHeight = Readonly<{
    /**
     * A number indicating the height at which this instruction was called with respect to the
     * bottom of the call stack denoted by `1` or `null`.
     *
     * For instance, an instruction explicitly declared in the transaction message will have a `1`
     * or `null` height, the first instruction that it calls using a cross-program invocation (CPI)
     * will have a height of 2, an instruction called by that instruction using a CPI will have a
     * depth of 3, and so on.
     */
    stackHeight: number; // FIXME(https://github.com/anza-xyz/agave/issues/5732) Should be `1` instead of `null` at base of stack
}>;

type InstructionWithData = Readonly<{
    /** The input to the invoked program */
    data: Base58EncodedBytes;
}>;

type ParsedTransactionInstruction = Partial<InstructionWithStackHeight> &
    Readonly<{
        /** The output of the program's instruction parser */
        parsed: {
            /** The instruction, as interpreted the program's instruction parser. */
            info?: object;
            /**
             * A label that indicates the type of the instruction, as determined by the program's
             * instruction parser.
             */
            type: string;
        };
        /** The name of the program. */
        program: string;
        /** The address of the program */
        programId: Address;
    }>;

type PartiallyDecodedTransactionInstruction = InstructionWithData &
    Partial<InstructionWithStackHeight> &
    Readonly<{
        /** An ordered list of addresses belonging to the accounts loaded by this instruction */
        accounts: readonly Address[];
        /** The address of the program to invoke */
        programId: Address;
    }>;

type ReturnData = {
    /** A tuple whose first element is the bytes of the return data as a base64-encoded string. */
    data: Base64EncodedDataResponse;
    /** The address of the program that generated the return data */
    programId: Address;
};

type TransactionInstruction = InstructionWithData &
    Partial<InstructionWithStackHeight> &
    Readonly<{
        /**
         * An ordered list of indices that indicate which accounts in the transaction message's
         * accounts list are loaded by this instruction.
         */
        accounts: readonly number[];
        /**
         * The index of the address in the transaction message's accounts list associated with the
         * program to invoke.
         */
        programIdIndex: number;
    }>;

/**
 * The compute budget a version 1 transaction message declares inline, in place of the
 * `ComputeBudget` program instructions used by legacy and version 0 transaction messages.
 */
export type TransactionConfig = Readonly<{
    /**
     * The maximum number of compute units the transaction may consume, or `null` if the transaction
     * did not request one.
     *
     * A version 1 transaction that requests no compute unit limit is budgeted zero compute units.
     */
    computeUnitLimit: number | null;
    /**
     * The heap frame size in bytes requested for the transaction's execution, or `null` if the
     * transaction did not request one, in which case the runtime allocated the default 32,768 bytes.
     */
    heapSize: number | null;
    /**
     * The maximum size in bytes of account data the transaction may load, or `null` if the
     * transaction did not request one, in which case it was budgeted zero bytes.
     */
    loadedAccountsDataSizeLimit: number | null;
    /**
     * The total priority fee in {@link Lamports} the transaction paid for prioritization, or `null`
     * if the transaction paid none.
     */
    priorityFee: Lamports | null;
}>;

type TransactionMessageBase = Readonly<{
    header: {
        /**
         * The number of read-only accounts in the static accounts list that must sign this
         * transaction.
         *
         * Subtracting this number from `numRequiredSignatures` yields the index of the first
         * read-only signer account in the static accounts list.
         */
        numReadonlySignedAccounts: number;
        /**
         * The number of accounts in the static accounts list that are neither writable nor signers.
         *
         * Adding this number to `numRequiredSignatures` yields the index of the first read-only
         * non-signer account in the static accounts list.
         */
        numReadonlyUnsignedAccounts: number;
        /**
         * The number of accounts in the static accounts list that must sign this transaction.
         *
         * Subtracting `numReadonlySignedAccounts` from this number yields the number of writable
         * signer accounts in the static accounts list. Writable signer accounts always begin at
         * index zero in the static accounts list.
         *
         * This number itself is the index of the first non-signer account in the static accounts
         * list.
         */
        numRequiredSignatures: number;
    };
    /**
     * For transactions whose lifetime is specified by a recent blockhash, this is that blockhash,
     * and for transactions whose lifetime is specified by a durable nonce, this is the nonce value.
     */
    recentBlockhash: Blockhash;
    /**
     * The compute budget declared by a version 1 transaction message.
     *
     * Omitted for legacy and version 0 transaction messages, which express their compute budget
     * through `ComputeBudget` program instructions instead.
     */
    transactionConfig?: TransactionConfig;
}>;

type TransactionParsedAccountBase = Readonly<{
    /** The address of the account */
    pubkey: Address;
    /** Whether this account is required to sign the transaction that it's a part of */
    signer: boolean;
    /** Whether this account must be loaded with a write-lock */
    writable: boolean;
}>;

type TransactionParsedAccountLegacy = Readonly<{
    /** Indicates that the account was statically declared in the transaction message */
    source: 'transaction';
}> &
    TransactionParsedAccountBase;

type TransactionParsedAccountVersioned = Readonly<{
    /**
     * Indicates whether the account was statically declared in the transaction message or loaded
     * from an address lookup table.
     */
    source: 'lookupTable' | 'transaction';
}> &
    TransactionParsedAccountBase;

// Types for `accounts` transactionDetails

// Only a partial version of the `TransactionMetaBase` type for when
// `transactionDetails: 'accounts'` is provided.
type TransactionForAccountsMetaBase = Readonly<{
    /** Error if transaction failed, `null` if transaction succeeded. */
    err: TransactionError | null;
    /** The fee this transaction was charged, in {@link Lamports} */
    fee: Lamports;
    /** Account balances after the transaction was processed */
    postBalances: readonly Lamports[];
    /**
     * List of token balances from after the transaction was processed or omitted if token balance
     * recording was not yet enabled during this transaction
     */
    postTokenBalances?: readonly TokenBalance[];
    /** Account balances from before the transaction was processed */
    preBalances: readonly Lamports[];
    /**
     * List of token balances from before the transaction was processed or omitted if token balance
     * recording was not yet enabled during this transaction
     */
    preTokenBalances?: readonly TokenBalance[];
    /**
     * Transaction-level rewards, or `null` if unavailable. Omitted when the block was requested
     * with `rewards: false`.
     */
    rewards?: readonly Reward[] | null;
    /** @deprecated */
    status: TransactionStatus;
}>;

type TransactionWithSignatures<TMaxSupportedTransactionVersion extends TransactionVersion | void = void> = Readonly<{
    /**
     * An ordered list of signatures belonging to the accounts required to sign this transaction.
     *
     * For pre-v2 transactions, each signature is a base-58 encoded Ed25519 signature. For v2
     * transactions, each entry is a {@link StructuredTransactionSignature} object carrying the
     * signature scheme and lowercase hex signature bytes.
     */
    signatures: readonly (2 extends TMaxSupportedTransactionVersion ? TransactionSignature : Base58EncodedBytes)[];
}>;

// Accounts

export type TransactionForAccounts<TMaxSupportedTransactionVersion extends TransactionVersion | void> =
    TMaxSupportedTransactionVersion extends void
        ? Readonly<{
              /** Transaction partial meta */
              meta: TransactionForAccountsMetaBase | null;
              /** Partial transactions */
              transaction: Readonly<{
                  /** Parsed accounts */
                  accountKeys: readonly TransactionParsedAccountLegacy[];
              }> &
                  TransactionWithSignatures;
          }>
        : Readonly<{
              /** Transaction partial meta */
              meta: TransactionForAccountsMetaBase | null;
              /** Partial transactions */
              transaction: Readonly<{
                  /** Parsed accounts */
                  accountKeys: readonly TransactionParsedAccountVersioned[];
              }> &
                  TransactionWithSignatures<TMaxSupportedTransactionVersion>;
              /** The transaction version */
              version: TransactionVersion;
          }>;

// Types for `full` transactionDetails

type TransactionForFullMetaBase = Readonly<{
    /** Number of compute units consumed by the transaction */
    computeUnitsConsumed?: bigint;
    /** Total cost-model units charged, when reported by the node. */
    costUnits?: bigint;
    /**
     * The number of bytes of all accounts loaded by this transaction, as measured during
     * execution, when reported by the validator.
     */
    loadedAccountsDataSize?: number;
    /** String log messages or `null` if log message recording was not enabled during this transaction */
    logMessages: readonly string[] | null;
    /** The most-recent return data generated by an instruction in the transaction */
    returnData?: ReturnData;
    /** Transaction-level rewards */
    rewards: readonly Reward[] | null;
}> &
    TransactionForAccountsMetaBase;

export type TransactionForFullMetaInnerInstructionsUnparsed = Readonly<{
    /** A list of instructions called by programs via cross-program invocation (CPI) */
    innerInstructions: readonly Readonly<{
        /** The index of the instruction in the transaction */
        index: number;
        /** The instructions */
        instructions: readonly TransactionInstruction[];
    }>[];
}>;

export type TransactionForFullMetaInnerInstructionsParsed = Readonly<{
    /** A list of instructions called by programs via cross-program invocation (CPI) */
    innerInstructions: readonly Readonly<{
        /** The index of the instruction in the transaction */
        index: number;
        /** The instructions */
        instructions: readonly (ParsedTransactionInstruction | PartiallyDecodedTransactionInstruction)[];
    }>[];
}>;

// According to the RPC docs: "Transaction addresses loaded from address lookup tables.
// Undefined if maxSupportedTransactionVersion is not set in request params, or if jsonParsed
// encoding is set in request params."
type TransactionForFullMetaLoadedAddresses = Readonly<{
    /** Addresses loaded from lookup tables */
    loadedAddresses: {
        /** Ordered list of base-58 encoded addresses for read-only accounts */
        readonly: readonly Address[];
        /** Ordered list of base-58 encoded addresses for writable accounts */
        writable: readonly Address[];
    };
}>;

type TransactionForFullTransactionAddressTableLookups = Readonly<{
    message: {
        /** A list of address tables and the accounts that this transaction loads from them */
        addressTableLookups?: readonly AddressTableLookup[] | null;
    };
}>;

// Base58

export type TransactionForFullBase58<TMaxSupportedTransactionVersion extends TransactionVersion | void> =
    TMaxSupportedTransactionVersion extends void
        ? Readonly<{
              /** Transaction meta */
              meta: (TransactionForFullMetaBase & TransactionForFullMetaInnerInstructionsUnparsed) | null;
              /** Partial transactions */
              transaction: Base58EncodedDataResponse;
              /** Lowercase hex RPC lookup key for this transaction, when reported by the node. */
              transactionId?: TransactionId;
          }>
        : Readonly<{
              /** Transaction meta */
              meta:
                  | (TransactionForFullMetaBase &
                        TransactionForFullMetaInnerInstructionsUnparsed &
                        TransactionForFullMetaLoadedAddresses)
                  | null;
              /** Partial transactions */
              transaction: Base58EncodedDataResponse;
              /** Lowercase hex RPC lookup key for this transaction, when reported by the node. */
              transactionId?: TransactionId;
              /** The transaction version */
              version: TransactionVersion;
          }>;

// Base64

export type TransactionForFullBase64<TMaxSupportedTransactionVersion extends TransactionVersion | void> =
    TMaxSupportedTransactionVersion extends void
        ? Readonly<{
              /** Transaction meta */
              meta: (TransactionForFullMetaBase & TransactionForFullMetaInnerInstructionsUnparsed) | null;
              /** Partial transactions */
              transaction: Base64EncodedDataResponse;
              /** Lowercase hex RPC lookup key for this transaction, when reported by the node. */
              transactionId?: TransactionId;
          }>
        : Readonly<{
              /** Transaction meta */
              meta:
                  | (TransactionForFullMetaBase &
                        TransactionForFullMetaInnerInstructionsUnparsed &
                        TransactionForFullMetaLoadedAddresses)
                  | null;
              /** Partial transactions */
              transaction: Base64EncodedDataResponse;
              /** Lowercase hex RPC lookup key for this transaction, when reported by the node. */
              transactionId?: TransactionId;
              /** The transaction version */
              version: TransactionVersion;
          }>;

// JsonParsed

type TransactionForFullTransactionJsonParsedBase<
    TMaxSupportedTransactionVersion extends TransactionVersion | void = void,
> = Readonly<{
    message: Readonly<{
        instructions: readonly (ParsedTransactionInstruction | PartiallyDecodedTransactionInstruction)[];
    }> &
        TransactionMessageBase;
}> &
    TransactionWithSignatures<TMaxSupportedTransactionVersion>;

export type TransactionForFullJsonParsed<TMaxSupportedTransactionVersion extends TransactionVersion | void> =
    TMaxSupportedTransactionVersion extends void
        ? Readonly<{
              meta: (TransactionForFullMetaBase & TransactionForFullMetaInnerInstructionsParsed) | null;
              transaction: TransactionForFullTransactionJsonParsedBase & {
                  message: Readonly<{
                      /** Parsed accounts */
                      accountKeys: readonly TransactionParsedAccountLegacy[];
                  }>;
              };
              /** Lowercase hex RPC lookup key for this transaction, when reported by the node. */
              transactionId?: TransactionId;
          }>
        : Readonly<{
              meta:
                  | (TransactionForFullMetaBase &
                        TransactionForFullMetaInnerInstructionsParsed &
                        TransactionForFullMetaLoadedAddresses)
                  | null;
              transaction: TransactionForFullTransactionAddressTableLookups &
                  TransactionForFullTransactionJsonParsedBase<TMaxSupportedTransactionVersion> & {
                      message: Readonly<{
                          /** Parsed accounts */
                          accountKeys: readonly TransactionParsedAccountLegacy[];
                      }>;
                  };
              /** Lowercase hex RPC lookup key for this transaction, when reported by the node. */
              transactionId?: TransactionId;
              version: TransactionVersion;
          }>;

// Json

type TransactionForFullTransactionJsonBase<TMaxSupportedTransactionVersion extends TransactionVersion | void = void> =
    Readonly<{
        message: Readonly<{
            /** An ordered list of addresses belonging to the accounts loaded by this transaction */
            accountKeys: readonly Address[];
            instructions: readonly TransactionInstruction[];
        }> &
            TransactionMessageBase;
    }> &
        TransactionWithSignatures<TMaxSupportedTransactionVersion>;

export type TransactionForFullJson<TMaxSupportedTransactionVersion extends TransactionVersion | void> =
    TMaxSupportedTransactionVersion extends void
        ? Readonly<{
              meta: (TransactionForFullMetaBase & TransactionForFullMetaInnerInstructionsUnparsed) | null;
              transaction: TransactionForFullTransactionJsonBase;
              /** Lowercase hex RPC lookup key for this transaction, when reported by the node. */
              transactionId?: TransactionId;
          }>
        : Readonly<{
              meta:
                  | (TransactionForFullMetaBase &
                        TransactionForFullMetaInnerInstructionsUnparsed &
                        TransactionForFullMetaLoadedAddresses)
                  | null;
              transaction: TransactionForFullTransactionAddressTableLookups &
                  TransactionForFullTransactionJsonBase<TMaxSupportedTransactionVersion>;
              /** Lowercase hex RPC lookup key for this transaction, when reported by the node. */
              transactionId?: TransactionId;
              version: TransactionVersion;
          }>;

type RewardBase = Readonly<{
    /** The number of reward {@link Lamports} credited or debited to the account */
    lamports: SignedLamports;
    /** The account balance in {@link Lamports} after the reward was applied */
    postBalance: Lamports;
    /** The address of the account that received the reward */
    pubkey: Address;
}>;

export type Reward =
    | (Readonly<{
          /** Fee and rent rewards carry no commission, so this is `null` when present. */
          commission?: null;
          /** The type of reward */
          rewardType: 'Fee' | 'Rent';
      }> &
          RewardBase)
    // Commission is set only for voting and staking rewards
    | (Readonly<{
          /** The vote account commission when the reward was credited */
          commission: number;
          /**
           * The vote account commission in basis points when the reward was credited (SIMD-0291).
           * Absent when the RPC does not set it.
           */
          commissionBps?: number;
          /** The type of reward */
          rewardType: 'Staking' | 'Voting';
      }> &
          RewardBase);

/** @deprecated */
export type TransactionStatus = { Err: TransactionError } | { Ok: null };
