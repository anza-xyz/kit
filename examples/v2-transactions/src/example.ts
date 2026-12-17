/**
 * EXAMPLE
 * Send a v2 transaction (SIMD-0759) signed by a post-quantum ML-DSA-44 key with @solana/kit.
 *
 * v2 transactions are experimental and not yet supported by any released validator. This example
 * runs against a test validator built from an Agave development branch. Before running it, install
 * that validator by running `pnpm test:setup:tx-v2` in the root directory (this builds Agave from
 * source, so the first run takes a while).
 *
 * To run this example, execute `pnpm start` in this directory. To run it against an RPC that is
 * already running, set `RPC_URL` and `RPC_SUBSCRIPTIONS_URL`, then execute `pnpm run:example`.
 */
import process from 'node:process';

import { ml_dsa44 } from '@noble/post-quantum/ml-dsa.js';
import { createLogger } from '@solana/example-utils/createLogger.js';
import {
    address,
    airdropFactory,
    appendTransactionMessageInstructions,
    assertIsSendableTransaction,
    assertIsTransactionWithBlockhashLifetime,
    createSolanaRpc,
    createSolanaRpcSubscriptions,
    createTransactionMessage,
    createTypedSigner,
    generateKeyPairSigner,
    getSignatureFromTransaction,
    getTransactionSize,
    getTransactionSizeLimit,
    lamports,
    ML_DSA_44_SIGNATURE_SCHEME,
    pipe,
    sendAndConfirmTransactionFactory,
    setTransactionMessageConfig,
    setTransactionMessageFeePayerSigner,
    setTransactionMessageLifetimeUsingBlockhash,
    signTransactionMessageWithSigners,
} from '@solana/kit';
import { getTransferSolInstruction } from '@solana-program/system';

const log = createLogger('v2 transaction');

/**
 * SETUP: RPC CONNECTION
 * By default, this example uses the v2 transaction test validator started by `pnpm start`, which
 * listens on different ports from the main test validator.
 */
const RPC_URL = process.env.RPC_URL ?? 'http://127.0.0.1:18899';
const RPC_SUBSCRIPTIONS_URL = process.env.RPC_SUBSCRIPTIONS_URL ?? 'ws://127.0.0.1:18900';
const rpc = createSolanaRpc(RPC_URL);
const rpcSubscriptions = createSolanaRpcSubscriptions(RPC_SUBSCRIPTIONS_URL);
const sendAndConfirmTransaction = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });
const airdrop = airdropFactory({ rpc, rpcSubscriptions });

/**
 * SETUP: AN ML-DSA-44 SIGNER
 * Kit doesn't implement any post-quantum signature scheme itself. Instead, you give
 * `createTypedSigner` a public key and a function that signs bytes with the matching private key.
 * Here, the key pair and signatures come from `@noble/post-quantum`, but they could just as well
 * come from a hardware device or a remote signing service.
 */
const mlDsaKeys = ml_dsa44.keygen();
const ML_DSA_SIGNER = await createTypedSigner({
    publicKey: mlDsaKeys.publicKey,
    scheme: ML_DSA_44_SIGNATURE_SCHEME,
    /**
     * Kit calls this with the transaction message and a context to bind into the signature. For
     * ML-DSA-44, the context is the signer's address, which makes the signature valid only for that
     * address. Kit passes both as a `ReadonlyUint8Array`. `@noble/post-quantum` only accepts a
     * mutable `Uint8Array`, but doesn't modify its inputs, so the casts are safe and avoid copies.
     */
    sign: (message, context) =>
        ml_dsa44.sign(message as Uint8Array, mlDsaKeys.secretKey, { context: context as Uint8Array }),
});
/**
 * An Ed25519 signer's address is its public key, but an ML-DSA-44 public key is 1,312 bytes long.
 * Instead, a typed signer's address is a program derived address of the System Program, derived
 * from its signature scheme and a hash of its public key. `createTypedSigner` derives it for you.
 */
log.info(
    { address: ML_DSA_SIGNER.address, bump: ML_DSA_SIGNER.bump, publicKeyLength: mlDsaKeys.publicKey.length },
    '[setup] Created an ML-DSA-44 typed signer',
);

/**
 * SETUP: AN ED25519 SIGNER
 * v2 transactions can mix signature schemes. This regular key pair signer will sign the same
 * transaction with an Ed25519 signature.
 */
const ED25519_SIGNER = await generateKeyPairSigner();
log.info({ address: ED25519_SIGNER.address }, '[setup] Generated an Ed25519 signer');

/**
 * SETUP: FUND BOTH SIGNERS
 * The typed signer's address is an ordinary account address, so it can receive an airdrop like
 * any other.
 */
log.info('[setup] Airdropping 1 SOL to each signer');
await Promise.all(
    [ML_DSA_SIGNER.address, ED25519_SIGNER.address].map(recipientAddress =>
        airdrop({ commitment: 'confirmed', lamports: lamports(1_000_000_000n), recipientAddress }),
    ),
);

const DESTINATION_ADDRESS = address('GdG9JHTSWBChvf6dfBATEYCZbDwKtcC6tJEpqoyuVfqV');
const { value: latestBlockhash } = await rpc.getLatestBlockhash().send();

/**
 * STEP 1: CREATE A V2 TRANSACTION MESSAGE
 * A v2 transaction message uses the same format as a v1 message; only the signatures differ.
 */
const transactionMessage = pipe(
    createTransactionMessage({ version: 2 }),
    /**
     * The ML-DSA-44 signer pays the transaction fee. Typed signers work anywhere a
     * `TransactionSigner` does.
     */
    tx => setTransactionMessageFeePayerSigner(ML_DSA_SIGNER, tx),
    tx => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
    /**
     * Like v1 messages, v2 messages carry their resource limits in the message itself. In
     * particular, if you don't set a loaded accounts data size limit, it defaults to zero and the
     * transaction fails.
     */
    tx => setTransactionMessageConfig({ computeUnitLimit: 10_000, loadedAccountsDataSizeLimit: 64 * 1024 }, tx),
    /**
     * Each signer transfers some lamports to the destination, so both of them must sign.
     */
    tx =>
        appendTransactionMessageInstructions(
            [
                getTransferSolInstruction({
                    amount: lamports(1_000_000n),
                    destination: DESTINATION_ADDRESS,
                    source: ML_DSA_SIGNER,
                }),
                getTransferSolInstruction({
                    amount: lamports(2_000_000n),
                    destination: DESTINATION_ADDRESS,
                    source: ED25519_SIGNER,
                }),
            ],
            tx,
        ),
);
log.info('[step 1] Created a v2 transaction message');

/**
 * STEP 2: SIGN THE TRANSACTION
 * `signTransactionMessageWithSigners` asks every signer in the message to sign it. The ML-DSA-44
 * signer returns a typed signature, which includes its 2,420-byte signature and its public key.
 * That makes this transaction much larger than one signed only with Ed25519.
 */
const signedTransaction = await signTransactionMessageWithSigners(transactionMessage);
log.info(
    { size: getTransactionSize(signedTransaction), sizeLimit: getTransactionSizeLimit(signedTransaction) },
    '[step 2] Signed the transaction',
);

/**
 * STEP 3: SEND AND CONFIRM THE TRANSACTION
 * A v2 transaction isn't identified by its fee payer's signature, which might not be a 64-byte
 * Ed25519 signature at all. `getSignatureFromTransaction` returns the ID that the RPC uses for v2
 * transactions instead: a hash of the message, as 64 hex characters.
 */
const transactionId = getSignatureFromTransaction(signedTransaction);
log.info({ transactionId }, '[step 3] Sending the transaction');
assertIsSendableTransaction(signedTransaction);
assertIsTransactionWithBlockhashLifetime(signedTransaction);
await sendAndConfirmTransaction(signedTransaction, { commitment: 'confirmed' });
log.info('[step 3] Transaction confirmed');

/**
 * STEP 4: FETCH THE TRANSACTION
 * To fetch a v2 transaction, tell the RPC that you support transaction version 2.
 */
const fetchedTransaction = await rpc
    .getTransaction(transactionId, { commitment: 'confirmed', encoding: 'base64', maxSupportedTransactionVersion: 2 })
    .send();
const { value: destinationBalance } = await rpc.getBalance(DESTINATION_ADDRESS, { commitment: 'confirmed' }).send();
log.info(
    { destinationBalance, fee: fetchedTransaction?.meta?.fee, version: fetchedTransaction?.version },
    '[success] Fetched the confirmed v2 transaction',
);
