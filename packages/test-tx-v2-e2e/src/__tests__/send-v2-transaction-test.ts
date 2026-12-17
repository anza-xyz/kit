import {
    Address,
    assertIsSendableTransaction,
    assertIsTransactionWithBlockhashLifetime,
    generateKeyPairSigner,
    getBase64EncodedWireTransaction,
    getBase64Encoder,
    getSignatureFromTransaction,
    getTransactionDecoder,
    getTransactionSize,
    getTransactionSizeLimit,
    sendAndConfirmTransactionFactory,
    Signature,
    signTransactionMessageWithSigners,
    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SEND_TRANSACTION_PREFLIGHT_FAILURE,
    SOLANA_ERROR__TRANSACTION_ERROR__SIGNATURE_FAILURE,
    Transaction,
} from '@solana/kit';

import {
    createV2TransactionMessage,
    fund,
    generateMlDsa44Signer,
    getMlDsa44Signature,
    getTransferSolInstruction,
    MlDsa44Signer,
    rpc,
    rpcSubscriptions,
} from './__setup__';

const sendAndConfirmTransaction = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });

async function generateAddress(): Promise<Address> {
    return (await generateKeyPairSigner()).address;
}

async function getBalance(address: Address) {
    const { value } = await rpc.getBalance(address, { commitment: 'confirmed' }).send();
    return value;
}

async function expectTransactionInHistory(id: Signature, sent: Transaction) {
    const response = await rpc
        .getTransaction(id, { commitment: 'confirmed', encoding: 'base64', maxSupportedTransactionVersion: 2 })
        .send();
    expect(response).not.toBeNull();
    expect(response!.version).toBe(2);
    expect(response!.meta?.err).toBeNull();
    const decoded = getTransactionDecoder().decode(getBase64Encoder().encode(response!.transaction[0]));
    // The decoder can't recover the lifetime constraint, so compare the wire contents.
    expect(decoded).toStrictEqual({ messageBytes: sent.messageBytes, signatures: sent.signatures });
}

describe('v2 transactions', () => {
    it('sends and confirms a transaction signed by an Ed25519 fee payer', async () => {
        expect.assertions(5);
        const feePayer = await generateKeyPairSigner();
        const recipient = await generateAddress();
        await fund(feePayer.address);

        const message = await createV2TransactionMessage(feePayer, [
            getTransferSolInstruction(feePayer.address, recipient, 10_000_000n),
        ]);
        const transaction = await signTransactionMessageWithSigners(message);
        assertIsTransactionWithBlockhashLifetime(transaction);
        await sendAndConfirmTransaction(transaction, { commitment: 'confirmed' });

        await expect(getBalance(recipient)).resolves.toBe(10_000_000n);
        await expectTransactionInHistory(getSignatureFromTransaction(transaction), transaction);
    });

    it('sends and confirms a transaction signed by an ML-DSA-44 fee payer', async () => {
        expect.assertions(6);
        const feePayer = await generateMlDsa44Signer();
        const recipient = await generateAddress();
        await fund(feePayer.address);

        const message = await createV2TransactionMessage(feePayer, [
            getTransferSolInstruction(feePayer.address, recipient, 10_000_000n),
        ]);
        const transaction = await signTransactionMessageWithSigners(message);
        assertIsTransactionWithBlockhashLifetime(transaction);
        // A single ML-DSA-44 typed signature is 3,734 bytes.
        expect(getTransactionSize(transaction)).toBeGreaterThan(3_734);
        await sendAndConfirmTransaction(transaction, { commitment: 'confirmed' });

        await expect(getBalance(recipient)).resolves.toBe(10_000_000n);
        await expectTransactionInHistory(getSignatureFromTransaction(transaction), transaction);
    });

    it('sends and confirms a transaction with an ML-DSA-44 fee payer and an Ed25519 signer', async () => {
        expect.assertions(7);
        const feePayer = await generateMlDsa44Signer();
        const sender = await generateKeyPairSigner();
        const recipient = await generateAddress();
        await Promise.all([fund(feePayer.address), fund(sender.address)]);

        const message = await createV2TransactionMessage(feePayer, [
            getTransferSolInstruction(sender, recipient, 5_000_000n),
        ]);
        const transaction = await signTransactionMessageWithSigners(message);
        assertIsTransactionWithBlockhashLifetime(transaction);
        expect(Object.keys(transaction.signatures)).toStrictEqual([feePayer.address, sender.address]);
        expect(getTransactionSize(transaction)).toBeLessThanOrEqual(getTransactionSizeLimit(transaction));
        await sendAndConfirmTransaction(transaction, { commitment: 'confirmed' });

        await expect(getBalance(recipient)).resolves.toBe(5_000_000n);
        await expectTransactionInHistory(getSignatureFromTransaction(transaction), transaction);
    });

    it('sends and confirms a transaction larger than 4,096 bytes with two ML-DSA-44 signers', async () => {
        expect.assertions(6);
        const feePayer = await generateMlDsa44Signer();
        const sender = await generateMlDsa44Signer();
        const recipient = await generateAddress();
        await Promise.all([fund(feePayer.address), fund(sender.address)]);

        const message = await createV2TransactionMessage(feePayer, [
            getTransferSolInstruction(sender, recipient, 5_000_000n),
        ]);
        const transaction = await signTransactionMessageWithSigners(message);
        assertIsTransactionWithBlockhashLifetime(transaction);
        // Two ML-DSA-44 typed signatures alone take 7,468 bytes, which only fit within the SIMD-0742 size limit.
        expect(getTransactionSize(transaction)).toBeGreaterThan(2 * 3_734);
        assertIsSendableTransaction(transaction);
        await sendAndConfirmTransaction(transaction, { commitment: 'confirmed' });

        await expect(getBalance(recipient)).resolves.toBe(5_000_000n);
        await expectTransactionInHistory(getSignatureFromTransaction(transaction), transaction);
    });

    describe('transaction IDs', () => {
        it('identifies a v2 transaction by the ID that the RPC returns for it', async () => {
            expect.assertions(6);
            const feePayer = await generateMlDsa44Signer();
            const recipient = await generateAddress();
            await fund(feePayer.address);

            const message = await createV2TransactionMessage(feePayer, [
                getTransferSolInstruction(feePayer.address, recipient, 10_000_000n),
            ]);
            const transaction = await signTransactionMessageWithSigners(message);
            assertIsTransactionWithBlockhashLifetime(transaction);
            const transactionId = getSignatureFromTransaction(transaction);

            await expect(
                rpc.sendTransaction(getBase64EncodedWireTransaction(transaction), { encoding: 'base64' }).send(),
            ).resolves.toBe(transactionId);
            // The validator drops the resent duplicate, so this only waits for the confirmation.
            await sendAndConfirmTransaction(transaction, { commitment: 'confirmed', skipPreflight: true });

            const history = await rpc.getSignaturesForAddress(recipient, { commitment: 'confirmed' }).send();
            expect(history.map(({ signature }) => signature)).toStrictEqual([transactionId]);
            await expectTransactionInHistory(transactionId, transaction);
        });
    });

    describe('signature verification', () => {
        let feePayer: MlDsa44Signer;
        let recipient: Address;
        beforeAll(async () => {
            feePayer = await generateMlDsa44Signer();
            recipient = await generateAddress();
            await fund(feePayer.address);
        });

        async function createSignedTransfer(amount: bigint) {
            const message = await createV2TransactionMessage(feePayer, [
                getTransferSolInstruction(feePayer.address, recipient, amount),
            ]);
            return await signTransactionMessageWithSigners(message);
        }

        async function expectSignatureFailure(transaction: Transaction) {
            await expect(
                rpc.sendTransaction(getBase64EncodedWireTransaction(transaction), { encoding: 'base64' }).send(),
            ).rejects.toMatchObject({
                cause: { context: { __code: SOLANA_ERROR__TRANSACTION_ERROR__SIGNATURE_FAILURE } },
                context: { __code: SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SEND_TRANSACTION_PREFLIGHT_FAILURE },
            });
        }

        it('rejects an ML-DSA-44 typed signature whose bump does not derive the signer address', async () => {
            expect.assertions(1);
            const transaction = await createSignedTransfer(1_000_000n);
            const tampered = {
                ...transaction,
                signatures: {
                    ...transaction.signatures,
                    [feePayer.address]: getMlDsa44Signature(feePayer, transaction, {
                        bump: (feePayer.bump + 255) % 256,
                    }),
                },
            };
            await expectSignatureFailure(tampered);
        });

        it("rejects an ML-DSA-44 signature that doesn't use the signer's address as its context", async () => {
            expect.assertions(1);
            const transaction = await createSignedTransfer(1_000_000n);
            const withoutContext = {
                ...transaction,
                signatures: {
                    ...transaction.signatures,
                    [feePayer.address]: getMlDsa44Signature(feePayer, transaction, { context: new Uint8Array() }),
                },
            };
            await expectSignatureFailure(withoutContext);
        });

        it('rejects an ML-DSA-44 signature over a different message', async () => {
            expect.assertions(1);
            const [signed, other] = await Promise.all([
                createSignedTransfer(1_000_000n),
                createSignedTransfer(2_000_000n),
            ]);
            await expectSignatureFailure({ ...other, signatures: signed.signatures });
        });
    });
});
