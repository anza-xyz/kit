import { address } from '@solana/addresses';
import { SOLANA_ERROR__TRANSACTION__EXCEEDS_SIZE_LIMIT, SolanaError } from '@solana/errors';
import { pipe } from '@solana/functional';
import { AccountRole } from '@solana/instructions';
import type { Blockhash } from '@solana/rpc-types';
import {
    appendTransactionMessageInstruction,
    createTransactionMessage,
    setTransactionMessageFeePayer,
    setTransactionMessageLifetimeUsingBlockhash,
} from '@solana/transaction-messages';

import {
    assertIsTransactionMessageWithinSizeLimit,
    getTransactionMessageSize,
    getTransactionMessageSizeLimit,
    isTransactionMessageWithinSizeLimit,
} from '../transaction-message-size';
import { LEGACY_TRANSACTION_SIZE_LIMIT, V1_TRANSACTION_SIZE_LIMIT } from '../transaction-size-limits';
import { ED25519_SIGNATURE_SCHEME, getTypedSignatureLength, ML_DSA_44_SIGNATURE_SCHEME } from '../typed-signatures';

const MOCK_BLOCKHASH = {
    blockhash: '11111111111111111111111111111111' as Blockhash,
    lastValidBlockHeight: 0n,
};

const SMALL_TRANSACTION_MESSAGE = pipe(
    createTransactionMessage({ version: 0 }),
    m => setTransactionMessageLifetimeUsingBlockhash(MOCK_BLOCKHASH, m),
    m => setTransactionMessageFeePayer(address('22222222222222222222222222222222222222222222'), m),
);

const OVERSIZED_TRANSACTION_MESSAGE = pipe(SMALL_TRANSACTION_MESSAGE, m =>
    appendTransactionMessageInstruction(
        {
            data: new Uint8Array(LEGACY_TRANSACTION_SIZE_LIMIT + 1),
            programAddress: address('33333333333333333333333333333333333333333333'),
        },
        m,
    ),
);

const SMALL_V1_TRANSACTION_MESSAGE = pipe(
    createTransactionMessage({ version: 1 }),
    m => setTransactionMessageLifetimeUsingBlockhash(MOCK_BLOCKHASH, m),
    m => setTransactionMessageFeePayer(address('22222222222222222222222222222222222222222222'), m),
);

const SMALL_V2_TRANSACTION_MESSAGE = pipe(
    createTransactionMessage({ version: 2 }),
    m => setTransactionMessageLifetimeUsingBlockhash(MOCK_BLOCKHASH, m),
    m => setTransactionMessageFeePayer(address('22222222222222222222222222222222222222222222'), m),
);

describe('getTransactionMessageSizeLimit', () => {
    it('returns LEGACY_TRANSACTION_SIZE_LIMIT for a legacy transaction message', () => {
        const legacyMessage = pipe(createTransactionMessage({ version: 'legacy' }), m =>
            setTransactionMessageFeePayer(address('22222222222222222222222222222222222222222222'), m),
        );
        expect(getTransactionMessageSizeLimit(legacyMessage)).toBe(LEGACY_TRANSACTION_SIZE_LIMIT);
    });

    it('returns LEGACY_TRANSACTION_SIZE_LIMIT for a v0 transaction message', () => {
        expect(getTransactionMessageSizeLimit(SMALL_TRANSACTION_MESSAGE)).toBe(LEGACY_TRANSACTION_SIZE_LIMIT);
    });

    it('returns V1_TRANSACTION_SIZE_LIMIT for a v1 transaction message', () => {
        expect(getTransactionMessageSizeLimit(SMALL_V1_TRANSACTION_MESSAGE)).toBe(V1_TRANSACTION_SIZE_LIMIT);
    });

    it('returns V1_TRANSACTION_SIZE_LIMIT for a v2 transaction message', () => {
        expect(getTransactionMessageSizeLimit(SMALL_V2_TRANSACTION_MESSAGE)).toBe(V1_TRANSACTION_SIZE_LIMIT);
    });
});

describe('getTransactionMessageSize', () => {
    it('gets the size of a compilable transaction message', () => {
        expect(getTransactionMessageSize(SMALL_TRANSACTION_MESSAGE)).toBe(136);
    });

    it('gets the size of an oversized compilable transaction message', () => {
        expect(getTransactionMessageSize(OVERSIZED_TRANSACTION_MESSAGE)).toBe(1405);
    });

    describe('for a v2 transaction message with typed signers', () => {
        const ML_DSA_44_EXTRA_SIZE =
            getTypedSignatureLength(ML_DSA_44_SIGNATURE_SCHEME) - getTypedSignatureLength(ED25519_SIGNATURE_SCHEME);
        const TYPED_SIGNER = {
            address: address('44444444444444444444444444444444444444444444'),
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
        };
        const OTHER_TYPED_SIGNER = {
            address: address('55555555555555555555555555555555555555555555'),
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
        };
        const PROGRAM_ADDRESS = address('33333333333333333333333333333333333333333333');

        it('adds the typed signature of an ML-DSA-44 fee payer', () => {
            const message = pipe(SMALL_V2_TRANSACTION_MESSAGE, m =>
                setTransactionMessageFeePayer(TYPED_SIGNER.address, m),
            );
            expect(getTransactionMessageSize({ ...message, feePayer: TYPED_SIGNER })).toBe(
                getTransactionMessageSize(message) + ML_DSA_44_EXTRA_SIZE,
            );
            expect(getTransactionMessageSize({ ...message, feePayer: { address: TYPED_SIGNER.address } })).toBe(
                getTransactionMessageSize(message),
            );
        });

        it('adds the typed signatures of ML-DSA-44 signers in instruction accounts', () => {
            const signerAccounts = [
                { address: TYPED_SIGNER.address, role: AccountRole.READONLY_SIGNER, signer: TYPED_SIGNER },
                { address: OTHER_TYPED_SIGNER.address, role: AccountRole.READONLY_SIGNER, signer: OTHER_TYPED_SIGNER },
            ];
            const message = pipe(SMALL_V2_TRANSACTION_MESSAGE, m =>
                appendTransactionMessageInstruction({ accounts: signerAccounts, programAddress: PROGRAM_ADDRESS }, m),
            );
            const messageWithAddresses = pipe(SMALL_V2_TRANSACTION_MESSAGE, m =>
                appendTransactionMessageInstruction(
                    {
                        accounts: signerAccounts.map(({ address, role }) => ({ address, role })),
                        programAddress: PROGRAM_ADDRESS,
                    },
                    m,
                ),
            );
            expect(getTransactionMessageSize(message)).toBe(
                getTransactionMessageSize(messageWithAddresses) + 2 * ML_DSA_44_EXTRA_SIZE,
            );
        });

        it('counts a signer that appears more than once only once', () => {
            const signerAccount = {
                address: TYPED_SIGNER.address,
                role: AccountRole.READONLY_SIGNER,
                signer: TYPED_SIGNER,
            };
            const messageWithAddress = pipe(SMALL_V2_TRANSACTION_MESSAGE, m =>
                setTransactionMessageFeePayer(TYPED_SIGNER.address, m),
            );
            const message = pipe({ ...messageWithAddress, feePayer: TYPED_SIGNER }, m =>
                appendTransactionMessageInstruction(
                    { accounts: [signerAccount, signerAccount], programAddress: PROGRAM_ADDRESS },
                    m,
                ),
            );
            expect(getTransactionMessageSize(message)).toBe(
                getTransactionMessageSize(
                    appendTransactionMessageInstruction(
                        {
                            accounts: [
                                { address: TYPED_SIGNER.address, role: AccountRole.READONLY_SIGNER },
                                { address: TYPED_SIGNER.address, role: AccountRole.READONLY_SIGNER },
                            ],
                            programAddress: PROGRAM_ADDRESS,
                        },
                        messageWithAddress,
                    ),
                ) + ML_DSA_44_EXTRA_SIZE,
            );
        });

        it('does not count a signer attached to an account that does not sign', () => {
            const readonlyAccount = { address: TYPED_SIGNER.address, role: AccountRole.READONLY, signer: TYPED_SIGNER };
            const message = pipe(SMALL_V2_TRANSACTION_MESSAGE, m =>
                appendTransactionMessageInstruction(
                    { accounts: [readonlyAccount], programAddress: PROGRAM_ADDRESS },
                    m,
                ),
            );
            expect(getTransactionMessageSize(message)).toBe(
                getTransactionMessageSize(
                    appendTransactionMessageInstruction(
                        {
                            accounts: [{ address: TYPED_SIGNER.address, role: AccountRole.READONLY }],
                            programAddress: PROGRAM_ADDRESS,
                        },
                        SMALL_V2_TRANSACTION_MESSAGE,
                    ),
                ),
            );
        });

        it('does not change the size of a v1 message', () => {
            const message = pipe(SMALL_V1_TRANSACTION_MESSAGE, m =>
                setTransactionMessageFeePayer(TYPED_SIGNER.address, m),
            );
            expect(getTransactionMessageSize({ ...message, feePayer: TYPED_SIGNER })).toBe(
                getTransactionMessageSize(message),
            );
        });
    });
});

describe('isTransactionMessageWithinSizeLimit', () => {
    it('returns true when the compiled size is under the transaction size limit', () => {
        expect(isTransactionMessageWithinSizeLimit(SMALL_TRANSACTION_MESSAGE)).toBe(true);
    });

    it('returns false when the compiled size is above the transaction size limit', () => {
        expect(isTransactionMessageWithinSizeLimit(OVERSIZED_TRANSACTION_MESSAGE)).toBe(false);
    });

    it('returns true for a v1 message whose size exceeds the legacy limit but is within the v1 limit', () => {
        const v1MessageOverLegacyLimit = pipe(SMALL_V1_TRANSACTION_MESSAGE, m =>
            appendTransactionMessageInstruction(
                {
                    data: new Uint8Array(LEGACY_TRANSACTION_SIZE_LIMIT + 1),
                    programAddress: address('33333333333333333333333333333333333333333333'),
                },
                m,
            ),
        );
        expect(isTransactionMessageWithinSizeLimit(v1MessageOverLegacyLimit)).toBe(true);
    });

    it('returns false for a v1 message whose size exceeds the v1 limit', () => {
        const v1MessageOverV1Limit = pipe(SMALL_V1_TRANSACTION_MESSAGE, m =>
            appendTransactionMessageInstruction(
                {
                    data: new Uint8Array(V1_TRANSACTION_SIZE_LIMIT + 1),
                    programAddress: address('33333333333333333333333333333333333333333333'),
                },
                m,
            ),
        );
        expect(isTransactionMessageWithinSizeLimit(v1MessageOverV1Limit)).toBe(false);
    });

    it('returns false for a v2 message whose size exceeds the v1 limit', () => {
        const v2MessageOverV1Limit = pipe(SMALL_V2_TRANSACTION_MESSAGE, m =>
            appendTransactionMessageInstruction(
                {
                    data: new Uint8Array(V1_TRANSACTION_SIZE_LIMIT + 1),
                    programAddress: address('33333333333333333333333333333333333333333333'),
                },
                m,
            ),
        );
        expect(isTransactionMessageWithinSizeLimit(v2MessageOverV1Limit)).toBe(false);
    });

    it('returns false for a v2 message that only exceeds the v1 limit once its typed signatures are counted', () => {
        const typedFeePayer = {
            address: address('44444444444444444444444444444444444444444444'),
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
        };
        const v2MessageWithAddressFeePayer = pipe(
            SMALL_V2_TRANSACTION_MESSAGE,
            m => setTransactionMessageFeePayer(typedFeePayer.address, m),
            m =>
                appendTransactionMessageInstruction(
                    {
                        data: new Uint8Array(V1_TRANSACTION_SIZE_LIMIT - 200),
                        programAddress: address('33333333333333333333333333333333333333333333'),
                    },
                    m,
                ),
        );
        expect(isTransactionMessageWithinSizeLimit(v2MessageWithAddressFeePayer)).toBe(true);
        const v2MessageWithTypedFeePayer = { ...v2MessageWithAddressFeePayer, feePayer: typedFeePayer };
        expect(isTransactionMessageWithinSizeLimit(v2MessageWithTypedFeePayer)).toBe(false);
    });
});

describe('assertIsTransactionMessageWithinSizeLimit', () => {
    it('does not throw when the compiled size is under the transaction size limit', () => {
        expect(() => assertIsTransactionMessageWithinSizeLimit(SMALL_TRANSACTION_MESSAGE)).not.toThrow();
    });

    it('throws when the compiled size is above the transaction size limit', () => {
        expect(() => assertIsTransactionMessageWithinSizeLimit(OVERSIZED_TRANSACTION_MESSAGE)).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__EXCEEDS_SIZE_LIMIT, {
                transactionSize: 1405,
                transactionSizeLimit: LEGACY_TRANSACTION_SIZE_LIMIT,
            }),
        );
    });

    it('does not throw for a v1 message whose size exceeds the legacy limit but is within the v1 limit', () => {
        const v1MessageOverLegacyLimit = pipe(SMALL_V1_TRANSACTION_MESSAGE, m =>
            appendTransactionMessageInstruction(
                {
                    data: new Uint8Array(LEGACY_TRANSACTION_SIZE_LIMIT + 1),
                    programAddress: address('33333333333333333333333333333333333333333333'),
                },
                m,
            ),
        );
        expect(() => assertIsTransactionMessageWithinSizeLimit(v1MessageOverLegacyLimit)).not.toThrow();
    });

    it('throws for a v1 message whose size exceeds the v1 limit', () => {
        const v1MessageOverV1Limit = pipe(SMALL_V1_TRANSACTION_MESSAGE, m =>
            appendTransactionMessageInstruction(
                {
                    data: new Uint8Array(V1_TRANSACTION_SIZE_LIMIT + 1),
                    programAddress: address('33333333333333333333333333333333333333333333'),
                },
                m,
            ),
        );
        expect(() => assertIsTransactionMessageWithinSizeLimit(v1MessageOverV1Limit)).toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__EXCEEDS_SIZE_LIMIT, {
                transactionSize: 8367,
                transactionSizeLimit: V1_TRANSACTION_SIZE_LIMIT,
            }),
        );
    });
});
