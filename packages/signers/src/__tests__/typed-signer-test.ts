import '@solana/test-matchers/toBeFrozenObject';

import { Address, getAddressEncoder } from '@solana/addresses';
import { ReadonlyUint8Array } from '@solana/codecs-core';
import {
    SOLANA_ERROR__SIGNER__TYPED_SIGNER_CANNOT_SIGN_TRANSACTION_VERSION,
    SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH,
    SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNER_PUBLIC_KEY_LENGTH,
    SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED,
    SolanaError,
} from '@solana/errors';
import { AccountRole } from '@solana/instructions';
import type { Blockhash } from '@solana/rpc-types';
import {
    appendTransactionMessageInstruction,
    createTransactionMessage,
    setTransactionMessageConfig,
    setTransactionMessageLifetimeUsingBlockhash,
} from '@solana/transaction-messages';
import {
    ED25519_SIGNATURE_SCHEME,
    encodeTypedSignature,
    getTransactionDecoder,
    getTransactionEncoder,
    getTypedSignerAddress,
    ML_DSA_44_SIGNATURE_SCHEME,
    Transaction,
    TransactionWithinSizeLimit,
    TransactionWithLifetime,
    TypedSignatureBytes,
} from '@solana/transactions';

import { setTransactionMessageFeePayerSigner } from '../fee-payer-signer';
import { signTransactionMessageWithSigners } from '../sign-transaction';
import { createTypedSigner, TypedSigner } from '../typed-signer';

const ML_DSA_44_PUBLIC_KEY_LENGTH = 1312;
const ML_DSA_44_SIGNATURE_LENGTH = 2420;

function getMockTransaction(firstMessageByte: number) {
    return {
        messageBytes: new Uint8Array([firstMessageByte, 1, 2, 3]),
        signatures: {},
    } as unknown as Transaction & TransactionWithinSizeLimit & TransactionWithLifetime;
}

describe('createTypedSigner', () => {
    const publicKey = new Uint8Array(ML_DSA_44_PUBLIC_KEY_LENGTH).fill(7);
    const signature = new Uint8Array(ML_DSA_44_SIGNATURE_LENGTH).fill(9);
    let sign: jest.Mock<ReadonlyUint8Array, [ReadonlyUint8Array, ReadonlyUint8Array]>;
    let signer: TypedSigner;
    beforeEach(async () => {
        sign = jest.fn().mockReturnValue(signature);
        signer = await createTypedSigner({ publicKey, scheme: ML_DSA_44_SIGNATURE_SCHEME, sign });
    });

    it('derives the address and canonical bump of the typed signer', async () => {
        expect.assertions(4);
        const [expectedAddress, expectedBump] = await getTypedSignerAddress({
            publicKey,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
        });
        expect(signer.address).toBe(expectedAddress);
        expect(signer.bump).toBe(expectedBump);
        expect(signer.publicKey).toBe(publicKey);
        expect(signer.scheme).toBe(ML_DSA_44_SIGNATURE_SCHEME);
    });

    it('freezes the created signer', () => {
        expect(signer).toBeFrozenObject();
    });

    it('rejects an unsupported signature scheme', async () => {
        expect.assertions(1);
        await expect(
            createTypedSigner({
                publicKey,
                // @ts-expect-error Scheme 2 is not supported.
                scheme: 2,
                sign,
            }),
        ).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED, { scheme: 2 }),
        );
    });

    it('rejects the Ed25519 signature scheme', async () => {
        expect.assertions(1);
        await expect(
            createTypedSigner({
                publicKey: new Uint8Array(32),
                // @ts-expect-error Ed25519 does not use typed signers.
                scheme: ED25519_SIGNATURE_SCHEME,
                sign,
            }),
        ).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__TYPED_SIGNATURE_SCHEME_NOT_SUPPORTED, {
                scheme: ED25519_SIGNATURE_SCHEME,
            }),
        );
    });

    it('rejects a public key of the wrong length', async () => {
        expect.assertions(1);
        await expect(
            createTypedSigner({
                publicKey: new Uint8Array(32),
                scheme: ML_DSA_44_SIGNATURE_SCHEME,
                sign,
            }),
        ).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNER_PUBLIC_KEY_LENGTH, {
                actualLength: 32,
                expectedLength: ML_DSA_44_PUBLIC_KEY_LENGTH,
                scheme: ML_DSA_44_SIGNATURE_SCHEME,
            }),
        );
    });

    it('signs the message bytes of v2 transactions and returns typed signatures', async () => {
        expect.assertions(6);
        const transactions = [getMockTransaction(0x82), getMockTransaction(0x82)];
        const signatureDictionaries = await signer.signTransactions(transactions);

        expect(sign).toHaveBeenCalledTimes(2);
        expect(sign).toHaveBeenCalledWith(transactions[0].messageBytes, getAddressEncoder().encode(signer.address));
        const expectedTypedSignature = encodeTypedSignature({
            bump: signer.bump,
            publicKey,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
            signature,
        });
        expect(signatureDictionaries[0]).toStrictEqual({ [signer.address]: expectedTypedSignature });
        expect(signatureDictionaries[1]).toStrictEqual({ [signer.address]: expectedTypedSignature });
        expect(signatureDictionaries[0]).toBeFrozenObject();
        expect(signatureDictionaries[1]).toBeFrozenObject();
    });

    it("passes the signer's address as the signing context", async () => {
        expect.assertions(2);
        await signer.signTransactions([getMockTransaction(0x82)]);
        const [[, context]] = sign.mock.calls;
        expect(context).toStrictEqual(getAddressEncoder().encode(signer.address));
        expect(context).toHaveLength(32);
    });

    it('accepts a signing function that returns a promise', async () => {
        expect.assertions(1);
        const asyncSigner = await createTypedSigner({
            publicKey,
            scheme: ML_DSA_44_SIGNATURE_SCHEME,
            sign: () => Promise.resolve(signature),
        });
        const [signatureDictionary] = await asyncSigner.signTransactions([getMockTransaction(0x82)]);
        expect(signatureDictionary[asyncSigner.address]).toHaveLength(
            1 + 1 + ML_DSA_44_PUBLIC_KEY_LENGTH + ML_DSA_44_SIGNATURE_LENGTH,
        );
    });

    it.each<[string, number, number | 'legacy']>([
        ['legacy', 0x00, 'legacy'],
        ['v0', 0x80, 0],
        ['v1', 0x81, 1],
    ])('refuses to sign a %s transaction', async (_, firstMessageByte, version) => {
        expect.assertions(2);
        await expect(signer.signTransactions([getMockTransaction(firstMessageByte)])).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__SIGNER__TYPED_SIGNER_CANNOT_SIGN_TRANSACTION_VERSION, {
                address: signer.address,
                version,
            }),
        );
        expect(sign).not.toHaveBeenCalled();
    });

    it('throws when the signing function returns a signature of the wrong length', async () => {
        expect.assertions(1);
        sign.mockReturnValue(new Uint8Array(64));
        await expect(signer.signTransactions([getMockTransaction(0x82)])).rejects.toThrow(
            new SolanaError(SOLANA_ERROR__TRANSACTION__INVALID_TYPED_SIGNATURE_LENGTH, {
                actualLength: 1 + 1 + ML_DSA_44_PUBLIC_KEY_LENGTH + 64,
                expectedLength: 1 + 1 + ML_DSA_44_PUBLIC_KEY_LENGTH + ML_DSA_44_SIGNATURE_LENGTH,
                scheme: ML_DSA_44_SIGNATURE_SCHEME,
            }),
        );
    });

    it('signs a v2 transaction message as its fee payer', async () => {
        expect.assertions(3);
        const recipient = '22222222222222222222222222222222222222222222' as Address;
        const transactionMessage = appendTransactionMessageInstruction(
            {
                accounts: [
                    { address: signer.address, role: AccountRole.WRITABLE_SIGNER },
                    { address: recipient, role: AccountRole.WRITABLE },
                ],
                programAddress: '11111111111111111111111111111111' as Address,
            },
            setTransactionMessageConfig(
                { computeUnitLimit: 10_000 },
                setTransactionMessageLifetimeUsingBlockhash(
                    { blockhash: '11111111111111111111111111111111' as Blockhash, lastValidBlockHeight: 0n },
                    setTransactionMessageFeePayerSigner(signer, createTransactionMessage({ version: 2 })),
                ),
            ),
        );

        const transaction = await signTransactionMessageWithSigners(transactionMessage);

        expect(sign).toHaveBeenCalledWith(transaction.messageBytes, getAddressEncoder().encode(signer.address));
        const typedSignature = transaction.signatures[signer.address] as unknown as TypedSignatureBytes;
        expect(typedSignature).toStrictEqual(
            encodeTypedSignature({ bump: signer.bump, publicKey, scheme: ML_DSA_44_SIGNATURE_SCHEME, signature }),
        );
        // The typed signature survives a round trip through the wire format.
        expect(getTransactionDecoder().decode(getTransactionEncoder().encode(transaction))).toStrictEqual({
            messageBytes: transaction.messageBytes,
            signatures: transaction.signatures,
        });
    });
});
