/**
 * To add a new error, follow the instructions at
 * https://github.com/anza-xyz/kit/tree/main/packages/errors/#adding-a-new-error
 *
 * @privateRemarks
 * WARNING:
 *   - Don't change or remove members of an error's context.
 */
import {
    SOLANA_ERROR__ACCOUNTS__ACCOUNT_NOT_FOUND,
    SOLANA_ERROR__ACCOUNTS__EXPECTED_ALL_ACCOUNTS_TO_BE_DECODED,
    SOLANA_ERROR__ACCOUNTS__EXPECTED_DECODED_ACCOUNT,
    SOLANA_ERROR__ACCOUNTS__FAILED_TO_DECODE_ACCOUNT,
    SOLANA_ERROR__ACCOUNTS__ONE_OR_MORE_ACCOUNTS_NOT_FOUND,
    SOLANA_ERROR__ADDRESSES__INVALID_BASE58_ENCODED_ADDRESS,
    SOLANA_ERROR__ADDRESSES__INVALID_BYTE_LENGTH,
    SOLANA_ERROR__ADDRESSES__MAX_NUMBER_OF_PDA_SEEDS_EXCEEDED,
    SOLANA_ERROR__ADDRESSES__MAX_PDA_SEED_LENGTH_EXCEEDED,
    SOLANA_ERROR__ADDRESSES__PDA_BUMP_SEED_OUT_OF_RANGE,
    SOLANA_ERROR__ADDRESSES__STRING_LENGTH_OUT_OF_RANGE,
    SOLANA_ERROR__BLOCK_HEIGHT_EXCEEDED,
    SOLANA_ERROR__BLOCKHASH_STRING_LENGTH_OUT_OF_RANGE,
    SOLANA_ERROR__CODECS__CANNOT_DECODE_EMPTY_BYTE_ARRAY,
    SOLANA_ERROR__CODECS__CANNOT_USE_LEXICAL_VALUES_AS_ENUM_DISCRIMINATORS,
    SOLANA_ERROR__CODECS__ENCODED_BYTES_MUST_NOT_INCLUDE_SENTINEL,
    SOLANA_ERROR__CODECS__ENCODER_DECODER_FIXED_SIZE_MISMATCH,
    SOLANA_ERROR__CODECS__ENCODER_DECODER_MAX_SIZE_MISMATCH,
    SOLANA_ERROR__CODECS__ENUM_DISCRIMINATOR_OUT_OF_RANGE,
    SOLANA_ERROR__CODECS__EXPECTED_DECODER_TO_CONSUME_ENTIRE_BYTE_ARRAY,
    SOLANA_ERROR__CODECS__EXPECTED_POSITIVE_BYTE_LENGTH,
    SOLANA_ERROR__CODECS__EXPECTED_ZERO_VALUE_TO_MATCH_ITEM_FIXED_SIZE,
    SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH,
    SOLANA_ERROR__CODECS__INVALID_CONSTANT,
    SOLANA_ERROR__CODECS__INVALID_DISCRIMINATED_UNION_VARIANT,
    SOLANA_ERROR__CODECS__INVALID_ENUM_VARIANT,
    SOLANA_ERROR__CODECS__INVALID_LITERAL_UNION_VARIANT,
    SOLANA_ERROR__CODECS__INVALID_NUMBER_OF_ITEMS,
    SOLANA_ERROR__CODECS__INVALID_PATTERN_MATCH_BYTES,
    SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE,
    SOLANA_ERROR__CODECS__INVALID_UTF8_BYTES,
    SOLANA_ERROR__CODECS__INVALID_UTF8_STRING,
    SOLANA_ERROR__CODECS__LITERAL_UNION_DISCRIMINATOR_OUT_OF_RANGE,
    SOLANA_ERROR__CODECS__NUMBER_OUT_OF_RANGE,
    SOLANA_ERROR__CODECS__OFFSET_OUT_OF_RANGE,
    SOLANA_ERROR__CODECS__SENTINEL_MISSING_AT_END_OF_BYTES,
    SOLANA_ERROR__CODECS__SENTINEL_MISSING_IN_DECODED_BYTES,
    SOLANA_ERROR__CODECS__UNEXPECTED_ZERO_FIXED_SIZE_ITEM_FOR_ARRAY_LIKE_SIZE_STRATEGY,
    SOLANA_ERROR__CODECS__UNION_VARIANT_OUT_OF_RANGE,
    SOLANA_ERROR__FAILED_TO_SEND_TRANSACTION,
    SOLANA_ERROR__FAILED_TO_SEND_TRANSACTIONS,
    SOLANA_ERROR__FAILED_TO_SIGN_TRANSACTION,
    SOLANA_ERROR__FAILED_TO_SIGN_TRANSACTIONS,
    SOLANA_ERROR__FIXED_POINTS__ARITHMETIC_OVERFLOW,
    SOLANA_ERROR__FIXED_POINTS__DIVISION_BY_ZERO,
    SOLANA_ERROR__FIXED_POINTS__FRACTIONAL_BITS_EXCEED_TOTAL_BITS,
    SOLANA_ERROR__FIXED_POINTS__INVALID_DECIMALS,
    SOLANA_ERROR__FIXED_POINTS__INVALID_FRACTIONAL_BITS,
    SOLANA_ERROR__FIXED_POINTS__INVALID_STRING,
    SOLANA_ERROR__FIXED_POINTS__INVALID_TOTAL_BITS,
    SOLANA_ERROR__FIXED_POINTS__INVALID_ZERO_DENOMINATOR_RATIO,
    SOLANA_ERROR__FIXED_POINTS__MALFORMED_RAW_VALUE,
    SOLANA_ERROR__FIXED_POINTS__SHAPE_MISMATCH,
    SOLANA_ERROR__FIXED_POINTS__STRICT_MODE_PRECISION_LOSS,
    SOLANA_ERROR__FIXED_POINTS__TOTAL_BITS_NOT_BYTE_ALIGNED,
    SOLANA_ERROR__FIXED_POINTS__VALUE_OUT_OF_RANGE,
    SOLANA_ERROR__FS__UNSUPPORTED_ENVIRONMENT,
    SOLANA_ERROR__INSTRUCTION__EXPECTED_TO_HAVE_ACCOUNTS,
    SOLANA_ERROR__INSTRUCTION__EXPECTED_TO_HAVE_DATA,
    SOLANA_ERROR__INSTRUCTION__PROGRAM_ID_MISMATCH,
    SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_ALREADY_INITIALIZED,
    SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_BORROW_FAILED,
    SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_BORROW_OUTSTANDING,
    SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_DATA_SIZE_CHANGED,
    SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_DATA_TOO_SMALL,
    SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_NOT_EXECUTABLE,
    SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_NOT_RENT_EXEMPT,
    SOLANA_ERROR__INSTRUCTION_ERROR__ARITHMETIC_OVERFLOW,
    SOLANA_ERROR__INSTRUCTION_ERROR__BORSH_IO_ERROR,
    SOLANA_ERROR__INSTRUCTION_ERROR__BUILTIN_PROGRAMS_MUST_CONSUME_COMPUTE_UNITS,
    SOLANA_ERROR__INSTRUCTION_ERROR__CALL_DEPTH,
    SOLANA_ERROR__INSTRUCTION_ERROR__COMPUTATIONAL_BUDGET_EXCEEDED,
    SOLANA_ERROR__INSTRUCTION_ERROR__CUSTOM,
    SOLANA_ERROR__INSTRUCTION_ERROR__DUPLICATE_ACCOUNT_INDEX,
    SOLANA_ERROR__INSTRUCTION_ERROR__DUPLICATE_ACCOUNT_OUT_OF_SYNC,
    SOLANA_ERROR__INSTRUCTION_ERROR__EXECUTABLE_ACCOUNT_NOT_RENT_EXEMPT,
    SOLANA_ERROR__INSTRUCTION_ERROR__EXECUTABLE_DATA_MODIFIED,
    SOLANA_ERROR__INSTRUCTION_ERROR__EXECUTABLE_LAMPORT_CHANGE,
    SOLANA_ERROR__INSTRUCTION_ERROR__EXECUTABLE_MODIFIED,
    SOLANA_ERROR__INSTRUCTION_ERROR__EXTERNAL_ACCOUNT_DATA_MODIFIED,
    SOLANA_ERROR__INSTRUCTION_ERROR__EXTERNAL_ACCOUNT_LAMPORT_SPEND,
    SOLANA_ERROR__INSTRUCTION_ERROR__GENERIC_ERROR,
    SOLANA_ERROR__INSTRUCTION_ERROR__ILLEGAL_OWNER,
    SOLANA_ERROR__INSTRUCTION_ERROR__IMMUTABLE,
    SOLANA_ERROR__INSTRUCTION_ERROR__INCORRECT_AUTHORITY,
    SOLANA_ERROR__INSTRUCTION_ERROR__INCORRECT_PROGRAM_ID,
    SOLANA_ERROR__INSTRUCTION_ERROR__INSUFFICIENT_FUNDS,
    SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_ACCOUNT_DATA,
    SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_ACCOUNT_OWNER,
    SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_ARGUMENT,
    SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_ERROR,
    SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_INSTRUCTION_DATA,
    SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_REALLOC,
    SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_SEEDS,
    SOLANA_ERROR__INSTRUCTION_ERROR__MAX_ACCOUNTS_DATA_ALLOCATIONS_EXCEEDED,
    SOLANA_ERROR__INSTRUCTION_ERROR__MAX_ACCOUNTS_EXCEEDED,
    SOLANA_ERROR__INSTRUCTION_ERROR__MAX_INSTRUCTION_TRACE_LENGTH_EXCEEDED,
    SOLANA_ERROR__INSTRUCTION_ERROR__MAX_SEED_LENGTH_EXCEEDED,
    SOLANA_ERROR__INSTRUCTION_ERROR__MISSING_ACCOUNT,
    SOLANA_ERROR__INSTRUCTION_ERROR__MISSING_REQUIRED_SIGNATURE,
    SOLANA_ERROR__INSTRUCTION_ERROR__MODIFIED_PROGRAM_ID,
    SOLANA_ERROR__INSTRUCTION_ERROR__NOT_ENOUGH_ACCOUNT_KEYS,
    SOLANA_ERROR__INSTRUCTION_ERROR__PRIVILEGE_ESCALATION,
    SOLANA_ERROR__INSTRUCTION_ERROR__PROGRAM_ENVIRONMENT_SETUP_FAILURE,
    SOLANA_ERROR__INSTRUCTION_ERROR__PROGRAM_FAILED_TO_COMPILE,
    SOLANA_ERROR__INSTRUCTION_ERROR__PROGRAM_FAILED_TO_COMPLETE,
    SOLANA_ERROR__INSTRUCTION_ERROR__READONLY_DATA_MODIFIED,
    SOLANA_ERROR__INSTRUCTION_ERROR__READONLY_LAMPORT_CHANGE,
    SOLANA_ERROR__INSTRUCTION_ERROR__REENTRANCY_NOT_ALLOWED,
    SOLANA_ERROR__INSTRUCTION_ERROR__RENT_EPOCH_MODIFIED,
    SOLANA_ERROR__INSTRUCTION_ERROR__UNBALANCED_INSTRUCTION,
    SOLANA_ERROR__INSTRUCTION_ERROR__UNINITIALIZED_ACCOUNT,
    SOLANA_ERROR__INSTRUCTION_ERROR__UNKNOWN,
    SOLANA_ERROR__INSTRUCTION_ERROR__UNSUPPORTED_PROGRAM_ID,
    SOLANA_ERROR__INSTRUCTION_ERROR__UNSUPPORTED_SYSVAR,
    SOLANA_ERROR__INSTRUCTION_PLANS__EXPECTED_SUCCESSFUL_TRANSACTION_PLAN_RESULT,
    SOLANA_ERROR__INSTRUCTION_PLANS__FAILED_SINGLE_TRANSACTION_PLAN_RESULT_NOT_FOUND,
    SOLANA_ERROR__INSTRUCTION_PLANS__FAILED_TO_EXECUTE_TRANSACTION_PLAN,
    SOLANA_ERROR__INSTRUCTION_PLANS__INVALID_MAX_INSTRUCTIONS_PER_TRANSACTION,
    SOLANA_ERROR__INSTRUCTION_PLANS__MAX_INSTRUCTIONS_PER_TRANSACTION_EXCEEDED,
    SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_CANNOT_ACCOMMODATE_PLAN,
    SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_REJECTED_BY_PACKER,
    SOLANA_ERROR__INSTRUCTION_PLANS__UNEXPECTED_INSTRUCTION_PLAN,
    SOLANA_ERROR__INSTRUCTION_PLANS__UNEXPECTED_TRANSACTION_PLAN,
    SOLANA_ERROR__INSTRUCTION_PLANS__UNEXPECTED_TRANSACTION_PLAN_RESULT,
    SOLANA_ERROR__INVALID_BLOCKHASH_BYTE_LENGTH,
    SOLANA_ERROR__INVALID_NONCE,
    SOLANA_ERROR__INVARIANT_VIOLATION__CACHED_ABORTABLE_ITERABLE_CACHE_ENTRY_MISSING,
    SOLANA_ERROR__INVARIANT_VIOLATION__DATA_PUBLISHER_CHANNEL_UNIMPLEMENTED,
    SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_INSTRUCTION_PLAN_KIND,
    SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_TRANSACTION_PLAN_KIND,
    SOLANA_ERROR__INVARIANT_VIOLATION__SWITCH_MUST_BE_EXHAUSTIVE,
    SOLANA_ERROR__JSON_RPC__INTERNAL_ERROR,
    SOLANA_ERROR__JSON_RPC__INVALID_PARAMS,
    SOLANA_ERROR__JSON_RPC__INVALID_REQUEST,
    SOLANA_ERROR__JSON_RPC__METHOD_NOT_FOUND,
    SOLANA_ERROR__JSON_RPC__PARSE_ERROR,
    SOLANA_ERROR__JSON_RPC__SCAN_ERROR,
    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_BLOCK_CLEANED_UP,
    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_BLOCK_NOT_AVAILABLE,
    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_BLOCK_STATUS_NOT_AVAILABLE_YET,
    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_EPOCH_REWARDS_PERIOD_ACTIVE,
    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_FILTER_TRANSACTION_NOT_FOUND,
    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_KEY_EXCLUDED_FROM_SECONDARY_INDEX,
    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_LEADER_SCHEDULE_IDENTITY_NOT_FOUND,
    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_LONG_TERM_STORAGE_SLOT_SKIPPED,
    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_MIN_CONTEXT_SLOT_NOT_REACHED,
    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_NODE_UNHEALTHY,
    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SEND_TRANSACTION_PREFLIGHT_FAILURE,
    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SLOT_NOT_EPOCH_BOUNDARY,
    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SLOT_SKIPPED,
    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_TRANSACTION_PRECOMPILE_VERIFICATION_FAILURE,
    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_UNSUPPORTED_TRANSACTION_VERSION,
    SOLANA_ERROR__KEYS__INVALID_BASE58_IN_GRIND_REGEX,
    SOLANA_ERROR__KEYS__INVALID_KEY_PAIR_BYTE_LENGTH,
    SOLANA_ERROR__KEYS__INVALID_PRIVATE_KEY_BYTE_LENGTH,
    SOLANA_ERROR__KEYS__INVALID_SIGNATURE_BYTE_LENGTH,
    SOLANA_ERROR__KEYS__SIGNATURE_STRING_LENGTH_OUT_OF_RANGE,
    SOLANA_ERROR__MALFORMED_BIGINT_STRING,
    SOLANA_ERROR__MALFORMED_JSON_RPC_ERROR,
    SOLANA_ERROR__MALFORMED_NUMBER_STRING,
    SOLANA_ERROR__NONCE_ACCOUNT_NOT_FOUND,
    SOLANA_ERROR__OFFCHAIN_MESSAGE__ADDRESSES_CANNOT_SIGN_OFFCHAIN_MESSAGE,
    SOLANA_ERROR__OFFCHAIN_MESSAGE__APPLICATION_DOMAIN_STRING_LENGTH_OUT_OF_RANGE,
    SOLANA_ERROR__OFFCHAIN_MESSAGE__CONTENT_DOES_NOT_MATCH_EXPECTED,
    SOLANA_ERROR__OFFCHAIN_MESSAGE__ENVELOPE_SIGNERS_MISMATCH,
    SOLANA_ERROR__OFFCHAIN_MESSAGE__INVALID_APPLICATION_DOMAIN_BYTE_LENGTH,
    SOLANA_ERROR__OFFCHAIN_MESSAGE__MAXIMUM_LENGTH_EXCEEDED,
    SOLANA_ERROR__OFFCHAIN_MESSAGE__MESSAGE_FORMAT_MISMATCH,
    SOLANA_ERROR__OFFCHAIN_MESSAGE__MESSAGE_LENGTH_MISMATCH,
    SOLANA_ERROR__OFFCHAIN_MESSAGE__NUM_SIGNATURES_MISMATCH,
    SOLANA_ERROR__OFFCHAIN_MESSAGE__REQUIRED_SIGNATORIES_DO_NOT_MATCH_EXPECTED,
    SOLANA_ERROR__OFFCHAIN_MESSAGE__SIGNATURE_VERIFICATION_FAILURE,
    SOLANA_ERROR__OFFCHAIN_MESSAGE__SIGNATURES_MISSING,
    SOLANA_ERROR__OFFCHAIN_MESSAGE__UNEXPECTED_VERSION,
    SOLANA_ERROR__OFFCHAIN_MESSAGE__VERSION_NUMBER_NOT_SUPPORTED,
    SOLANA_ERROR__PROGRAM_CLIENTS__FAILED_TO_IDENTIFY_ACCOUNT,
    SOLANA_ERROR__PROGRAM_CLIENTS__FAILED_TO_IDENTIFY_INSTRUCTION,
    SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS,
    SOLANA_ERROR__PROGRAM_CLIENTS__RESOLVED_INSTRUCTION_INPUT_MUST_BE_NON_NULL,
    SOLANA_ERROR__PROGRAM_CLIENTS__RESOLVED_INSTRUCTION_INPUT_MUST_BE_SIGNER,
    SOLANA_ERROR__PROGRAM_CLIENTS__UNEXPECTED_RESOLVED_INSTRUCTION_INPUT_TYPE,
    SOLANA_ERROR__PROGRAM_CLIENTS__UNRECOGNIZED_ACCOUNT_TYPE,
    SOLANA_ERROR__PROGRAM_CLIENTS__UNRECOGNIZED_INSTRUCTION_TYPE,
    SOLANA_ERROR__REACT__MISSING_CAPABILITY,
    SOLANA_ERROR__REACT__MISSING_PROVIDER,
    SOLANA_ERROR__RPC__API_PLAN_MISSING_FOR_RPC_METHOD,
    SOLANA_ERROR__RPC__INTEGER_OVERFLOW,
    SOLANA_ERROR__RPC__TRANSPORT_HTTP_ERROR,
    SOLANA_ERROR__RPC__TRANSPORT_HTTP_HEADER_FORBIDDEN,
    SOLANA_ERROR__RPC_SUBSCRIPTIONS__CANNOT_CREATE_SUBSCRIPTION_PLAN,
    SOLANA_ERROR__RPC_SUBSCRIPTIONS__CHANNEL_FAILED_TO_CONNECT,
    SOLANA_ERROR__SIGNER__ADDRESS_CANNOT_HAVE_MULTIPLE_SIGNERS,
    SOLANA_ERROR__SIGNER__EXPECTED_KEY_PAIR_SIGNER,
    SOLANA_ERROR__SIGNER__EXPECTED_MESSAGE_MODIFYING_SIGNER,
    SOLANA_ERROR__SIGNER__EXPECTED_MESSAGE_PARTIAL_SIGNER,
    SOLANA_ERROR__SIGNER__EXPECTED_MESSAGE_SIGNER,
    SOLANA_ERROR__SIGNER__EXPECTED_TRANSACTION_MODIFYING_SIGNER,
    SOLANA_ERROR__SIGNER__EXPECTED_TRANSACTION_PARTIAL_SIGNER,
    SOLANA_ERROR__SIGNER__EXPECTED_TRANSACTION_SENDING_SIGNER,
    SOLANA_ERROR__SIGNER__EXPECTED_TRANSACTION_SIGNER,
    SOLANA_ERROR__SIGNER__TYPED_SIGNER_CANNOT_SIGN_TRANSACTION_VERSION,
    SOLANA_ERROR__SIGNER__WALLET_ACCOUNT_CANNOT_SIGN_TRANSACTION,
    SOLANA_ERROR__SUBTLE_CRYPTO__CANNOT_EXPORT_NON_EXTRACTABLE_KEY,
    SOLANA_ERROR__TIMESTAMP_OUT_OF_RANGE,
    SOLANA_ERROR__TRANSACTION__ADDRESS_MISSING,
    SOLANA_ERROR__TRANSACTION__ADDRESSES_CANNOT_SIGN_TRANSACTION,
    SOLANA_ERROR__TRANSACTION__COMPUTE_UNIT_LIMIT_OUT_OF_RANGE,
    SOLANA_ERROR__TRANSACTION__EXCEEDS_SIZE_LIMIT,
    SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_ADDRESS_LOOKUP_TABLE_CONTENTS_MISSING,
    SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_ADDRESS_LOOKUP_TABLE_INDEX_OUT_OF_RANGE,
    SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_INSTRUCTION_ACCOUNT_INDEX_OUT_OF_RANGE,
    SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_INSTRUCTION_PROGRAM_ADDRESS_NOT_FOUND,
    SOLANA_ERROR__TRANSACTION__FAILED_WHEN_SIMULATING_TO_ESTIMATE_COMPUTE_LIMIT,
    SOLANA_ERROR__TRANSACTION__FAILED_WHEN_SIMULATING_TO_ESTIMATE_RESOURCE_LIMITS,
    SOLANA_ERROR__TRANSACTION__INSTRUCTION_HEADERS_PAYLOADS_MISMATCH,
    SOLANA_ERROR__TRANSACTION__INVALID_CONFIG_MASK_PRIORITY_FEE_BITS,
    SOLANA_ERROR__TRANSACTION__INVALID_CONFIG_VALUE_KIND,
    SOLANA_ERROR__TRANSACTION__INVALID_HEAP_SIZE,
    SOLANA_ERROR__TRANSACTION__INVALID_NONCE_ACCOUNT_INDEX,
    SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH,
    SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNER_PUBLIC_KEY_LENGTH,
    SOLANA_ERROR__TRANSACTION__INVOKED_PROGRAMS_CANNOT_PAY_FEES,
    SOLANA_ERROR__TRANSACTION__INVOKED_PROGRAMS_MUST_NOT_BE_WRITABLE,
    SOLANA_ERROR__TRANSACTION__MALFORMED_MESSAGE_BYTES,
    SOLANA_ERROR__TRANSACTION__MESSAGE_SIGNATURES_MISMATCH,
    SOLANA_ERROR__TRANSACTION__NONCE_ACCOUNT_CANNOT_BE_IN_LOOKUP_TABLE,
    SOLANA_ERROR__TRANSACTION__SIGNATURE_COUNT_TOO_HIGH_FOR_TRANSACTION_BYTES,
    SOLANA_ERROR__TRANSACTION__SIGNATURES_MISSING,
    SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNT_ADDRESSES,
    SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNTS_IN_INSTRUCTION,
    SOLANA_ERROR__TRANSACTION__TOO_MANY_INSTRUCTIONS,
    SOLANA_ERROR__TRANSACTION__TOO_MANY_SIGNER_ADDRESSES,
    SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED,
    SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SIGNER_MISMATCH,
    SOLANA_ERROR__TRANSACTION__UNEXPECTED_BYTES_AFTER_TYPED_SIGNATURES,
    SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED,
    SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_OUT_OF_RANGE,
    SOLANA_ERROR__TRANSACTION__VERSION_ZERO_MUST_BE_ENCODED_WITH_SIGNATURES_FIRST,
    SOLANA_ERROR__TRANSACTION_ERROR__DUPLICATE_INSTRUCTION,
    SOLANA_ERROR__TRANSACTION_ERROR__INSUFFICIENT_FUNDS_FOR_RENT,
    SOLANA_ERROR__TRANSACTION_ERROR__PROGRAM_EXECUTION_TEMPORARILY_RESTRICTED,
    SOLANA_ERROR__TRANSACTION_ERROR__UNKNOWN,
    SOLANA_ERROR__WALLET__ACCOUNT_NOT_AVAILABLE,
    SOLANA_ERROR__WALLET__FEATURE_VERSION_UNSUPPORTED,
    SOLANA_ERROR__WALLET__INVALID_MESSAGE_SIGNATURE,
    SOLANA_ERROR__WALLET__INVALID_NUMBER_OF_OUTPUTS,
    SOLANA_ERROR__WALLET__INVALID_SIGN_IN_OUTPUT,
    SOLANA_ERROR__WALLET__NO_SIGNER_CONNECTED,
    SOLANA_ERROR__WALLET__NOT_CONNECTED,
    SolanaErrorCode,
} from './codes';
import { RpcSimulateTransactionResult } from './json-rpc-error';

type BasicInstructionErrorContext<T extends SolanaErrorCode> = { [P in T]: { index: number } };

type DefaultUnspecifiedErrorContextToUndefined<T> = {
    [P in SolanaErrorCode]: P extends keyof T ? T[P] : undefined;
};

type ReadonlyContextValue<T> = {
    [P in keyof T]: Readonly<T[P]>;
};

type TypedArrayMutableProperties = 'copyWithin' | 'fill' | 'reverse' | 'set' | 'sort';
interface ReadonlyUint8Array extends Omit<Uint8Array, TypedArrayMutableProperties> {
    readonly [n: number]: number;
}

/** A amount of bytes. */
type Bytes = number;

/**
 * A map of every {@link SolanaError} code to the type of its `context` property.
 */
export type SolanaErrorContext = ReadonlyContextValue<
    DefaultUnspecifiedErrorContextToUndefined<
        BasicInstructionErrorContext<
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_ALREADY_INITIALIZED
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_BORROW_FAILED
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_BORROW_OUTSTANDING
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_DATA_SIZE_CHANGED
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_DATA_TOO_SMALL
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_NOT_EXECUTABLE
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_NOT_RENT_EXEMPT
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__ARITHMETIC_OVERFLOW
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__BORSH_IO_ERROR
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__BUILTIN_PROGRAMS_MUST_CONSUME_COMPUTE_UNITS
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__CALL_DEPTH
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__COMPUTATIONAL_BUDGET_EXCEEDED
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__CUSTOM
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__DUPLICATE_ACCOUNT_INDEX
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__DUPLICATE_ACCOUNT_OUT_OF_SYNC
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__EXECUTABLE_ACCOUNT_NOT_RENT_EXEMPT
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__EXECUTABLE_DATA_MODIFIED
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__EXECUTABLE_LAMPORT_CHANGE
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__EXECUTABLE_MODIFIED
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__EXTERNAL_ACCOUNT_DATA_MODIFIED
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__EXTERNAL_ACCOUNT_LAMPORT_SPEND
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__GENERIC_ERROR
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__ILLEGAL_OWNER
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__IMMUTABLE
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__INCORRECT_AUTHORITY
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__INCORRECT_PROGRAM_ID
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__INSUFFICIENT_FUNDS
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_ACCOUNT_DATA
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_ACCOUNT_OWNER
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_ARGUMENT
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_ERROR
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_INSTRUCTION_DATA
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_REALLOC
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_SEEDS
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__MAX_ACCOUNTS_DATA_ALLOCATIONS_EXCEEDED
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__MAX_ACCOUNTS_EXCEEDED
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__MAX_INSTRUCTION_TRACE_LENGTH_EXCEEDED
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__MAX_SEED_LENGTH_EXCEEDED
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__MISSING_ACCOUNT
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__MISSING_REQUIRED_SIGNATURE
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__MODIFIED_PROGRAM_ID
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__NOT_ENOUGH_ACCOUNT_KEYS
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__PRIVILEGE_ESCALATION
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__PROGRAM_ENVIRONMENT_SETUP_FAILURE
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__PROGRAM_FAILED_TO_COMPILE
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__PROGRAM_FAILED_TO_COMPLETE
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__READONLY_DATA_MODIFIED
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__READONLY_LAMPORT_CHANGE
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__REENTRANCY_NOT_ALLOWED
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__RENT_EPOCH_MODIFIED
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__UNBALANCED_INSTRUCTION
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__UNINITIALIZED_ACCOUNT
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__UNKNOWN
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__UNSUPPORTED_PROGRAM_ID
            | typeof SOLANA_ERROR__INSTRUCTION_ERROR__UNSUPPORTED_SYSVAR
        > & {
            [SOLANA_ERROR__ACCOUNTS__ACCOUNT_NOT_FOUND]: {
                address: string;
            };
            [SOLANA_ERROR__ACCOUNTS__EXPECTED_ALL_ACCOUNTS_TO_BE_DECODED]: {
                addresses: readonly string[];
            };
            [SOLANA_ERROR__ACCOUNTS__EXPECTED_DECODED_ACCOUNT]: {
                address: string;
            };
            [SOLANA_ERROR__ACCOUNTS__FAILED_TO_DECODE_ACCOUNT]: {
                address: string;
            };
            [SOLANA_ERROR__ACCOUNTS__ONE_OR_MORE_ACCOUNTS_NOT_FOUND]: {
                addresses: readonly string[];
            };
            [SOLANA_ERROR__ADDRESSES__INVALID_BASE58_ENCODED_ADDRESS]: {
                putativeAddress: string;
            };
            [SOLANA_ERROR__ADDRESSES__INVALID_BYTE_LENGTH]: {
                actualLength: number;
            };
            [SOLANA_ERROR__ADDRESSES__MAX_NUMBER_OF_PDA_SEEDS_EXCEEDED]: {
                actual: number;
                maxSeeds: number;
            };
            [SOLANA_ERROR__ADDRESSES__MAX_PDA_SEED_LENGTH_EXCEEDED]: {
                actual: number;
                index: number;
                maxSeedLength: number;
            };
            [SOLANA_ERROR__ADDRESSES__PDA_BUMP_SEED_OUT_OF_RANGE]: {
                bump: number;
            };
            [SOLANA_ERROR__ADDRESSES__STRING_LENGTH_OUT_OF_RANGE]: {
                actualLength: number;
            };
            [SOLANA_ERROR__BLOCKHASH_STRING_LENGTH_OUT_OF_RANGE]: {
                actualLength: number;
            };
            [SOLANA_ERROR__BLOCK_HEIGHT_EXCEEDED]: {
                currentBlockHeight: bigint;
                lastValidBlockHeight: bigint;
            };
            [SOLANA_ERROR__CODECS__CANNOT_DECODE_EMPTY_BYTE_ARRAY]: {
                codecDescription: string;
            };
            [SOLANA_ERROR__CODECS__CANNOT_USE_LEXICAL_VALUES_AS_ENUM_DISCRIMINATORS]: {
                stringValues: readonly string[];
            };
            [SOLANA_ERROR__CODECS__ENCODED_BYTES_MUST_NOT_INCLUDE_SENTINEL]: {
                encodedBytes: ReadonlyUint8Array;
                hexEncodedBytes: string;
                hexSentinel: string;
                sentinel: ReadonlyUint8Array;
            };
            [SOLANA_ERROR__CODECS__ENCODER_DECODER_FIXED_SIZE_MISMATCH]: {
                decoderFixedSize: number;
                encoderFixedSize: number;
            };
            [SOLANA_ERROR__CODECS__ENCODER_DECODER_MAX_SIZE_MISMATCH]: {
                decoderMaxSize: number | undefined;
                encoderMaxSize: number | undefined;
            };
            [SOLANA_ERROR__CODECS__ENUM_DISCRIMINATOR_OUT_OF_RANGE]: {
                discriminator: bigint | number;
                formattedValidDiscriminators: string;
                validDiscriminators: readonly number[];
            };
            [SOLANA_ERROR__CODECS__EXPECTED_DECODER_TO_CONSUME_ENTIRE_BYTE_ARRAY]: {
                expectedLength: number;
                numExcessBytes: number;
            };
            [SOLANA_ERROR__CODECS__EXPECTED_POSITIVE_BYTE_LENGTH]: {
                bytesLength: number;
                codecDescription: string;
            };
            [SOLANA_ERROR__CODECS__EXPECTED_ZERO_VALUE_TO_MATCH_ITEM_FIXED_SIZE]: {
                codecDescription: string;
                expectedSize: number;
                hexZeroValue: string;
                zeroValue: ReadonlyUint8Array;
            };
            [SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH]: {
                bytesLength: number;
                codecDescription: string;
                expected: number;
            };
            [SOLANA_ERROR__CODECS__INVALID_CONSTANT]: {
                constant: ReadonlyUint8Array;
                data: ReadonlyUint8Array;
                hexConstant: string;
                hexData: string;
                offset: number;
            };
            [SOLANA_ERROR__CODECS__INVALID_DISCRIMINATED_UNION_VARIANT]: {
                value: bigint | boolean | number | string | null | undefined;
                variants: readonly (bigint | boolean | number | string | null | undefined)[];
            };
            [SOLANA_ERROR__CODECS__INVALID_ENUM_VARIANT]: {
                formattedNumericalValues: string;
                numericalValues: readonly number[];
                stringValues: readonly string[];
                variant: number | string | symbol;
            };
            [SOLANA_ERROR__CODECS__INVALID_LITERAL_UNION_VARIANT]: {
                value: bigint | boolean | number | string | null | undefined;
                variants: readonly (bigint | boolean | number | string | null | undefined)[];
            };
            [SOLANA_ERROR__CODECS__INVALID_NUMBER_OF_ITEMS]: {
                actual: bigint | number;
                codecDescription: string;
                expected: bigint | number;
            };
            [SOLANA_ERROR__CODECS__INVALID_PATTERN_MATCH_BYTES]: {
                bytes: ReadonlyUint8Array;
            };
            [SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE]: {
                alphabet: string;
                base: number;
                value: string;
            };
            [SOLANA_ERROR__CODECS__INVALID_UTF8_BYTES]: {
                bytes: ReadonlyUint8Array;
                offset: number;
            };
            [SOLANA_ERROR__CODECS__INVALID_UTF8_STRING]: {
                index: number;
                value: string;
            };
            [SOLANA_ERROR__CODECS__LITERAL_UNION_DISCRIMINATOR_OUT_OF_RANGE]: {
                discriminator: bigint | number;
                maxRange: number;
                minRange: number;
            };
            [SOLANA_ERROR__CODECS__NUMBER_OUT_OF_RANGE]: {
                codecDescription: string;
                max: bigint | number;
                min: bigint | number;
                value: bigint | number;
            };
            [SOLANA_ERROR__CODECS__OFFSET_OUT_OF_RANGE]: {
                bytesLength: number;
                codecDescription: string;
                offset: number;
            };
            [SOLANA_ERROR__CODECS__SENTINEL_MISSING_AT_END_OF_BYTES]: {
                codecDescription: string;
                hexSentinel: string;
                sentinel: ReadonlyUint8Array;
            };
            [SOLANA_ERROR__CODECS__SENTINEL_MISSING_IN_DECODED_BYTES]: {
                decodedBytes: ReadonlyUint8Array;
                hexDecodedBytes: string;
                hexSentinel: string;
                sentinel: ReadonlyUint8Array;
            };
            [SOLANA_ERROR__CODECS__UNEXPECTED_ZERO_FIXED_SIZE_ITEM_FOR_ARRAY_LIKE_SIZE_STRATEGY]: {
                codecDescription: string;
                sizeStrategy: 'remainder' | 'sentinel';
            };
            [SOLANA_ERROR__CODECS__UNION_VARIANT_OUT_OF_RANGE]: {
                maxRange: number;
                minRange: number;
                variant: number;
            };
            [SOLANA_ERROR__FAILED_TO_SEND_TRANSACTION]: {
                causeMessage: string;
                logs?: readonly string[];
                preflightData?: Omit<RpcSimulateTransactionResult, 'err'>;
                transactionPlanResult: unknown;
            };
            [SOLANA_ERROR__FAILED_TO_SEND_TRANSACTIONS]: {
                causeMessages: string;
                failedTransactions: ReadonlyArray<{
                    error: Error;
                    index: number;
                    logs?: readonly string[];
                    preflightData?: Omit<RpcSimulateTransactionResult, 'err'>;
                }>;
                transactionPlanResult: unknown;
            };
            [SOLANA_ERROR__FAILED_TO_SIGN_TRANSACTION]: {
                causeMessage: string;
                logs?: readonly string[];
                preflightData?: Omit<RpcSimulateTransactionResult, 'err'>;
                transactionPlanResult: unknown;
            };
            [SOLANA_ERROR__FAILED_TO_SIGN_TRANSACTIONS]: {
                causeMessages: string;
                failedTransactions: ReadonlyArray<{
                    error: Error;
                    index: number;
                    logs?: readonly string[];
                    preflightData?: Omit<RpcSimulateTransactionResult, 'err'>;
                }>;
                transactionPlanResult: unknown;
            };
            [SOLANA_ERROR__FIXED_POINTS__ARITHMETIC_OVERFLOW]: {
                kind: string;
                max: bigint;
                min: bigint;
                operation: string;
                result: bigint;
                signedness: string;
                totalBits: number;
            };
            [SOLANA_ERROR__FIXED_POINTS__DIVISION_BY_ZERO]: {
                kind: string;
                signedness: string;
                totalBits: number;
            };
            [SOLANA_ERROR__FIXED_POINTS__FRACTIONAL_BITS_EXCEED_TOTAL_BITS]: {
                fractionalBits: number;
                totalBits: number;
            };
            [SOLANA_ERROR__FIXED_POINTS__INVALID_DECIMALS]: {
                decimals: unknown;
            };
            [SOLANA_ERROR__FIXED_POINTS__INVALID_FRACTIONAL_BITS]: {
                fractionalBits: unknown;
            };
            [SOLANA_ERROR__FIXED_POINTS__INVALID_STRING]: {
                input: string;
                kind: string;
            };
            [SOLANA_ERROR__FIXED_POINTS__INVALID_TOTAL_BITS]: {
                kind: string;
                totalBits: unknown;
            };
            [SOLANA_ERROR__FIXED_POINTS__INVALID_ZERO_DENOMINATOR_RATIO]: {
                denominator: bigint;
                kind: string;
                numerator: bigint;
            };
            [SOLANA_ERROR__FIXED_POINTS__MALFORMED_RAW_VALUE]: {
                kind: string;
                raw: unknown;
            };
            [SOLANA_ERROR__FIXED_POINTS__SHAPE_MISMATCH]: {
                actualKind: string;
                actualScale: number;
                actualScaleLabel: string;
                actualSignedness: string;
                actualTotalBits: number;
                expectedKind: string;
                expectedScale: number;
                expectedScaleLabel: string;
                expectedSignedness: string;
                expectedTotalBits: number;
                operation: string;
            };
            [SOLANA_ERROR__FIXED_POINTS__STRICT_MODE_PRECISION_LOSS]: {
                kind: string;
                operation: string;
            };
            [SOLANA_ERROR__FIXED_POINTS__TOTAL_BITS_NOT_BYTE_ALIGNED]: {
                kind: string;
                totalBits: number;
            };
            [SOLANA_ERROR__FIXED_POINTS__VALUE_OUT_OF_RANGE]: {
                kind: string;
                max: bigint;
                min: bigint;
                raw: bigint;
                signedness: string;
                totalBits: number;
            };
            [SOLANA_ERROR__FS__UNSUPPORTED_ENVIRONMENT]: {
                operation: string;
            };
            [SOLANA_ERROR__INSTRUCTION_ERROR__BORSH_IO_ERROR]: {
                index: number;
            };
            [SOLANA_ERROR__INSTRUCTION_ERROR__CUSTOM]: {
                code: number;
                index: number;
            };
            [SOLANA_ERROR__INSTRUCTION_ERROR__UNKNOWN]: {
                errorName: string;
                index: number;
                instructionErrorContext?: unknown;
            };
            [SOLANA_ERROR__INSTRUCTION_PLANS__EXPECTED_SUCCESSFUL_TRANSACTION_PLAN_RESULT]: {
                transactionPlanResult: unknown;
            };
            [SOLANA_ERROR__INSTRUCTION_PLANS__FAILED_SINGLE_TRANSACTION_PLAN_RESULT_NOT_FOUND]: {
                transactionPlanResult: unknown;
            };
            [SOLANA_ERROR__INSTRUCTION_PLANS__FAILED_TO_EXECUTE_TRANSACTION_PLAN]: {
                abortReason?: unknown;
                transactionPlanResult: unknown;
            };
            [SOLANA_ERROR__INSTRUCTION_PLANS__INVALID_MAX_INSTRUCTIONS_PER_TRANSACTION]: {
                maxInstructions: number;
                transactionInstructionLimit: number;
            };
            [SOLANA_ERROR__INSTRUCTION_PLANS__MAX_INSTRUCTIONS_PER_TRANSACTION_EXCEEDED]: {
                maxInstructions: number;
                numInstructions: number;
            };
            [SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_CANNOT_ACCOMMODATE_PLAN]: {
                numBytesRequired: number;
                numFreeBytes: number;
            };
            [SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_REJECTED_BY_PACKER]: {
                reason: string;
            };
            [SOLANA_ERROR__INSTRUCTION_PLANS__UNEXPECTED_INSTRUCTION_PLAN]: {
                actualKind: string;
                expectedKind: string;
                instructionPlan: unknown;
            };
            [SOLANA_ERROR__INSTRUCTION_PLANS__UNEXPECTED_TRANSACTION_PLAN]: {
                actualKind: string;
                expectedKind: string;
                transactionPlan: unknown;
            };
            [SOLANA_ERROR__INSTRUCTION_PLANS__UNEXPECTED_TRANSACTION_PLAN_RESULT]: {
                actualKind: string;
                expectedKind: string;
                transactionPlanResult: unknown;
            };
            [SOLANA_ERROR__INSTRUCTION__EXPECTED_TO_HAVE_ACCOUNTS]: {
                data?: ReadonlyUint8Array;
                programAddress: string;
            };
            [SOLANA_ERROR__INSTRUCTION__EXPECTED_TO_HAVE_DATA]: {
                accountAddresses?: readonly string[];
                programAddress: string;
            };
            [SOLANA_ERROR__INSTRUCTION__PROGRAM_ID_MISMATCH]: {
                actualProgramAddress: string;
                expectedProgramAddress: string;
            };
            [SOLANA_ERROR__INVALID_BLOCKHASH_BYTE_LENGTH]: {
                actualLength: number;
            };
            [SOLANA_ERROR__INVALID_NONCE]: {
                actualNonceValue: string;
                expectedNonceValue: string;
            };
            [SOLANA_ERROR__INVARIANT_VIOLATION__CACHED_ABORTABLE_ITERABLE_CACHE_ENTRY_MISSING]: {
                cacheKey: string;
            };
            [SOLANA_ERROR__INVARIANT_VIOLATION__DATA_PUBLISHER_CHANNEL_UNIMPLEMENTED]: {
                channelName: string;
                supportedChannelNames: readonly string[];
            };
            [SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_INSTRUCTION_PLAN_KIND]: {
                kind: string;
            };
            [SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_TRANSACTION_PLAN_KIND]: {
                kind: string;
            };
            [SOLANA_ERROR__INVARIANT_VIOLATION__SWITCH_MUST_BE_EXHAUSTIVE]: {
                unexpectedValue: unknown;
            };
            [SOLANA_ERROR__JSON_RPC__INTERNAL_ERROR]: {
                __serverMessage: string;
            };
            [SOLANA_ERROR__JSON_RPC__INVALID_PARAMS]: {
                __serverMessage: string;
            };
            [SOLANA_ERROR__JSON_RPC__INVALID_REQUEST]: {
                __serverMessage: string;
            };
            [SOLANA_ERROR__JSON_RPC__METHOD_NOT_FOUND]: {
                __serverMessage: string;
            };
            [SOLANA_ERROR__JSON_RPC__PARSE_ERROR]: {
                __serverMessage: string;
            };
            [SOLANA_ERROR__JSON_RPC__SCAN_ERROR]: {
                __serverMessage: string;
            };
            [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_BLOCK_CLEANED_UP]: {
                __serverMessage: string;
            };
            [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_BLOCK_NOT_AVAILABLE]: {
                __serverMessage: string;
            };
            [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_BLOCK_STATUS_NOT_AVAILABLE_YET]: {
                __serverMessage: string;
            };
            [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_EPOCH_REWARDS_PERIOD_ACTIVE]: {
                currentBlockHeight: bigint;
                rewardsCompleteBlockHeight: bigint;
                slot: bigint;
            };
            [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_FILTER_TRANSACTION_NOT_FOUND]: {
                __serverMessage: string;
            };
            [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_KEY_EXCLUDED_FROM_SECONDARY_INDEX]: {
                __serverMessage: string;
            };
            [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_LEADER_SCHEDULE_IDENTITY_NOT_FOUND]: {
                __serverMessage: string;
            };
            [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_LONG_TERM_STORAGE_SLOT_SKIPPED]: {
                __serverMessage: string;
            };
            [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_MIN_CONTEXT_SLOT_NOT_REACHED]: {
                contextSlot: bigint;
            };
            [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_NODE_UNHEALTHY]: {
                numSlotsBehind?: number;
            };
            [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SEND_TRANSACTION_PREFLIGHT_FAILURE]: Omit<
                RpcSimulateTransactionResult,
                'err'
            > & {
                /** Set when the server sent no simulation result, in which case every simulation field is `null`. */
                __serverMessage?: string;
            };
            [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SLOT_NOT_EPOCH_BOUNDARY]: {
                slot: bigint;
            };
            [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SLOT_SKIPPED]: {
                __serverMessage: string;
            };
            [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_TRANSACTION_PRECOMPILE_VERIFICATION_FAILURE]: {
                __serverMessage: string;
            };
            [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_UNSUPPORTED_TRANSACTION_VERSION]: {
                __serverMessage: string;
            };
            [SOLANA_ERROR__KEYS__INVALID_BASE58_IN_GRIND_REGEX]: {
                character: string;
                source: string;
            };
            [SOLANA_ERROR__KEYS__INVALID_KEY_PAIR_BYTE_LENGTH]: {
                byteLength: number;
            };
            [SOLANA_ERROR__KEYS__INVALID_PRIVATE_KEY_BYTE_LENGTH]: {
                actualLength: number;
            };
            [SOLANA_ERROR__KEYS__INVALID_SIGNATURE_BYTE_LENGTH]: {
                actualLength: number;
            };
            [SOLANA_ERROR__KEYS__SIGNATURE_STRING_LENGTH_OUT_OF_RANGE]: {
                actualLength: number;
            };
            [SOLANA_ERROR__MALFORMED_BIGINT_STRING]: {
                value: string;
            };
            [SOLANA_ERROR__MALFORMED_JSON_RPC_ERROR]: {
                error: unknown;
                message: string;
            };
            [SOLANA_ERROR__MALFORMED_NUMBER_STRING]: {
                value: string;
            };
            [SOLANA_ERROR__NONCE_ACCOUNT_NOT_FOUND]: {
                nonceAccountAddress: string;
            };
            [SOLANA_ERROR__OFFCHAIN_MESSAGE__ADDRESSES_CANNOT_SIGN_OFFCHAIN_MESSAGE]: {
                expectedAddresses: readonly string[];
                unexpectedAddresses: readonly string[];
            };
            [SOLANA_ERROR__OFFCHAIN_MESSAGE__APPLICATION_DOMAIN_STRING_LENGTH_OUT_OF_RANGE]: {
                actualLength: number;
            };
            [SOLANA_ERROR__OFFCHAIN_MESSAGE__CONTENT_DOES_NOT_MATCH_EXPECTED]: {
                actualBytes: number;
                expectedBytes: number;
            };
            [SOLANA_ERROR__OFFCHAIN_MESSAGE__ENVELOPE_SIGNERS_MISMATCH]: {
                missingRequiredSigners: readonly string[];
                unexpectedSigners: readonly string[];
            };
            [SOLANA_ERROR__OFFCHAIN_MESSAGE__INVALID_APPLICATION_DOMAIN_BYTE_LENGTH]: {
                actualLength: number;
            };
            [SOLANA_ERROR__OFFCHAIN_MESSAGE__MAXIMUM_LENGTH_EXCEEDED]: {
                actualBytes: number;
                maxBytes: number;
            };
            [SOLANA_ERROR__OFFCHAIN_MESSAGE__MESSAGE_FORMAT_MISMATCH]: {
                actualMessageFormat: number;
                expectedMessageFormat: number;
            };
            [SOLANA_ERROR__OFFCHAIN_MESSAGE__MESSAGE_LENGTH_MISMATCH]: {
                actualLength: number;
                specifiedLength: number;
            };
            [SOLANA_ERROR__OFFCHAIN_MESSAGE__NUM_SIGNATURES_MISMATCH]: {
                numRequiredSignatures: number;
                signatoryAddresses: readonly string[];
                signaturesLength: number;
            };
            [SOLANA_ERROR__OFFCHAIN_MESSAGE__REQUIRED_SIGNATORIES_DO_NOT_MATCH_EXPECTED]: {
                actualAddresses: readonly string[];
                expectedAddresses: readonly string[];
            };
            [SOLANA_ERROR__OFFCHAIN_MESSAGE__SIGNATURES_MISSING]: {
                addresses: readonly string[];
            };
            [SOLANA_ERROR__OFFCHAIN_MESSAGE__SIGNATURE_VERIFICATION_FAILURE]: {
                signatoriesWithInvalidSignatures: readonly string[];
                signatoriesWithMissingSignatures: readonly string[];
            };
            [SOLANA_ERROR__OFFCHAIN_MESSAGE__UNEXPECTED_VERSION]: {
                actualVersion: number;
                expectedVersion: number;
            };
            [SOLANA_ERROR__OFFCHAIN_MESSAGE__VERSION_NUMBER_NOT_SUPPORTED]: {
                unsupportedVersion: number;
            };
            [SOLANA_ERROR__PROGRAM_CLIENTS__FAILED_TO_IDENTIFY_ACCOUNT]: {
                accountData: ReadonlyUint8Array;
                programName: string;
            };
            [SOLANA_ERROR__PROGRAM_CLIENTS__FAILED_TO_IDENTIFY_INSTRUCTION]: {
                instructionData: ReadonlyUint8Array;
                programName: string;
            };
            [SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS]: {
                actualAccountMetas: number;
                expectedAccountMetas: number;
            };
            [SOLANA_ERROR__PROGRAM_CLIENTS__RESOLVED_INSTRUCTION_INPUT_MUST_BE_NON_NULL]: {
                inputName: string;
            };
            [SOLANA_ERROR__PROGRAM_CLIENTS__RESOLVED_INSTRUCTION_INPUT_MUST_BE_SIGNER]: {
                inputName: string;
            };
            [SOLANA_ERROR__PROGRAM_CLIENTS__UNEXPECTED_RESOLVED_INSTRUCTION_INPUT_TYPE]: {
                expectedType: string;
                inputName: string;
            };
            [SOLANA_ERROR__PROGRAM_CLIENTS__UNRECOGNIZED_ACCOUNT_TYPE]: {
                accountType: number | string;
                programName: string;
            };
            [SOLANA_ERROR__PROGRAM_CLIENTS__UNRECOGNIZED_INSTRUCTION_TYPE]: {
                instructionType: number | string;
                programName: string;
            };
            [SOLANA_ERROR__REACT__MISSING_CAPABILITY]: {
                capabilities: readonly string[];
                hookName: string;
                providerHint: string;
            };
            [SOLANA_ERROR__REACT__MISSING_PROVIDER]: {
                hookName: string;
            };
            [SOLANA_ERROR__RPC_SUBSCRIPTIONS__CANNOT_CREATE_SUBSCRIPTION_PLAN]: {
                notificationName: string;
            };
            [SOLANA_ERROR__RPC_SUBSCRIPTIONS__CHANNEL_FAILED_TO_CONNECT]: {
                errorEvent: Event;
            };
            [SOLANA_ERROR__RPC__API_PLAN_MISSING_FOR_RPC_METHOD]: {
                method: string;
                params: readonly unknown[];
            };
            [SOLANA_ERROR__RPC__INTEGER_OVERFLOW]: {
                argumentLabel: string;
                keyPath: readonly (number | string | symbol)[];
                methodName: string;
                optionalPathLabel: string;
                path?: string;
                value: bigint;
            };
            [SOLANA_ERROR__RPC__TRANSPORT_HTTP_ERROR]: {
                headers: Headers;
                message: string;
                statusCode: number;
            };
            [SOLANA_ERROR__RPC__TRANSPORT_HTTP_HEADER_FORBIDDEN]: {
                headers: readonly string[];
            };
            [SOLANA_ERROR__SIGNER__ADDRESS_CANNOT_HAVE_MULTIPLE_SIGNERS]: {
                address: string;
            };
            [SOLANA_ERROR__SIGNER__EXPECTED_KEY_PAIR_SIGNER]: {
                address: string;
            };
            [SOLANA_ERROR__SIGNER__EXPECTED_MESSAGE_MODIFYING_SIGNER]: {
                address: string;
            };
            [SOLANA_ERROR__SIGNER__EXPECTED_MESSAGE_PARTIAL_SIGNER]: {
                address: string;
            };
            [SOLANA_ERROR__SIGNER__EXPECTED_MESSAGE_SIGNER]: {
                address: string;
            };
            [SOLANA_ERROR__SIGNER__EXPECTED_TRANSACTION_MODIFYING_SIGNER]: {
                address: string;
            };
            [SOLANA_ERROR__SIGNER__EXPECTED_TRANSACTION_PARTIAL_SIGNER]: {
                address: string;
            };
            [SOLANA_ERROR__SIGNER__EXPECTED_TRANSACTION_SENDING_SIGNER]: {
                address: string;
            };
            [SOLANA_ERROR__SIGNER__EXPECTED_TRANSACTION_SIGNER]: {
                address: string;
            };
            [SOLANA_ERROR__SIGNER__TYPED_SIGNER_CANNOT_SIGN_TRANSACTION_VERSION]: {
                address: string;
                version: number | 'legacy';
            };
            [SOLANA_ERROR__SIGNER__WALLET_ACCOUNT_CANNOT_SIGN_TRANSACTION]: {
                address: string;
                supportedFeatures: string[];
            };
            [SOLANA_ERROR__SUBTLE_CRYPTO__CANNOT_EXPORT_NON_EXTRACTABLE_KEY]: {
                key: CryptoKey;
            };
            [SOLANA_ERROR__TIMESTAMP_OUT_OF_RANGE]: {
                value: bigint;
            };
            [SOLANA_ERROR__TRANSACTION_ERROR__DUPLICATE_INSTRUCTION]: {
                index: number;
            };
            [SOLANA_ERROR__TRANSACTION_ERROR__INSUFFICIENT_FUNDS_FOR_RENT]: {
                accountIndex: number;
            };
            [SOLANA_ERROR__TRANSACTION_ERROR__PROGRAM_EXECUTION_TEMPORARILY_RESTRICTED]: {
                accountIndex: number;
            };
            [SOLANA_ERROR__TRANSACTION_ERROR__UNKNOWN]: {
                errorName: string;
                transactionErrorContext?: unknown;
            };
            [SOLANA_ERROR__TRANSACTION__ADDRESSES_CANNOT_SIGN_TRANSACTION]: {
                expectedAddresses: readonly string[];
                unexpectedAddresses: readonly string[];
            };
            [SOLANA_ERROR__TRANSACTION__ADDRESS_MISSING]: {
                index: number;
            };
            [SOLANA_ERROR__TRANSACTION__COMPUTE_UNIT_LIMIT_OUT_OF_RANGE]: {
                computeUnitLimit: number;
                maxComputeUnitLimit: number;
            };
            [SOLANA_ERROR__TRANSACTION__EXCEEDS_SIZE_LIMIT]: {
                transactionSize: Bytes;
                transactionSizeLimit: Bytes;
            };
            [SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_ADDRESS_LOOKUP_TABLE_CONTENTS_MISSING]: {
                lookupTableAddresses: readonly string[];
            };
            [SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_ADDRESS_LOOKUP_TABLE_INDEX_OUT_OF_RANGE]: {
                highestKnownIndex: number;
                highestRequestedIndex: number;
                lookupTableAddress: string;
            };
            [SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_INSTRUCTION_ACCOUNT_INDEX_OUT_OF_RANGE]: {
                index: number;
            };
            [SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_INSTRUCTION_PROGRAM_ADDRESS_NOT_FOUND]: {
                index: number;
            };
            [SOLANA_ERROR__TRANSACTION__FAILED_WHEN_SIMULATING_TO_ESTIMATE_COMPUTE_LIMIT]: Omit<
                RpcSimulateTransactionResult,
                'err'
            >;
            [SOLANA_ERROR__TRANSACTION__FAILED_WHEN_SIMULATING_TO_ESTIMATE_RESOURCE_LIMITS]: Omit<
                RpcSimulateTransactionResult,
                'err'
            >;
            [SOLANA_ERROR__TRANSACTION__INSTRUCTION_HEADERS_PAYLOADS_MISMATCH]: {
                numInstructionHeaders: number;
                numInstructionPayloads: number;
            };
            [SOLANA_ERROR__TRANSACTION__INVALID_CONFIG_MASK_PRIORITY_FEE_BITS]: {
                mask: number;
            };
            [SOLANA_ERROR__TRANSACTION__INVALID_CONFIG_VALUE_KIND]: {
                actualKind: 'u32' | 'u64';
                configName: string;
                expectedKind: 'u32' | 'u64';
            };
            [SOLANA_ERROR__TRANSACTION__INVALID_HEAP_SIZE]: {
                heapSize: number;
                maxHeapSize: number;
                minHeapSize: number;
                multipleOf: number;
            };
            [SOLANA_ERROR__TRANSACTION__INVALID_NONCE_ACCOUNT_INDEX]: {
                nonce: string;
                nonceAccountIndex: number;
                numberOfStaticAccounts: number;
            };
            [SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH]: {
                actualLength: number;
                expectedLength: number;
                scheme: number;
            };
            [SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNER_PUBLIC_KEY_LENGTH]: {
                actualLength: number;
                expectedLength: number;
                scheme: number;
            };
            [SOLANA_ERROR__TRANSACTION__INVOKED_PROGRAMS_CANNOT_PAY_FEES]: {
                programAddress: string;
            };
            [SOLANA_ERROR__TRANSACTION__INVOKED_PROGRAMS_MUST_NOT_BE_WRITABLE]: {
                programAddress: string;
            };
            [SOLANA_ERROR__TRANSACTION__MALFORMED_MESSAGE_BYTES]: {
                messageBytes: ReadonlyUint8Array;
            };
            [SOLANA_ERROR__TRANSACTION__MESSAGE_SIGNATURES_MISMATCH]: {
                numRequiredSignatures: number;
                signaturesLength: number;
                signerAddresses: readonly string[];
            };
            [SOLANA_ERROR__TRANSACTION__NONCE_ACCOUNT_CANNOT_BE_IN_LOOKUP_TABLE]: {
                nonce: string;
            };
            [SOLANA_ERROR__TRANSACTION__SIGNATURES_MISSING]: {
                addresses: readonly string[];
            };
            [SOLANA_ERROR__TRANSACTION__SIGNATURE_COUNT_TOO_HIGH_FOR_TRANSACTION_BYTES]: {
                numExpectedSignatures: number;
                transactionBytes: ReadonlyUint8Array;
                transactionBytesLength: number;
            };
            [SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNTS_IN_INSTRUCTION]: {
                actualCount: number;
                instructionIndex: number;
                maxAllowed: number;
            };
            [SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNT_ADDRESSES]: {
                actualCount: number;
                maxAllowed: number;
            };
            [SOLANA_ERROR__TRANSACTION__TOO_MANY_INSTRUCTIONS]: {
                actualCount: number;
                maxAllowed: number;
            };
            [SOLANA_ERROR__TRANSACTION__TOO_MANY_SIGNER_ADDRESSES]: {
                actualCount: number;
                maxAllowed: number;
            };
            [SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED]: {
                scheme: number;
            };
            [SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SIGNER_MISMATCH]: {
                actualBump: number;
                scheme: number;
                signerAddress: string;
            };
            [SOLANA_ERROR__TRANSACTION__UNEXPECTED_BYTES_AFTER_TYPED_SIGNATURES]: {
                numUnexpectedBytes: number;
            };
            [SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED]: {
                unsupportedVersion: number;
            };
            [SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_OUT_OF_RANGE]: {
                actualVersion: number;
            };
            [SOLANA_ERROR__TRANSACTION__VERSION_ZERO_MUST_BE_ENCODED_WITH_SIGNATURES_FIRST]: {
                firstByte: number;
                transactionBytes: ReadonlyUint8Array;
            };
            [SOLANA_ERROR__WALLET__ACCOUNT_NOT_AVAILABLE]: {
                address: string;
                walletName: string;
            };
            [SOLANA_ERROR__WALLET__FEATURE_VERSION_UNSUPPORTED]: {
                actualVersion: string;
                featureName: string;
                requiredVersion: string;
                walletName: string;
            };
            [SOLANA_ERROR__WALLET__INVALID_MESSAGE_SIGNATURE]: {
                address: string;
                walletName: string;
            };
            [SOLANA_ERROR__WALLET__INVALID_NUMBER_OF_OUTPUTS]: {
                actual: number;
                expected: number;
                featureName: string;
                walletName: string;
            };
            [SOLANA_ERROR__WALLET__INVALID_SIGN_IN_OUTPUT]: {
                address: string;
                walletName: string;
            };
            [SOLANA_ERROR__WALLET__NOT_CONNECTED]: {
                operation: string;
            };
            [SOLANA_ERROR__WALLET__NO_SIGNER_CONNECTED]: {
                status: string;
            };
        }
    >
>;

export function decodeEncodedContext(encodedContext: string): object {
    const decodedUrlString = __NODEJS__ ? Buffer.from(encodedContext, 'base64').toString('utf8') : atob(encodedContext);
    return Object.fromEntries(new URLSearchParams(decodedUrlString).entries());
}

function encodeValue(value: unknown): string {
    if (Array.isArray(value)) {
        const commaSeparatedValues = value.map(encodeValue).join('%2C%20' /* ", " */);
        return '%5B' /* "[" */ + commaSeparatedValues + /* "]" */ '%5D';
    } else if (typeof value === 'bigint') {
        return `${value}n`;
    } else {
        return encodeURIComponent(
            String(
                value != null && Object.getPrototypeOf(value) === null
                    ? // Plain objects with no prototype don't have a `toString` method.
                      // Convert them before stringifying them.
                      { ...(value as object) }
                    : value,
            ),
        );
    }
}

function encodeObjectContextEntry([key, value]: [string, unknown]): `${typeof key}=${string}` {
    return `${key}=${encodeValue(value)}`;
}

export function encodeContextObject(context: object): string {
    const searchParamsString = Object.entries(context).map(encodeObjectContextEntry).join('&');
    return __NODEJS__ ? Buffer.from(searchParamsString, 'utf8').toString('base64') : btoa(searchParamsString);
}
