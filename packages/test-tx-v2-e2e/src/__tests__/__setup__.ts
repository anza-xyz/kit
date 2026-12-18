import { ml_dsa44 } from '@noble/post-quantum/ml-dsa.js';
import {
    AccountRole,
    Address,
    airdropFactory,
    appendTransactionMessageInstructions,
    createSolanaRpc,
    createSolanaRpcSubscriptions,
    createTransactionMessage,
    createTypedSigner,
    encodeTypedSignature,
    getAddressEncoder,
    Instruction,
    lamports,
    ML_DSA_44_SIGNATURE_SCHEME,
    pipe,
    ReadonlyUint8Array,
    setTransactionMessageConfig,
    setTransactionMessageFeePayerSigner,
    setTransactionMessageLifetimeUsingBlockhash,
    SignatureBytes,
    Transaction,
    TransactionSigner,
    TypedSigner,
} from '@solana/kit';

// Ports used by `scripts/start-tx-v2-test-validator.sh`.
export const rpc = createSolanaRpc('http://127.0.0.1:18899');
export const rpcSubscriptions = createSolanaRpcSubscriptions('ws://127.0.0.1:18900');

const airdrop = airdropFactory({ rpc, rpcSubscriptions });

export async function fund(recipientAddress: Address, amount = 1_000_000_000n) {
    await airdrop({ commitment: 'confirmed', lamports: lamports(amount), recipientAddress });
}

export function getTransferSolInstruction(source: Address | TransactionSigner, destination: Address, amount: bigint) {
    const data = new Uint8Array(12);
    const view = new DataView(data.buffer);
    view.setUint32(0, 2 /* Transfer */, true);
    view.setBigUint64(4, amount, true);
    return {
        accounts: [
            typeof source === 'string'
                ? { address: source, role: AccountRole.WRITABLE_SIGNER }
                : { address: source.address, role: AccountRole.WRITABLE_SIGNER, signer: source },
            { address: destination, role: AccountRole.WRITABLE },
        ],
        data,
        programAddress: '11111111111111111111111111111111' as Address,
    };
}

/**
 * A v2 transaction message with a blockhash lifetime and the config every v1-format message needs on this validator:
 * without a loaded accounts data size limit, it defaults to 0 and every transaction fails.
 */
export async function createV2TransactionMessage(feePayer: TransactionSigner, instructions: readonly Instruction[]) {
    const { value: latestBlockhash } = await rpc.getLatestBlockhash({ commitment: 'confirmed' }).send();
    return pipe(
        createTransactionMessage({ version: 2 }),
        m => setTransactionMessageFeePayerSigner(feePayer, m),
        m => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, m),
        m => setTransactionMessageConfig({ computeUnitLimit: 10_000, loadedAccountsDataSizeLimit: 64 * 1024 }, m),
        m => appendTransactionMessageInstructions(instructions, m),
    );
}

export type MlDsa44Signer = Readonly<{ secretKey: Uint8Array }> & TypedSigner;

/**
 * Generates an ML-DSA-44 typed signer. Kit doesn't implement ML-DSA, so it signs with `@noble/post-quantum`. The secret
 * key is exposed so that tests can produce invalid typed signatures.
 */
export async function generateMlDsa44Signer(): Promise<MlDsa44Signer> {
    const { publicKey, secretKey } = ml_dsa44.keygen(crypto.getRandomValues(new Uint8Array(32)));
    const signer = await createTypedSigner({
        publicKey,
        scheme: ML_DSA_44_SIGNATURE_SCHEME,
        sign: (message, context) => ml_dsa44.sign(message as Uint8Array, secretKey, { context: context as Uint8Array }),
    });
    return { ...signer, secretKey };
}

/**
 * Signs a transaction with an ML-DSA-44 signer outside of `createTypedSigner`, so that tests can produce invalid typed
 * signatures. By default, it uses the signer's canonical bump and its address as the signing context.
 */
export function getMlDsa44Signature(
    signer: MlDsa44Signer,
    transaction: Transaction,
    { bump = signer.bump, context = getAddressEncoder().encode(signer.address) } = {} as Readonly<{
        bump?: number;
        context?: ReadonlyUint8Array;
    }>,
) {
    const signature = ml_dsa44.sign(new Uint8Array(transaction.messageBytes), signer.secretKey, {
        context: new Uint8Array(context),
    });
    const typedSignature = encodeTypedSignature({
        bump,
        publicKey: signer.publicKey,
        scheme: signer.scheme,
        signature,
    });
    return typedSignature as unknown as SignatureBytes;
}
