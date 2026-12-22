import { address } from '@solana/addresses';
import type { ReadonlyUint8Array } from '@solana/codecs-core';
import {
    SOLANA_ERROR__TRANSACTION__EXCEEDS_SIZE_LIMIT,
    SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED,
    SolanaError,
} from '@solana/errors';
import { pipe } from '@solana/functional';
import type { Blockhash } from '@solana/rpc-types';
import {
    appendTransactionMessageInstruction,
    createTransactionMessage,
    setTransactionMessageFeePayer,
    setTransactionMessageLifetimeUsingBlockhash,
} from '@solana/transaction-messages';

import { compileTransaction } from '../compile-transaction';
import type { Transaction, TransactionMessageBytes } from '../transaction';
import {
    assertIsTransactionWithinSizeLimit,
    getTransactionSize,
    getTransactionSizeLimit,
    isTransactionWithinSizeLimit,
} from '../transaction-size';
import { LEGACY_TRANSACTION_SIZE_LIMIT, V1_TRANSACTION_SIZE_LIMIT } from '../transaction-size-limits';

const MOCK_BLOCKHASH = {
    blockhash: '11111111111111111111111111111111' as Blockhash,
    lastValidBlockHeight: 0n,
};

const SMALL_TRANSACTION_MESSAGE = pipe(
    createTransactionMessage({ version: 0 }),
    m => setTransactionMessageLifetimeUsingBlockhash(MOCK_BLOCKHASH, m),
    m => setTransactionMessageFeePayer(address('22222222222222222222222222222222222222222222'), m),
);

const SMALL_TRANSACTION = compileTransaction(SMALL_TRANSACTION_MESSAGE);

const OVERSIZED_TRANSACTION = compileTransaction(
    pipe(SMALL_TRANSACTION_MESSAGE, m =>
        appendTransactionMessageInstruction(
            {
                data: new Uint8Array(LEGACY_TRANSACTION_SIZE_LIMIT + 1),
                programAddress: address('33333333333333333333333333333333333333333333'),
            },
            m,
        ),
    ),
);

const SMALL_LEGACY_TRANSACTION_MESSAGE = pipe(
    createTransactionMessage({ version: 'legacy' }),
    m => setTransactionMessageLifetimeUsingBlockhash(MOCK_BLOCKHASH, m),
    m => setTransactionMessageFeePayer(address('22222222222222222222222222222222222222222222'), m),
);

const SMALL_LEGACY_TRANSACTION = compileTransaction(SMALL_LEGACY_TRANSACTION_MESSAGE);

// A single-signer legacy transaction whose size exceeds the legacy limit.
// Its first message byte is a `num_required_signatures` of 1, which must
// not be mistaken for a v1 version byte.
const LEGACY_TRANSACTION_OVER_LEGACY_LIMIT = compileTransaction(
    pipe(SMALL_LEGACY_TRANSACTION_MESSAGE, m =>
        appendTransactionMessageInstruction(
            {
                data: new Uint8Array(LEGACY_TRANSACTION_SIZE_LIMIT + 1),
                programAddress: address('33333333333333333333333333333333333333333333'),
            },
            m,
        ),
    ),
);

const SMALL_V1_TRANSACTION_MESSAGE = pipe(
    createTransactionMessage({ version: 1 }),
    m => setTransactionMessageLifetimeUsingBlockhash(MOCK_BLOCKHASH, m),
    m => setTransactionMessageFeePayer(address('22222222222222222222222222222222222222222222'), m),
);

// A v1 transaction whose size exceeds the legacy limit but is within the v1 limit.
const V1_TRANSACTION_OVER_LEGACY_LIMIT = compileTransaction(
    pipe(SMALL_V1_TRANSACTION_MESSAGE, m =>
        appendTransactionMessageInstruction(
            {
                data: new Uint8Array(LEGACY_TRANSACTION_SIZE_LIMIT + 1),
                programAddress: address('33333333333333333333333333333333333333333333'),
            },
            m,
        ),
    ),
);

// A v1 transaction whose size exceeds the v1 limit.
const V1_TRANSACTION_OVER_V1_LIMIT = compileTransaction(
    pipe(SMALL_V1_TRANSACTION_MESSAGE, m =>
        appendTransactionMessageInstruction(
            {
                data: new Uint8Array(V1_TRANSACTION_SIZE_LIMIT + 1),
                programAddress: address('33333333333333333333333333333333333333333333'),
            },
            m,
        ),
    ),
);

describe('getTransactionSize', () => {
    it('gets the size of a transaction', () => {
        expect(getTransactionSize(SMALL_TRANSACTION)).toBe(136);
    });

    it('gets the size of an oversized transaction', () => {
        expect(getTransactionSize(OVERSIZED_TRANSACTION)).toBe(1405);
    });
});

describe('getTransactionSizeLimit', () => {
    it('returns the legacy size limit for a single-signer legacy transaction', () => {
        expect(getTransactionSizeLimit(SMALL_LEGACY_TRANSACTION)).toBe(LEGACY_TRANSACTION_SIZE_LIMIT);
    });

    it('returns the legacy size limit for a v0 transaction', () => {
        expect(getTransactionSizeLimit(SMALL_TRANSACTION)).toBe(LEGACY_TRANSACTION_SIZE_LIMIT);
    });

    it('returns the v1 size limit for a v1 transaction', () => {
        expect(getTransactionSizeLimit(compileTransaction(SMALL_V1_TRANSACTION_MESSAGE))).toBe(
            V1_TRANSACTION_SIZE_LIMIT,
        );
    });

    it('throws for a transaction with an unsupported version', () => {
        const transaction: Transaction = {
            // A version byte for version 2: the version flag (0x80) set on 2.
            messageBytes: new Uint8Array([0x82]) as ReadonlyUint8Array as TransactionMessageBytes,
            signatures: {},
        };
        expect(() => getTransactionSizeLimit(transaction)).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED, { unsupportedVersion: 2 }),
        );
    });
});

describe('isTransactionWithinSizeLimit', () => {
    it('returns false for a single-signer legacy transaction whose size exceeds the legacy limit', () => {
        expect(isTransactionWithinSizeLimit(LEGACY_TRANSACTION_OVER_LEGACY_LIMIT)).toBe(false);
    });

    it('returns true when the transaction size is under the transaction size limit', () => {
        expect(isTransactionWithinSizeLimit(SMALL_TRANSACTION)).toBe(true);
    });

    it('returns false when the transaction size is above the transaction size limit', () => {
        expect(isTransactionWithinSizeLimit(OVERSIZED_TRANSACTION)).toBe(false);
    });

    it('returns true for a v1 transaction whose size exceeds the legacy limit but is within the v1 limit', () => {
        expect(isTransactionWithinSizeLimit(V1_TRANSACTION_OVER_LEGACY_LIMIT)).toBe(true);
    });

    it('returns false for a v1 transaction whose size exceeds the v1 limit', () => {
        expect(isTransactionWithinSizeLimit(V1_TRANSACTION_OVER_V1_LIMIT)).toBe(false);
    });
});

describe('assertIsTransactionWithinSizeLimit', () => {
    it('throws for a single-signer legacy transaction whose size exceeds the legacy limit', () => {
        expect(() => assertIsTransactionWithinSizeLimit(LEGACY_TRANSACTION_OVER_LEGACY_LIMIT)).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__EXCEEDS_SIZE_LIMIT, {
                transactionSize: 1403,
                transactionSizeLimit: LEGACY_TRANSACTION_SIZE_LIMIT,
            }),
        );
    });

    it('does not throw when the transaction size is under the transaction size limit', () => {
        expect(() => assertIsTransactionWithinSizeLimit(SMALL_TRANSACTION)).not.toThrow();
    });

    it('throws when the transaction size is above the transaction size limit', () => {
        expect(() => assertIsTransactionWithinSizeLimit(OVERSIZED_TRANSACTION)).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__EXCEEDS_SIZE_LIMIT, {
                transactionSize: 1405,
                transactionSizeLimit: LEGACY_TRANSACTION_SIZE_LIMIT,
            }),
        );
    });

    it('does not throw for a v1 transaction whose size exceeds the legacy limit but is within the v1 limit', () => {
        expect(() => assertIsTransactionWithinSizeLimit(V1_TRANSACTION_OVER_LEGACY_LIMIT)).not.toThrow();
    });

    it('throws for a v1 transaction whose size exceeds the v1 limit', () => {
        expect(() => assertIsTransactionWithinSizeLimit(V1_TRANSACTION_OVER_V1_LIMIT)).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__EXCEEDS_SIZE_LIMIT, {
                transactionSize: 4271,
                transactionSizeLimit: V1_TRANSACTION_SIZE_LIMIT,
            }),
        );
    });
});
