[![npm][npm-image]][npm-url]
[![npm-downloads][npm-downloads-image]][npm-url]
<br />
[![code-style-prettier][code-style-prettier-image]][code-style-prettier-url]

[code-style-prettier-image]: https://img.shields.io/badge/code_style-prettier-ff69b4.svg?style=flat-square
[code-style-prettier-url]: https://github.com/prettier/prettier
[npm-downloads-image]: https://img.shields.io/npm/dm/@solana/signers?style=flat
[npm-image]: https://img.shields.io/npm/v/@solana/signers?style=flat
[npm-url]: https://www.npmjs.com/package/@solana/signers

# @solana/signers

This package provides an abstraction layer over signing messages and transactions in Solana. It can be used standalone, but it is also exported as part of Kit [`@solana/kit`](https://github.com/anza-xyz/kit/tree/main/packages/kit).

You can think of signers as an abstract way to sign messages and transactions. This could be using a Crypto KeyPair, a wallet adapter in the browser, a Noop signer for testing purposes, or anything you want. Here's an example using a `CryptoKeyPair` signer:

```ts
import { pipe } from '@solana/functional';
import { generateKeyPairSigner } from '@solana/signers';
import { createTransactionMessage } from '@solana/transaction-messages';
import { compileTransaction } from '@solana/transactions';

// Generate a key pair signer.
const mySigner = await generateKeyPairSigner();
mySigner.address; // Address;

// Sign one or multiple messages.
const myMessage = createSignableMessage('Hello world!');
const [messageSignatures] = await mySigner.signMessages([myMessage]);

// Sign one or multiple transaction messages.
const myTransactionMessage = pipe(
    createTransactionMessage({ version: 0 }),
    // Add instructions, fee payer, lifetime, etc.
);
const myTransaction = compileTransaction(myTransactionMessage);
const [transactionSignatures] = await mySigner.signTransactions([myTransaction]);
```

As you can see, this provides a consistent API regardless of how things are being signed behind the scenes. If tomorrow we need to use a browser wallet instead, we'd simply need to swap the `generateKeyPairSigner` function with the signer factory of our choice.

This package offers a total of five different types of signers that may be used in combination when applicable. Three of them allow us to sign transactions whereas the other two are used for regular message signing.

They are separated into three categories:

- **Partial signers**: Given a message or transaction, provide one or more signatures for it. These signers are not able to modify the given data which allows us to run many of them in parallel.
- **Modifying signers**: Can choose to modify a message or transaction before signing it with zero or more private keys. Because modifying a message or transaction invalidates any pre-existing signatures over it, modifying signers must do their work before any other signer.
- **Sending signers**: Given a transaction, signs it and sends it immediately to the blockchain. When applicable, the signer may also decide to modify the provided transaction before signing it. This interface accommodates wallets that simply cannot sign a transaction without sending it at the same time. This category of signers does not apply to regular messages.

Thus, we end up with the following interfaces.

|                     | Partial signers            | Modifying signers            | Sending signers            |
| ------------------- | -------------------------- | ---------------------------- | -------------------------- |
| `TransactionSigner` | `TransactionPartialSigner` | `TransactionModifyingSigner` | `TransactionSendingSigner` |
| `MessageSigner`     | `MessagePartialSigner`     | `MessageModifyingSigner`     | N/A                        |

We will go through each of these five signer interfaces and their respective characteristics in the documentation below.

This package also provides the following concrete signer implementations:

- The `KeyPairSigner` which uses a `CryptoKeyPair` to sign messages and transactions.
- The Noop signer which does not sign anything and is mostly useful for testing purposes or for indicating that an account will be signed in a different environment (e.g. sending a transaction to your server so it can sign it).

Additionally, this package allows transaction signers to be stored inside the account meta of an instruction. This allows us to create instructions by passing around signers instead of addresses when applicable which, in turn, allows us to sign an entire transaction automatically without having to scan through its instructions to find the required signers.

In the sections below, we'll go through all the provided signers in more detail before diving into storing signers inside instruction account metas and how to benefit from it.

## Signing messages

### Types

#### `SignableMessage`

Defines a message with any of the signatures that might have already been provided by other signers. This interface allows modifying signers to decide on whether or not they should modify the provided message depending on whether or not signatures already exist for such message. It also helps create a more consistent API by providing a structure analogous to transactions which also keep track of their signature dictionary.

```ts
type SignableMessage = {
    content: Uint8Array;
    signatures: SignatureDictionary; // Record<Address, SignatureBytes>
};
```

#### `MessagePartialSigner<TAddress>`

An interface that signs an array of `SignableMessages` without modifying their content. It defines a `signMessages` function that returns a `SignatureDictionary` for each provided message. Such signature dictionaries are expected to be merged with the existing ones if any.

```ts
const myMessagePartialSigner: MessagePartialSigner<'1234..5678'> = {
    address: address('1234..5678'),
    signMessages: async (messages: SignableMessage[]): Promise<SignatureDictionary[]> => {
        // My custom signing logic.
    },
};
```

**Characteristics**:

- **Parallel**. When multiple signers sign the same message, we can perform this operation in parallel to obtain all their signatures.
- **Flexible order**. The order in which we use these signers for a given message doesn’t matter.

#### `MessageModifyingSigner<TAddress>`

An interface that potentially modifies the content of the provided `SignableMessages` before signing them. E.g. this enables wallets to prefix or suffix nonces to the messages they sign. For each message, instead of returning a `SignatureDictionary`, its `modifyAndSignMessages` function returns its updated `SignableMessage` with a potentially modified content and signature dictionary.

```ts
const myMessageModifyingSigner: MessageModifyingSigner<'1234..5678'> = {
    address: address('1234..5678'),
    modifyAndSignMessages: async (messages: SignableMessage[]): Promise<SignableMessage[]> => {
        // My custom signing logic.
    },
};
```

**Characteristics**:

- **Sequential**. Contrary to partial signers, these cannot be executed in parallel as each call can modify the content of the message.
- **First signers**. For a given message, a modifying signer must always be used before a partial signer as the former will likely modify the message and thus impact the outcome of the latter.
- **Potential conflicts**. If more than one modifying signer is provided, the second signer may invalidate the signature of the first one. However, modifying signers may decide not to modify a message based on the existence of signatures for that message.

#### `MessageSigner<TAddress>`

Union interface that uses any of the available message signers.

```ts
type MessageSigner<TAddress extends string = string> =
    | MessagePartialSigner<TAddress>
    | MessageModifyingSigner<TAddress>;
```

### Functions

#### `createSignableMessage(content, signatures?)`

Creates a `SignableMessage` from a `Uint8Array` or a UTF-8 string. It optionally accepts a signature dictionary if the message already contains signatures.

```ts
const myMessage = createSignableMessage(new Uint8Array([1, 2, 3]));
const myMessageFromText = createSignableMessage('Hello world!');
const myMessageWithSignatures = createSignableMessage('Hello world!', {
    [address('1234..5678')]: new Uint8Array([1, 2, 3]) as SignatureBytes,
});
```

#### Type guards

Each of the message interfaces described above comes with two type guards that allow us to check whether or not a given value is a message signer of the requested type. One that returns a boolean and one that asserts by throwing an error if the provided value is not of the expected interface.

```ts
const myAddress = address('1234..5678');

isMessagePartialSigner({ address: myAddress, signMessages: async () => {} }); // ✅ true
isMessagePartialSigner({ address: myAddress }); // ❌ false
assertIsMessagePartialSigner({ address: myAddress, signMessages: async () => {} }); // ✅ void
assertIsMessagePartialSigner({ address: myAddress }); // ❌ Throws an error.

isMessageModifyingSigner({ address: myAddress, modifyAndSignMessages: async () => {} }); // ✅ true
isMessageModifyingSigner({ address: myAddress }); // ❌ false
assertIsMessageModifyingSigner({ address: myAddress, modifyAndSignMessages: async () => {} }); // ✅ void
assertIsMessageModifyingSigner({ address: myAddress }); // ❌ Throws an error.

isMessageSigner({ address: myAddress, signMessages: async () => {} }); // ✅ true
isMessageSigner({ address: myAddress, modifyAndSignMessages: async () => {} }); // ✅ true
assertIsMessageSigner({ address: myAddress, signMessages: async () => {} }); // ✅ void
assertIsMessageSigner({ address: myAddress, modifyAndSignMessages: async () => {} }); // ✅ void
```

## Signing transactions

### Types

#### `TransactionPartialSigner<TAddress>`

An interface that signs an array of `Transactions` without modifying their content. It defines a `signTransactions` function that returns a `SignatureDictionary` for each provided transaction. Such signature dictionaries are expected to be merged with the existing ones if any.

```ts
const myTransactionPartialSigner: TransactionPartialSigner<'1234..5678'> = {
    address: address('1234..5678'),
    signTransactions: async (transactions: Transaction[]): Promise<SignatureDictionary[]> => {
        // My custom signing logic.
    },
};
```

**Characteristics**:

- **Parallel**. It returns a signature dictionary for each provided transaction without modifying them, making it possible for multiple partial signers to sign the same transaction in parallel.
- **Flexible order**. The order in which we use these signers for a given transaction doesn’t matter.

#### `TransactionModifyingSigner<TAddress>`

An interface that potentially modifies the provided `Transactions` before signing them. E.g. this enables wallets to inject additional instructions into the transaction before signing them. For each transaction, instead of returning a `SignatureDictionary`, its `modifyAndSignTransactions` function returns an updated `Transaction` with a potentially modified set of instructions and signature dictionary.

```ts
const myTransactionModifyingSigner: TransactionModifyingSigner<'1234..5678'> = {
    address: address('1234..5678'),
    modifyAndSignTransactions: async <T extends Transaction>(transactions: T[]): Promise<T[]> => {
        // My custom signing logic.
    },
};
```

**Characteristics**:

- **Sequential**. Contrary to partial signers, these cannot be executed in parallel as each call can modify the provided transactions.
- **First signers**. For a given transaction, a modifying signer must always be used before a partial signer as the former will likely modify the transaction and thus impact the outcome of the latter.
- **Potential conflicts**. If more than one modifying signer is provided, the second signer may invalidate the signature of the first one. However, modifying signers may decide not to modify a transaction based on the existence of signatures for that transaction.

#### `TransactionSendingSigner<TAddress>`

An interface that signs one or multiple transactions before sending them immediately to the blockchain. It defines a `signAndSendTransactions` function that returns the transaction signature (i.e. its identifier) for each provided `Transaction`. This interface is required for PDA wallets and other types of wallets that don't provide an interface for signing transactions without sending them.

Note that it is also possible for such signers to modify the provided transactions before signing and sending them. This enables use cases where the modified transactions cannot be shared with the app and thus must be sent directly.

```ts
const myTransactionSendingSigner: TransactionSendingSigner<'1234..5678'> = {
    address: address('1234..5678'),
    signAndSendTransactions: async (transactions: Transaction[]): Promise<SignatureBytes[]> => {
        // My custom signing logic.
    },
};
```

**Characteristics**:

- **Single signer**. Since this signer also sends the provided transactions, we can only use a single `TransactionSendingSigner` for a given set of transactions.
- **Last signer**. Trivially, that signer must also be the last one used.
- **Potential conflicts**. Since signers may decide to modify the given transactions before sending them, they may invalidate previous signatures. However, signers may decide not to modify a transaction based on the existence of signatures for that transaction.
- **Potential confirmation**. Whilst this is not required by this interface, it is also worth noting that most wallets will also wait for the transaction to be confirmed (typically with a `confirmed` commitment) before notifying the app that they are done.

#### `TransactionSigner<TAddress>`

Union interface that uses any of the available transaction signers.

```ts
type TransactionSigner<TAddress extends string = string> =
    | TransactionPartialSigner<TAddress>
    | TransactionModifyingSigner<TAddress>
    | TransactionSendingSigner<TAddress>;
```

### Functions

#### Type guards

Each of the transaction interfaces described above comes with two type guards that allow us to check whether or not a given value is a transaction signer of the requested type. One that returns a boolean and one that asserts by throwing an error if the provided value is not of the expected interface.

```ts
const myAddress = address('1234..5678');

isTransactionPartialSigner({ address: myAddress, signTransactions: async () => {} }); // ✅ true
isTransactionPartialSigner({ address: myAddress }); // ❌ false
assertIsTransactionPartialSigner({ address: myAddress, signTransactions: async () => {} }); // ✅ void
assertIsTransactionPartialSigner({ address: myAddress }); // ❌ Throws an error.

isTransactionModifyingSigner({ address: myAddress, modifyAndSignTransactions: async () => {} }); // ✅ true
isTransactionModifyingSigner({ address: myAddress }); // ❌ false
assertIsTransactionModifyingSigner({ address: myAddress, modifyAndSignTransactions: async () => {} }); // ✅ void
assertIsTransactionModifyingSigner({ address: myAddress }); // ❌ Throws an error.

isTransactionSendingSigner({ address: myAddress, signAndSignTransaction: async () => {} }); // ✅ true
isTransactionSendingSigner({ address: myAddress }); // ❌ false
assertIsTransactionSendingSigner({ address: myAddress, signAndSignTransaction: async () => {} }); // ✅ void
assertIsTransactionSendingSigner({ address: myAddress }); // ❌ Throws an error.

isTransactionSigner({ address: myAddress, signTransactions: async () => {} }); // ✅ true
isTransactionSigner({ address: myAddress, modifyAndSignTransactions: async () => {} }); // ✅ true
isTransactionSigner({ address: myAddress, signAndSignTransaction: async () => {} }); // ✅ true
assertIsTransactionSigner({ address: myAddress, signTransactions: async () => {} }); // ✅ void
assertIsTransactionSigner({ address: myAddress, modifyAndSignTransactions: async () => {} }); // ✅ void
assertIsTransactionSigner({ address: myAddress, signAndSignTransaction: async () => {} }); // ✅ void
```

## Creating and generating KeyPair signers

### Types

#### `KeyPairSigner<TAddress>`

Defines a signer that uses a `CryptoKeyPair` to sign messages and transactions. It implements both the `MessagePartialSigner` and `TransactionPartialSigner` interfaces and keeps track of the `CryptoKeyPair` instance used to sign messages and transactions.

```ts
import { generateKeyPairSigner } from '@solana/signers';

const myKeyPairSigner = generateKeyPairSigner();
myKeyPairSigner.address; // Address;
myKeyPairSigner.keyPair; // CryptoKeyPair;
const [myMessageSignatures] = await myKeyPairSigner.signMessages([myMessage]);
const [myTransactionSignatures] = await myKeyPairSigner.signTransactions([myTransaction]);
```

### Functions

#### `createSignerFromKeyPair()`

Creates a `KeyPairSigner` from a provided Crypto KeyPair. The `signMessages` and `signTransactions` functions of the returned signer will use the private key of the provided key pair to sign messages and transactions. Note that both the `signMessages` and `signTransactions` implementations are parallelized, meaning that they will sign all provided messages and transactions in parallel.

```ts
import { generateKeyPair } from '@solana/keys';
import { createSignerFromKeyPair, KeyPairSigner } from '@solana/signers';

const myKeyPair: CryptoKeyPair = await generateKeyPair();
const myKeyPairSigner: KeyPairSigner = await createSignerFromKeyPair(myKeyPair);
```

#### `generateKeyPairSigner()`

A convenience function that generates a new Crypto KeyPair and immediately creates a `KeyPairSigner` from it.

```ts
import { generateKeyPairSigner } from '@solana/signers';

const myKeyPairSigner = await generateKeyPairSigner();
```

#### `createKeyPairSignerFromBytes()`

A convenience function that creates a new KeyPair from a 64-bytes `Uint8Array` secret key and immediately creates a `KeyPairSigner` from it.

```ts
import fs from 'fs';
import { createKeyPairSignerFromBytes } from '@solana/signers';

// Get bytes from local keypair file.
const keypairFile = fs.readFileSync('~/.config/solana/id.json');
const keypairBytes = new Uint8Array(JSON.parse(keypairFile.toString()));

// Create a KeyPairSigner from the bytes.
const signer = await createKeyPairSignerFromBytes(keypairBytes);
```

#### `createLazyKeyPairSignerFromBytes()`

A **synchronous** counterpart to `createKeyPairSignerFromBytes()`. Instead of awaiting the `CryptoKey` import up front, it derives the signer's address directly from the public key half of the 64-bytes secret key and defers the import until the first message or transaction is signed (memoising the result so it only happens once). This is useful when a signer must be created in a synchronous context — such as registering signers up front — whilst signing itself can remain asynchronous.

```ts
import { createLazyKeyPairSignerFromBytes } from '@solana/signers';

// Returns synchronously — no `await` required.
const signer = createLazyKeyPairSignerFromBytes(keypairBytes);
signer.address; // Available immediately.

// The CryptoKey import happens here, on first use, and is reused thereafter.
const [transactionSignatures] = await signer.signTransactions([transaction]);
```

Because the import is deferred, the returned signer implements both `MessagePartialSigner` and `TransactionPartialSigner` but does **not** expose a `keyPair` property, so it is not a full `KeyPairSigner`. Only the 64-bytes length is validated synchronously; the cryptographic public/private-key match (which `createKeyPairSignerFromBytes()` checks eagerly) is verified on the first signing attempt instead. The internal copy of the secret key is zeroed once the import succeeds.

#### `createKeyPairSignerFromPrivateKeyBytes()`

A convenience function that creates a new KeyPair from a 32-bytes `Uint8Array` private key and immediately creates a `KeyPairSigner` from it.

```ts
import { getUtf8Encoder } from '@solana/codecs-strings';
import { createKeyPairSignerFromPrivateKeyBytes } from '@solana/signers';

const message = getUtf8Encoder().encode('Hello, World!');
const seed = new Uint8Array(await crypto.subtle.digest('SHA-256', message));

const derivedSigner = await createKeyPairSignerFromPrivateKeyBytes(seed);
```

#### `grindKeyPairSigner()`

Mines a vanity `KeyPairSigner` whose address satisfies the provided `matches` criterion. The matcher may be a `RegExp` or a predicate function that receives the candidate address as a string. This is a thin wrapper around `grindKeyPair()` from `@solana/keys` that immediately wraps the resulting key pair in a `KeyPairSigner`.

```ts
import { grindKeyPairSigner } from '@solana/signers';

const signer = await grindKeyPairSigner({ matches: /^anza/ });
```

The config is identical to `grindKeyPair()`'s and also accepts an `extractable` flag, a `concurrency` setting for the batch size (defaulting to `32`), and an `abortSignal` to cancel long-running grinds.

#### `grindKeyPairSigners()`

Mines multiple vanity `KeyPairSigners` whose addresses all satisfy the provided `matches` criterion. This is the batch variant of `grindKeyPairSigner()` and accepts the same configuration plus an `amount` field.

```ts
import { grindKeyPairSigners } from '@solana/signers';

const signers = await grindKeyPairSigners({ matches: /^anza/, amount: 4 });
```

#### `writeKeyPairSigner()`

Persists the `CryptoKeyPair` backing a `KeyPairSigner` to disk in the format produced by `solana-keygen`. This is a thin wrapper around `writeKeyPair()` from `@solana/keys` and requires that the signer's underlying key pair was created as extractable (e.g. via `generateKeyPairSigner(true)` or `createKeyPairSignerFromBytes(bytes, true)`).

```ts
import { generateKeyPairSigner, writeKeyPairSigner } from '@solana/signers';

// Generate an extractable signer so its bytes can be persisted.
const signer = await generateKeyPairSigner(true);
await writeKeyPairSigner(signer, './my-keypair.json');
```

Like `writeKeyPair()`, this helper requires a writable filesystem, creates missing parent directories, writes the file with mode `0600`, and refuses to overwrite an existing file unless the caller passes `{ unsafelyOverwriteExistingKeyPair: true }` — which permanently destroys the previous key and any funds controlled by it.

#### `isKeyPairSigner()`

A type guard that returns `true` if the provided value is a `KeyPairSigner`.

```ts
const myKeyPairSigner = await generateKeyPairSigner();
isKeyPairSigner(myKeyPairSigner); // ✅ true
isKeyPairSigner({ address: address('1234..5678') }); // ❌ false
```

#### `assertIsKeyPairSigner()`

A type guard that throws an error if the provided value is not a `KeyPairSigner`.

```ts
const myKeyPairSigner = await generateKeyPairSigner();
assertIsKeyPairSigner(myKeyPairSigner); // ✅ void
assertIsKeyPairSigner({ address: address('1234..5678') }); // ❌ Throws an error.
```

## Creating Noop signers

For a given address, a Noop (No-Operation) signer can be created to offer an implementation of both the `MessagePartialSigner` and `TransactionPartialSigner` interfaces such that they do not sign anything. Namely, signing a transaction or a message with a `NoopSigner` will return an empty `SignatureDictionary`.

This signer may be useful:

- For testing purposes.
- For indicating that a given account is a signer and taking the responsibility to provide the signature for that account ourselves. For instance, if we need to send the transaction to a server that will sign it and send it for us.

### Types

#### `NoopSigner<TAddress>`

Defines a Noop (No-Operation) signer.

```ts
const myNoopSigner: NoopSigner;
myNoopSigner satisfies MessagePartialSigner;
myNoopSigner satisfies TransactionPartialSigner;
```

### Functions

#### `createNoopSigner()`

Creates a Noop (No-Operation) signer from a given address.

```ts
import { createNoopSigner } from '@solana/signers';

const myNoopSigner = createNoopSigner(address('1234..5678'));
const [myMessageSignatures] = await myNoopSigner.signMessages([myMessage]); // <- Empty signature dictionary.
const [myTransactionSignatures] = await myNoopSigner.signTransactions([myTransaction]); // <- Empty signature dictionary.
```

## Creating typed signers (experimental)

v2 transactions ([SIMD-0759](https://github.com/solana-foundation/solana-improvement-documents/pull/759)) can be signed with signature schemes other than Ed25519, such as the post-quantum ML-DSA-44. A typed signer's address is derived from its scheme and public key, and its signatures are stored in the transaction as typed signatures that also carry its public key.

Kit doesn't implement these signature schemes itself, so you bring your own signing function.

### Types

#### `TypedSigner<TAddress>`

A `TransactionPartialSigner` for a typed signer, which also exposes its `scheme`, `publicKey` and the `bump` used to derive its address. It can only sign v2 transactions.

### Functions

#### `createTypedSigner()`

Creates a `TypedSigner` from a signature scheme, a public key and a function that signs message bytes with the matching private key. Kit calls that function with the transaction message and a context that the signature must bind: for ML-DSA-44, the FIPS 204 context string, which is the signer's address. Here's an ML-DSA-44 signer using [`@noble/post-quantum`](https://github.com/paulmillr/noble-post-quantum) paying for a v2 transaction.

```ts
import { ml_dsa44 } from '@noble/post-quantum/ml-dsa.js';
import { createTypedSigner } from '@solana/signers';
import { ML_DSA_44_SIGNATURE_SCHEME } from '@solana/transactions';

const { publicKey, secretKey } = ml_dsa44.keygen();
const myTypedSigner = await createTypedSigner({
    publicKey,
    scheme: ML_DSA_44_SIGNATURE_SCHEME,
    sign: (message, context) => ml_dsa44.sign(message, secretKey, { context }),
});

const myTransactionMessage = pipe(
    createTransactionMessage({ version: 2 }),
    m => setTransactionMessageFeePayerSigner(myTypedSigner, m),
    // Add a lifetime, config and instructions.
);
const myTransaction = await signTransactionMessageWithSigners(myTransactionMessage);
```

`getTransactionMessageSize` and the transaction planner count the full typed signature of a typed signer that is set on the message, for example with `setTransactionMessageFeePayerSigner`. If the message only has the signer's address, they count an Ed25519 signature, so the signing functions check the size of a v2 transaction again after signing. When a transaction is only partially signed, this check sees the signatures added so far, so a typed signer that hasn't signed yet is counted as Ed25519 until it does.

#### Planning for an external ML-DSA-44 signer

If a wallet will sign later, attach its known scheme to a `NoopSigner` before estimating the transaction size. Here the v2 message already lists `walletAddress` as a required signer, with no signer attached to that account.

```ts
import { addSignersToTransactionMessage, createNoopSigner } from '@solana/signers';
import { getTransactionMessageSize, ML_DSA_44_SIGNATURE_SCHEME } from '@solana/transactions';

const wallet = { ...createNoopSigner(walletAddress), scheme: ML_DSA_44_SIGNATURE_SCHEME };
const message = addSignersToTransactionMessage([wallet], transactionMessage);
const signedSize = getTransactionMessageSize(message);
```

The estimate includes the wallet's 3,734-byte typed signature. The Noop signer leaves the signature empty, so the wallet still needs to sign the compiled transaction.

## Storing transaction signers inside instruction account metas

This package defines an alternative definition for account metas that allows us to store `TransactionSigners` inside them. This means each instruction can keep track of its own set of signers and, by extension, so can transactions.

It also provides helper functions that deduplicate and extract signers from instructions and transactions which makes it possible to sign an entire transaction automatically as we will see in the next section.

### Types

#### `AccountSignerMeta`

Alternative `AccountMeta` definition for signer accounts that allows us to store `TransactionSigners` inside it.

```ts
const mySignerMeta: AccountSignerMeta = {
    address: myTransactionSigner.address,
    role: AccountRole.READONLY_SIGNER,
    signer: myTransactionSigner,
};
```

#### `InstructionWithSigners`

Composable type that allows `AccountSignerMetas` to be used inside the instruction's `accounts` array.

```ts
const myInstructionWithSigners: Instruction & InstructionWithSigners = {
    programAddress: address('1234..5678'),
    accounts: [
        {
            address: myTransactionSigner.address,
            role: AccountRole.READONLY_SIGNER,
            signer: myTransactionSigner,
        },
    ],
};
```

#### `TransactionMessageWithSigners`

Composable type that allows `AccountSignerMetas` to be used inside all of the transaction message's account metas.

```ts
const myTransactionMessageWithSigners: TransactionMessage & TransactionMessageWithSigners = {
    instructions: [
        myInstructionA as Instruction & InstructionWithSigners,
        myInstructionB as Instruction & InstructionWithSigners,
        myInstructionC as Instruction,
    ],
    version: 0,
};
```

### Functions

#### `getSignersFromInstruction()`

Extracts and deduplicates all signers stored inside the account metas of an instruction.

```ts
const mySignerA = { address: address('1111..1111'), signTransactions: async () => {} };
const mySignerB = { address: address('2222..2222'), signTransactions: async () => {} };
const myInstructionWithSigners: InstructionWithSigners = {
    programAddress: address('1234..5678'),
    accounts: [
        { address: mySignerA.address, role: AccountRole.READONLY_SIGNER, signer: mySignerA },
        { address: mySignerB.address, role: AccountRole.WRITABLE_SIGNER, signer: mySignerB },
        { address: mySignerA.address, role: AccountRole.WRITABLE_SIGNER, signer: mySignerA },
    ],
};

const instructionSigners = getSignersFromInstruction(myInstructionWithSigners);
// ^ [mySignerA, mySignerB]
```

#### `getSignersFromInstructionPlan()`

Extracts and deduplicates all signers stored inside the account metas of all the instructions inside an instruction plan. This is useful for collecting signers that a helper created internally, such as freshly generated keypairs, when you compile and sign transactions yourself. Message packer plans are skipped since their instructions only exist once packed into a transaction message.

```ts
const plan = sequentialInstructionPlan([myInstructionA, parallelInstructionPlan([myInstructionB, myInstructionC])]);

const instructionPlanSigners = getSignersFromInstructionPlan(plan);
```

#### `getSignersFromTransactionMessage()`

Similarly to `getSignersFromInstruction`, this function extracts and deduplicates all signers stored inside the account metas of all the instructions inside a transaction message.

```ts
const transactionSigners = getSignersFromTransactionMessage(myTransactionMessageWithSigners);
```

#### `addSignersToInstruction()`

Helper function that adds the provided signers to any of the applicable account metas. For an account meta to match a provided signer it:

- Must have a signer role (`AccountRole.READONLY_SIGNER` or `AccountRole.WRITABLE_SIGNER`).
- Must have the same address as the provided signer.
- Must not have an attached signer already.

```ts
const myInstruction: Instruction = {
    accounts: [
        { address: '1111' as Address, role: AccountRole.READONLY_SIGNER },
        { address: '2222' as Address, role: AccountRole.WRITABLE_SIGNER },
    ],
    // ...
};

const mySignerA: TransactionSigner<'1111'>;
const mySignerB: TransactionSigner<'2222'>;
const myInstructionWithSigners = addSignersToInstruction([mySignerA, mySignerB], myInstruction);

// myInstructionWithSigners.accounts[0].signer === mySignerA
// myInstructionWithSigners.accounts[1].signer === mySignerB
```

#### `addSignersToTransactionMessage()`

Similarly to `addSignersToInstruction`, this function adds signer to all the applicable account metas of all the instructions inside a transaction message. Note that it also updates the fee payer if necessary.

```ts
const myTransactionMessageWithSigners = addSignersToTransactionMessage(mySigners, myTransactionMessage);
```

## Signing transactions with signers

As we've seen in the previous section, we can store and extract `TransactionSigners` from instructions and transaction messages. This allows us to provide helper methods that sign and send transactions.

There are two sets of signing functions:

- **Transaction message helpers** extract signers from a `TransactionMessage` with embedded `TransactionSigners` in its account metas, compile it to a `Transaction`, and sign it.
- **Transaction helpers** take a set of signers and an already-compiled `Transaction` directly, giving you full control over compilation and signer selection.

### Signing transaction messages

These functions extract all `TransactionSigners` from the provided transaction message and use them to sign the compiled transaction.

#### `partiallySignTransactionMessageWithSigners()`

Extracts all signers inside the provided transaction message and uses them to sign it. It first uses all `TransactionModifyingSigners` sequentially before using all `TransactionPartialSigners` in parallel.

If a composite signer implements both interfaces, it will be used as a modifying signer if no other signer implements that interface. Otherwise, it will be used as a partial signer.

```ts
const mySignedTransaction = await partiallySignTransactionMessageWithSigners(myTransactionMessage);
```

It also accepts an optional `AbortSignal` that will be propagated to all signers.

```ts
const mySignedTransaction = await partiallySignTransactionMessageWithSigners(myTransactionMessage, {
    abortSignal: myAbortController.signal,
});
```

Finally, note that this function ignores `TransactionSendingSigners` as it does not send the transaction. See the `signAndSendTransactionMessageWithSigners` function below for more details on how to use sending signers.

#### `signTransactionMessageWithSigners()`

This function works the same as the `partiallySignTransactionMessageWithSigners` function described above except that it also ensures the transaction is fully signed before returning it. An error will be thrown if that's not the case.

```ts
const mySignedTransaction = await signTransactionMessageWithSigners(myTransactionMessage);

// With additional config.
const mySignedTransaction = await signTransactionMessageWithSigners(myTransactionMessage, {
    abortSignal: myAbortController.signal,
});

// We now know the transaction is fully signed.
mySignedTransaction satisfies FullySignedTransaction;
```

#### `signAndSendTransactionMessageWithSigners()`

Extracts all signers inside the provided transaction and uses them to sign it before sending it immediately to the blockchain. It returns the signature of the sent transaction (i.e. its identifier).

```ts
const transactionSignature = await signAndSendTransactionMessageWithSigners(transactionMessage);

// With additional config.
const transactionSignature = await signAndSendTransactionMessageWithSigners(transactionMessage, {
    abortSignal: myAbortController.signal,
});
```

Similarly to the `partiallySignTransactionMessageWithSigners` function, it first uses all `TransactionModifyingSigners` sequentially before using all `TransactionPartialSigners` in parallel. It then sends the transaction using the `TransactionSendingSigner` it identified.

Here as well, composite transaction signers are treated such that at least one sending signer is used if any. When a `TransactionSigner` implements more than one interface, use it as a:

- `TransactionSendingSigner`, if no other `TransactionSendingSigner` exists.
- `TransactionModifyingSigner`, if no other `TransactionModifyingSigner` exists.
- `TransactionPartialSigner`, otherwise.

The provided transaction must contain exactly one `TransactionSendingSigner` inside its account metas. If more than one composite signers implement the `TransactionSendingSigner` interface, one of them will be selected as the sending signer. Otherwise, if multiple `TransactionSendingSigners` must be selected, the function will throw an error.

If you'd like to assert that a transaction makes use of exactly one `TransactionSendingSigner` _before_ calling this function, you may use the `assertIsTransactionMessageWithSingleSendingSigner` function.

```ts
assertIsTransactionMessageWithSingleSendingSigner(transactionMessage);
const transactionSignature = await signAndSendTransactionMessageWithSigners(transactionMessage);
```

Alternatively, you may use the `isTransactionWithSingleSendingSigner()` function to provide a fallback in case the transaction does not contain any sending signer.

```ts
let transactionSignature: SignatureBytes;
if (isTransactionWithSingleSendingSigner(transactionMessage)) {
    transactionSignature = await signAndSendTransactionMessageWithSigners(transactionMessage);
} else {
    const signedTransaction = await signTransactionMessageWithSigners(transactionMessage);
    const encodedTransaction = getBase64EncodedWireTransaction(signedTransaction);
    transactionSignature = await rpc.sendTransaction(encodedTransaction).send();
}
```

### Signing compiled transactions

These functions accept a set of signers and an already-compiled `Transaction` directly. Use them when you have already compiled a transaction (e.g. via `compileTransaction`) and want to sign it with a specific set of signers.

#### `partiallySignTransactionWithSigners()`

Signs a compiled transaction using the provided `TransactionModifyingSigners` and `TransactionPartialSigners`. It first uses all modifying signers sequentially before using all partial signers in parallel.

If a composite signer implements both interfaces, it will be used as a modifying signer if no other signer implements that interface. Otherwise, it will be used as a partial signer.

```ts
import { partiallySignTransactionWithSigners } from '@solana/signers';

const signedTransaction = await partiallySignTransactionWithSigners(mySigners, compiledTransaction);

// With additional config.
const signedTransaction = await partiallySignTransactionWithSigners(mySigners, compiledTransaction, {
    abortSignal: myAbortController.signal,
});
```

Note that only `TransactionModifyingSigner` and `TransactionPartialSigner` interfaces are accepted. If you need to use a `TransactionSendingSigner`, see `signAndSendTransactionWithSigners` below.

#### `signTransactionWithSigners()`

This function works the same as `partiallySignTransactionWithSigners` except that it also ensures the transaction is fully signed before returning it. An error will be thrown if that's not the case.

```ts
import { signTransactionWithSigners } from '@solana/signers';

const signedTransaction = await signTransactionWithSigners(mySigners, compiledTransaction);

// We now know the transaction is fully signed.
signedTransaction satisfies FullySignedTransaction;
```

#### `signAndSendTransactionWithSigners()`

Signs a compiled transaction using the provided signers and sends it immediately to the blockchain. It returns the signature of the sent transaction (i.e. its identifier) as bytes.

```ts
import { signAndSendTransactionWithSigners } from '@solana/signers';

const transactionSignature = await signAndSendTransactionWithSigners(mySigners, compiledTransaction);
```

Similarly to `partiallySignTransactionWithSigners`, it first uses all modifying signers sequentially before using all partial signers in parallel. It then sends the transaction using the resolved `TransactionSendingSigner`.

The provided signers must contain at least one `TransactionSendingSigner` that can be unambiguously resolved. This is checked internally and will throw an error if the condition is not met.
