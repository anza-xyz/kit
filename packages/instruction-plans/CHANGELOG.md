# @solana/instruction-plans

## 8.8.0

### Patch Changes

- Updated dependencies [[`b827601`](https://github.com/anza-xyz/kit/commit/b827601e681b9dec316ec03c5b18eb5180bcfc4d)]:
  - @solana/errors@8.8.0
  - @solana/transaction-messages@8.8.0
  - @solana/transactions@8.8.0
  - @solana/instructions@8.8.0
  - @solana/keys@8.8.0
  - @solana/promises@8.8.0

## 8.7.0

### Patch Changes

- [#2165](https://github.com/anza-xyz/kit/pull/2165) [`0c4e92c`](https://github.com/anza-xyz/kit/commit/0c4e92c5d1e0339521721809efe82fac2a40d330) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Unwrap `SOLANA_ERROR__TRANSACTION__FAILED_WHEN_SIMULATING_TO_ESTIMATE_RESOURCE_LIMITS` errors in `createFailedToSendTransactionError` and `createFailedToSendTransactionsError`. Previously, failures surfaced by the resource limits estimator hid the underlying transaction error behind the simulation wrapper and omitted the `(preflight)` indicator and simulation logs from the error message.

- [#2271](https://github.com/anza-xyz/kit/pull/2271) [`b1d1e47`](https://github.com/anza-xyz/kit/commit/b1d1e47a90de9765abc460bd585cc0e545cdb835) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Keep message packer instructions in order when they are planned inside a sequential plan. Previously, a later instruction that was small enough could be packed into a transaction that executes before an earlier instruction. Wrap the message packer in a `parallelInstructionPlan` to keep the previous behaviour when the order does not matter.
- Updated dependencies [[`637dcb6`](https://github.com/anza-xyz/kit/commit/637dcb622b980d33bd19e496aa6e781ec0791b70), [`a175a26`](https://github.com/anza-xyz/kit/commit/a175a266268823c2363c3d17fc8b87fc1499e772), [`05b2eb2`](https://github.com/anza-xyz/kit/commit/05b2eb2f10292a0ebec03a1227e7651b24196596), [`7afb7b7`](https://github.com/anza-xyz/kit/commit/7afb7b7e41ee1eb4adb58f5c4874da64240a6bab), [`a9cac22`](https://github.com/anza-xyz/kit/commit/a9cac22f49fb3ef6061db0696444f1a1c92c05db), [`0c4e92c`](https://github.com/anza-xyz/kit/commit/0c4e92c5d1e0339521721809efe82fac2a40d330), [`494caaf`](https://github.com/anza-xyz/kit/commit/494caafc122bf2bb1c363182551f7b9107f3e0f4), [`f255414`](https://github.com/anza-xyz/kit/commit/f2554140a89b54f9a193209382a1bb6c0168b75b)]:
  - @solana/errors@8.7.0
  - @solana/transactions@8.7.0
  - @solana/promises@8.7.0
  - @solana/instructions@8.7.0
  - @solana/keys@8.7.0
  - @solana/transaction-messages@8.7.0

## 8.6.0

### Patch Changes

- Updated dependencies [[`905b19a`](https://github.com/anza-xyz/kit/commit/905b19aaf26796ed8fc646e1a58fb17bd957ebf9), [`c1d1fc8`](https://github.com/anza-xyz/kit/commit/c1d1fc82b427fbc70a103f1e1d09251a4b15fcee), [`f7e4ad2`](https://github.com/anza-xyz/kit/commit/f7e4ad2ecab6f385f5da06b4c1c89aabc9887947), [`84ab269`](https://github.com/anza-xyz/kit/commit/84ab269da6a5d14038d914d2af23709e4bc6d3b2)]:
  - @solana/transaction-messages@8.6.0
  - @solana/errors@8.6.0
  - @solana/transactions@8.6.0
  - @solana/instructions@8.6.0
  - @solana/keys@8.6.0
  - @solana/promises@8.6.0

## 8.5.0

### Patch Changes

- Updated dependencies [[`0be380e`](https://github.com/anza-xyz/kit/commit/0be380e33ff5af9c072810124c79a052f7ad30ed), [`cfe1d62`](https://github.com/anza-xyz/kit/commit/cfe1d62742842b0838408b8ee3c8d5f8748d6ba9), [`de1c63f`](https://github.com/anza-xyz/kit/commit/de1c63fb02528ed75428713c8f608a8133883afd), [`f47f025`](https://github.com/anza-xyz/kit/commit/f47f02596549058e2c23b077a2e981157dba4297)]:
  - @solana/errors@8.5.0
  - @solana/keys@8.5.0
  - @solana/transaction-messages@8.5.0
  - @solana/instructions@8.5.0
  - @solana/transactions@8.5.0
  - @solana/promises@8.5.0

## 8.4.0

### Minor Changes

- [#2073](https://github.com/anza-xyz/kit/pull/2073) [`5be269c`](https://github.com/anza-xyz/kit/commit/5be269c6ca9de0ab065665d1696bbb097b76c104) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add helpers for writing custom message packers. `resolveMaxInstructionsPerTransaction`, `assertMaxInstructionsPerTransaction` and `assertMessageCanAccommodateSize` enforce the instruction-count and size limits the built-in packers rely on, and a new `SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_REJECTED_BY_PACKER` error lets a packer refuse a transaction message for any other reason by providing a `reason`. The transaction planner treats this error like the existing capacity errors and opens a new transaction message. Use `isMessagePackerErrorThatRequiresNewCandidate` to identify every error that calls for a new transaction message.

### Patch Changes

- [#2071](https://github.com/anza-xyz/kit/pull/2071) [`75653e9`](https://github.com/anza-xyz/kit/commit/75653e9be514dbc454f35ff75529e10e57b3eaab) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Fix `getReallocMessagePackerInstructionPlan` producing a 0-byte instruction when `totalSize` is an exact multiple of the realloc limit (10,240 bytes), which left the account one chunk short of the requested size.
- Updated dependencies [[`0e76741`](https://github.com/anza-xyz/kit/commit/0e7674140a424560fef7422f085756a570ab93ac), [`5be269c`](https://github.com/anza-xyz/kit/commit/5be269c6ca9de0ab065665d1696bbb097b76c104)]:
  - @solana/errors@8.4.0
  - @solana/transaction-messages@8.4.0
  - @solana/transactions@8.4.0
  - @solana/instructions@8.4.0
  - @solana/keys@8.4.0
  - @solana/promises@8.4.0

## 8.3.0

### Patch Changes

- Updated dependencies [[`7a14614`](https://github.com/anza-xyz/kit/commit/7a1461472722620c8da8e6c6abc1dc748b4bf1f2), [`7a14614`](https://github.com/anza-xyz/kit/commit/7a1461472722620c8da8e6c6abc1dc748b4bf1f2), [`cae725c`](https://github.com/anza-xyz/kit/commit/cae725c3c606e39f521e1f4511607cb2fb3a4888), [`7a14614`](https://github.com/anza-xyz/kit/commit/7a1461472722620c8da8e6c6abc1dc748b4bf1f2)]:
    - @solana/errors@8.3.0
    - @solana/transaction-messages@8.3.0
    - @solana/instructions@8.3.0
    - @solana/keys@8.3.0
    - @solana/transactions@8.3.0
    - @solana/promises@8.3.0

## 8.2.0

### Minor Changes

- [#2013](https://github.com/anza-xyz/kit/pull/2013) [`26edd3b`](https://github.com/anza-xyz/kit/commit/26edd3ba41f8ca7375670d9777768249254e06fd) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Align `createTransactionPlanExecutorWithConcurrentLeaves` with `createTransactionPlanExecutor` by giving both the same `TransactionPlanExecutorConfig`. Its `executeTransactionMessage` callback now receives a mutable per-leaf `context` object and returns the context of a successful result, instead of building a whole `SingleTransactionPlanResult` itself. The executor builds the results: on success it merges the returned context over the stored one, and when the callback throws — or the abort signal fires before it settles — it preserves the stored context on the failed result, matching the partial-context behaviour of `createTransactionPlanExecutor`. The `ConcurrentLeafTransactionPlanExecutorConfig` type is removed. This is a breaking change to the `createTransactionPlanExecutorWithConcurrentLeaves` API introduced in 8.1.0.

### Patch Changes

- Updated dependencies []:
    - @solana/errors@8.2.0
    - @solana/instructions@8.2.0
    - @solana/keys@8.2.0
    - @solana/promises@8.2.0
    - @solana/transaction-messages@8.2.0
    - @solana/transactions@8.2.0

## 8.1.0

### Minor Changes

- [#1995](https://github.com/anza-xyz/kit/pull/1995) [`95a2788`](https://github.com/anza-xyz/kit/commit/95a2788032731c62238508a73468b355b7fa13da) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add `createTransactionPlanExecutorWithConcurrentLeaves` to concurrently transform every transaction plan leaf while preserving the plan's result shape.

### Patch Changes

- Updated dependencies [[`7d56e29`](https://github.com/anza-xyz/kit/commit/7d56e29bcd5f38fb53300e03e039d4d329a9e04f)]:
    - @solana/transaction-messages@8.1.0
    - @solana/errors@8.1.0
    - @solana/instructions@8.1.0
    - @solana/keys@8.1.0
    - @solana/transactions@8.1.0
    - @solana/promises@8.1.0

## 8.0.0

### Major Changes

- [#1913](https://github.com/anza-xyz/kit/pull/1913) [`80368eb`](https://github.com/anza-xyz/kit/commit/80368eb97c21fb42f3914fc2bfc8a2d75ad81c01) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Stop writing to the execution context in `createTransactionPlanExecutor`

    The `executeTransactionMessage` callback can no longer return a `Signature` or a `Transaction`. Those return values were deprecated when the callback gained the ability to return the context that a successful result should carry, and they are now gone: that context, a complete `TContext`, is the only thing the callback returns. Nothing is written to it on your behalf.

    ```diff
    const transactionPlanExecutor = createTransactionPlanExecutor({
      executeTransactionMessage: async (context, message) => {
        const transaction = await signTransactionMessageWithSigners(message);
        context.transaction = transaction;
    +   const signature = getSignatureFromTransaction(transaction);
        await sendAndConfirmTransaction(transaction, { commitment: 'confirmed' });
    -   return transaction;
    +   return { signature, transaction };
      },
    });
    ```

    The mutable `context` argument is still there, and still serves the failure path: whatever the callback stores on it before it throws is preserved in the resulting `FailedSingleTransactionPlanResult`. The two channels differ only in which outcome they feed. Mutating the context makes a value available to a failed result; returning it makes a value available to a successful one. On success the two are merged, with the returned value taking precedence, so a property stored but not returned is still reported.

    Note that the callback cannot simply return the context it was given — every property on it is optional, so it does not satisfy `TContext`. Build the return value from the values you have instead. This is the point of the return type: a callback that declares a context with a required `signature` and never produces one now fails to compile, rather than yielding a successful result whose `context.signature` is typed but `undefined` at runtime.

    **This unblocks executors that never obtain a fee payer signature.** Previously the executor derived `context.signature` by calling `getSignatureFromTransaction` on a returned transaction, and on any transaction found on the context while handling a failure. That call throws `SOLANA_ERROR__TRANSACTION__FEE_PAYER_SIGNATURE_MISSING` when the fee payer slot is empty, so an executor that deliberately produces partially signed transactions — signed by an authority, to be paid for and submitted by a relayer later — could not succeed, and one that stored such a transaction before failing had its original error replaced by that one. Neither derivation exists any more, so both cases now work. Declare a context type that does not require a signature and store just the transaction:

    ```ts
    const transactionPlanExecutor = createTransactionPlanExecutor<{ transaction: Transaction }>({
        executeTransactionMessage: async (_context, message) => {
            return { transaction: await signTransactionMessageWithSigners(message) };
        },
    });
    ```

    **Signatures are no longer added behind your back.** An executor whose `TContext` requires a `signature` — including the default `TransactionPlanResultContextWithSignature` — must now produce one itself, and the compiler holds it to that. Failed results carry only what the callback stored on the context before it threw; a `signature` is no longer recovered from a stored transaction.

    **`BaseTransactionPlanResultContext` is removed.** It described the fields the executor used to write on your behalf, and nothing writes them any more — what a context holds is entirely `TContext`'s business. Use `TransactionPlanResultContextWithSignature` where you want the signature guarantee, or declare the optional `message` / `signature` / `transaction` fields your own context actually needs.

    **`successfulSingleTransactionPlanResultFromTransaction` is removed.** It was the last place that derived a `signature` on your behalf — by calling `getSignatureFromTransaction`, with the same fee-payer-signature requirement described above — and the executor no longer uses it. Construct results with `successfulSingleTransactionPlanResult` instead, passing the context explicitly:

    ```diff
    - successfulSingleTransactionPlanResultFromTransaction(message, transaction);
    + successfulSingleTransactionPlanResult(message, {
    +   signature: getSignatureFromTransaction(transaction),
    +   transaction,
    + });
    ```

- [#1948](https://github.com/anza-xyz/kit/pull/1948) [`34568a9`](https://github.com/anza-xyz/kit/commit/34568a9f70933017284f2203c6aa7d024fe492e6) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Remove APIs that were deprecated in previous versions: the compute-unit-limit estimation helpers in `@solana/kit`, the `getBigIntDowncastRequestTransformer` in `@solana/rpc-transformers`, the fixed transaction size constants in `@solana/transactions`, and the `SuccessfulBaseTransactionPlanResultContext` type in `@solana/instruction-plans`.

    **BREAKING CHANGES**

    **`estimateComputeUnitLimitFactory` removed from `@solana/kit`.** Use `estimateResourceLimitsFactory` instead. The resource-limits estimator returns both the compute unit limit and (for version 1 transactions) the loaded accounts data size limit from a single simulation call.

    ```diff
    - const estimateComputeUnitLimit = estimateComputeUnitLimitFactory({ rpc });
    - const computeUnitLimit = await estimateComputeUnitLimit(transactionMessage);
    + const estimateResourceLimits = estimateResourceLimitsFactory({ rpc });
    + const { computeUnitLimit } = await estimateResourceLimits(transactionMessage);
    ```

    **`estimateAndSetComputeUnitLimitFactory` removed from `@solana/kit`.** Use `estimateAndSetResourceLimitsFactory` instead, which additionally sets the loaded accounts data size limit for version 1 transactions.

    ```diff
    - const estimateAndSet = estimateAndSetComputeUnitLimitFactory(estimateComputeUnitLimitFactory({ rpc }));
    + const estimateAndSet = estimateAndSetResourceLimitsFactory(estimateResourceLimitsFactory({ rpc }));
      const updatedMessage = await estimateAndSet(transactionMessage);
    ```

    **`fillTransactionMessageProvisoryComputeUnitLimit` removed from `@solana/kit`.** Use `fillTransactionMessageProvisoryResourceLimits` instead, which additionally reserves space for the loaded accounts data size limit on version 1 transactions.

    ```diff
    - const filledMessage = fillTransactionMessageProvisoryComputeUnitLimit(transactionMessage);
    + const filledMessage = fillTransactionMessageProvisoryResourceLimits(transactionMessage);
    ```

    **`getBigIntDowncastRequestTransformer` removed from `@solana/rpc-transformers`.** This transformer was no longer used by the default Solana RPC request transformer. The Solana RPC transport serializes `bigint` values losslessly as large integer literals, and Agave parses JSON integers across the full `u64` range without precision loss, so downcasting `bigint`s to (potentially lossy) `number`s is unnecessary. If you still need this behavior, recreate it with `getTreeWalkerRequestTransformer`.

    **`TRANSACTION_PACKET_SIZE`, `TRANSACTION_PACKET_HEADER`, and `TRANSACTION_SIZE_LIMIT` removed from `@solana/transactions`.** Transaction size is no longer constant, as version 1 transactions have a larger size limit. Use `getTransactionSizeLimit` to get the size limit for a specific transaction based on its version, or the `LEGACY_TRANSACTION_SIZE_LIMIT` and `V1_TRANSACTION_SIZE_LIMIT` constants for a specific version.

    ```diff
    - const numFreeBytes = TRANSACTION_SIZE_LIMIT - getTransactionSize(transaction);
    + const numFreeBytes = getTransactionSizeLimit(transaction) - getTransactionSize(transaction);
    ```

    **`SuccessfulBaseTransactionPlanResultContext` removed from `@solana/instruction-plans`.** Use `TransactionPlanResultContextWithSignature` instead as the context type argument.

    ```diff
    - function processResult(result: SuccessfulSingleTransactionPlanResult<SuccessfulBaseTransactionPlanResultContext>) {
    + function processResult(result: SuccessfulSingleTransactionPlanResult<TransactionPlanResultContextWithSignature>) {
    ```

- [#1910](https://github.com/anza-xyz/kit/pull/1910) [`7b983ba`](https://github.com/anza-xyz/kit/commit/7b983ba1f160c9436018badf7c5a7ca6be91f406) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Let `TContext` decide what a transaction plan result context contains

    The context attached to a transaction plan result was never entirely controlled by the executor. `SuccessfulSingleTransactionPlanResult` hardcoded it as `SuccessfulBaseTransactionPlanResultContext & TContext`, and `createTransactionPlanExecutor` mixed further properties into both the callback's context and the executor's result type. Because intersections only ever narrow, no choice of `TContext` could relax the required `signature` — which made it impossible to type an executor that partially signs transactions for a relayer to submit later.

    `TContext` is now the only thing that says what a context contains. The signature guarantee moved out of the _structure_ of the result types and into the _default_ value of `TContext`, so every zero-type-argument spelling behaves exactly as it did before.

    **A new context type.** `TransactionPlanResultContextWithSignature` guarantees a `signature` and is the new default everywhere. `SuccessfulBaseTransactionPlanResultContext` is deprecated in favour of it.

    **Explicit context types must be migrated.** Intersect the new default to keep the signature guarantee:

    ```diff
    - SingleTransactionPlanResult<{ startedAt: number }>
    + SingleTransactionPlanResult<TransactionPlanResultContextWithSignature & { startedAt: number }>
    ```

    **The executor callback now receives `Partial<TContext>`.** A fresh, empty context is created for every transaction message and filling it in is the callback's job, but its properties used to be typed as required — so a callback could read one before writing it, be told a value was there, and get `undefined` at runtime. Everything is optional on entry now. Writing still narrows, so a read after `context.custom = 'value'` gives the non-optional type.

    One consequence is that a callback can no longer annotate its own parameter with required properties, which was a common way to infer a custom context. Use a type argument instead:

    ```diff
    - createTransactionPlanExecutor({
    -     executeTransactionMessage: async (context: { startedAt: number }) => { /* ... */ },
    - })
    + createTransactionPlanExecutor<TransactionPlanResultContextWithSignature & { startedAt: number }>({
    +     executeTransactionMessage: async context => { /* ... */ },
    + })
    ```

    **A returned context no longer has to carry a `signature`.** The `executeTransactionMessage` callback may return the context that a successful result should carry, and that context used to need a signature because the result type hardcoded one. `TContext` decides now: the default still requires it, and a custom `TContext` that omits it is accepted — which is what makes the relayer case above expressible end to end, rather than merely possible at runtime. Consequently the executor no longer tells a returned context apart from a returned `Transaction` by looking for a `signature` on it, since a context may not have one; it looks for the `signatures` map that only a `Transaction` has.

    **Failed and canceled results type their context as `Readonly<Partial<TContext>>`.** Those branches never guaranteed custom properties at runtime — the context is built incrementally and the callback may throw at any point — so the types now say so.

    **Inference from object literals is narrower**, since the result constructors no longer add properties you did not pass. `successfulSingleTransactionPlanResult(message, { signature })` infers `Readonly<{ signature: Signature }>` rather than a context that also carried optional `message` and `transaction` fields plus an index signature, so reading `result.context.message` off it is now an error. On the failed and canceled constructors the `Partial` goes further: even a field you did pass comes back optional, so `failedSingleTransactionPlanResult(message, error, { transaction }).context.transaction` is `Transaction | undefined`. Pass an explicit type argument wherever you need a field to type as required. Relatedly, `successfulSingleTransactionPlanResultFromTransaction`'s optional `context` parameter changes from `Omit<BaseTransactionPlanResultContext, 'signature' | 'transaction'> & TContext` to `TContext`; `signature` and `transaction` are still derived from the `transaction` argument and intersected into the result's context type.

    **Helpers that consume results now accept any context.** `passthroughFailedTransactionPlanExecution`, `createFailedToSendTransactionError`, `createFailedToSendTransactionsError` and `createFailedToExecuteTransactionPlanError` were non-generic, so they implicitly demanded the default signature-guaranteeing context and rejected results parameterised with anything else. They are now generic over `TContext` and preserve it. Where they read a signature to build an error message they narrow it at runtime, so a result without one simply omits it from the message.

    **Execution behaviour is unchanged.** The executor still populates `context.signature` from the signature or transaction your callback returns, and still recovers one for failed results from a `transaction` left on the context. Those writes just no longer show up in the result type unless your `TContext` asked for them. The behavioural changes are the two described above: an error message built from a context whose `signature` is absent, or is not a string, now omits it rather than interpolating whatever was there, and a returned context is recognised by the absence of a `signatures` map rather than the presence of a `signature`.

### Minor Changes

- [#1902](https://github.com/anza-xyz/kit/pull/1902) [`cb09af6`](https://github.com/anza-xyz/kit/commit/cb09af68d23207d3b75974d2f971dacb7f72c0cb) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add `SOLANA_ERROR__FAILED_TO_SIGN_TRANSACTION` and `SOLANA_ERROR__FAILED_TO_SIGN_TRANSACTIONS` error codes, together with the `createFailedToSignTransactionError` and `createFailedToSignTransactionsError` factories that raise them. These are the signing counterparts to the existing failed-to-send codes and factories, intended for high-level wrappers that sign transactions without submitting them: such a wrapper can now translate the low-level `SOLANA_ERROR__INSTRUCTION_PLANS__FAILED_TO_EXECUTE_TRANSACTION_PLAN` thrown by an executor into a user-facing error, exactly as the sending wrappers already do.

    The signing errors carry the same context as their sending counterparts, including the non-enumerable `transactionPlanResult` and the optional simulation `logs` and `preflightData`. Those simulation fields are populated for signing too, because executors typically estimate resource limits by simulating before they sign, so a failed estimation reaches the error the same way it does when sending.

    They differ from the sending errors in one respect: the message carries no indicator of where the failure happened. That indicator exists to locate a failure relative to network submission — `(preflight)` before it, or the transaction signature after it — and signing never submits, so neither applies. A signature would be particularly misleading, since quoting one implies the transaction reached the network when it never did. The `logs` and `preflightData` context properties are still populated whenever a simulation was responsible, and those logs still appear in the message, so only the prefix is dropped.

### Patch Changes

- Updated dependencies [[`5d526f7`](https://github.com/anza-xyz/kit/commit/5d526f713789068a93e265da70a9bfafb14b6036), [`34568a9`](https://github.com/anza-xyz/kit/commit/34568a9f70933017284f2203c6aa7d024fe492e6), [`ca01807`](https://github.com/anza-xyz/kit/commit/ca018075c9d33764f9d7760af0147fb83786e9a8), [`94adb60`](https://github.com/anza-xyz/kit/commit/94adb60d0c67dc06f67b27bd11d77ed66302c9cb), [`cb09af6`](https://github.com/anza-xyz/kit/commit/cb09af68d23207d3b75974d2f971dacb7f72c0cb)]:
    - @solana/transactions@8.0.0
    - @solana/transaction-messages@8.0.0
    - @solana/errors@8.0.0
    - @solana/instructions@8.0.0
    - @solana/keys@8.0.0
    - @solana/promises@8.0.0

## 7.1.1

### Patch Changes

- [#1924](https://github.com/anza-xyz/kit/pull/1924) [`769da66`](https://github.com/anza-xyz/kit/commit/769da66f2aeba1eb043da05d1a639ee6deb92b50) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Deprecate transaction plan result APIs being removed in v8

    Both of the following are deprecated and will be removed in the next major version.

    `successfulSingleTransactionPlanResultFromTransaction` derives the transaction `signature` on your behalf by calling `getSignatureFromTransaction`, which throws when the transaction's fee payer has not signed it. Construct results with `successfulSingleTransactionPlanResult` instead, passing the context explicitly:

    ```diff
    - successfulSingleTransactionPlanResultFromTransaction(message, transaction, context);
    + successfulSingleTransactionPlanResult(message, {
    +   ...context,
    +   signature: getSignatureFromTransaction(transaction),
    +   transaction,
    + });
    ```

    `BaseTransactionPlanResultContext` goes away together with the intersections that graft it onto every `SingleTransactionPlanResult`. The context of a result is becoming entirely caller-defined — it will be exactly the `TContext` you supply — so there will be no separate base shape to merge in. If you refer to this type, declare whichever of its fields you need on your own context type instead:

    ```ts
    type MyContext = {
        message?: TransactionMessage & TransactionMessageWithFeePayer;
        signature?: Signature;
        transaction?: Transaction;
    };
    ```

- Updated dependencies []:
    - @solana/keys@7.1.1
    - @solana/transaction-messages@7.1.1
    - @solana/transactions@7.1.1
    - @solana/instructions@7.1.1
    - @solana/errors@7.1.1
    - @solana/promises@7.1.1

## 7.1.0

### Minor Changes

- [#1915](https://github.com/anza-xyz/kit/pull/1915) [`9e7daea`](https://github.com/anza-xyz/kit/commit/9e7daeae57e49efa7624aeb6daa74a78654a7d9a) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Let the `createTransactionPlanExecutor` callback return the context of a successful result

    The `executeTransactionMessage` callback may now return the context that a successful result should carry, instead of a `Signature` or a `Transaction`. When it does, that context is used as-is: nothing is derived from it, and in particular `getSignatureFromTransaction` is never called on your behalf.

    ```diff
    const transactionPlanExecutor = createTransactionPlanExecutor({
      executeTransactionMessage: async (context, message) => {
        const transaction = await signTransactionMessageWithSigners(message);
        context.transaction = transaction;
    +   const signature = getSignatureFromTransaction(transaction);
        await sendAndConfirmTransaction(transaction, { commitment: 'confirmed' });
    -   return transaction;
    +   return { signature, transaction };
      },
    });
    ```

    Since a successful result always carries a signature, a returned context must include one — a callback that declares a custom context and forgets a property of it now fails to compile, rather than producing a result whose context is typed but `undefined` at runtime. That signature is also how the executor tells a returned context apart from a returned `Transaction`, which keeps its signatures in a `signatures` map and therefore never has one.

    The mutable `context` argument is unchanged and still serves the failure path: whatever the callback stores on it before it throws is preserved in the resulting `FailedSingleTransactionPlanResult`. On success the two are merged, with the returned context taking precedence, so a property stored but not returned is still reported.

    **Returning a `Signature` or a `Transaction` is deprecated.** Both still behave exactly as before — a returned signature is stored as `context.signature`, and a returned transaction is stored as `context.transaction` with its signature derived from it — and IDEs now flag those call sites, because `createTransactionPlanExecutor` gained a deprecated overload that only matches callbacks returning those types. Note that a config declared as `TransactionPlanExecutorConfig` up front is not flagged, since that type permits either return style.

    Prefer returning a context, since deriving a signature from a transaction throws `SOLANA_ERROR__TRANSACTION__FEE_PAYER_SIGNATURE_MISSING` when the fee payer slot is empty. An executor that deliberately produces partially signed transactions — signed by an authority, to be paid for and submitted by a relayer later — can now succeed by returning its own signature alongside the transaction. Dropping the signature from a successful result's context altogether remains impossible, since `SuccessfulSingleTransactionPlanResult` guarantees one.

    Failure handling is unchanged, including the signature still derived from a `transaction` left on the context when the callback throws. Since the callback never returned anything in that case, there is nothing to bypass that derivation, so a callback working with fee-payer-unsigned transactions should avoid storing them on the context — otherwise deriving a signature from one replaces the error it meant to report.

### Patch Changes

- Updated dependencies [[`7022c26`](https://github.com/anza-xyz/kit/commit/7022c262ba75bdd243c148c4f0759c2546159b6f), [`327760c`](https://github.com/anza-xyz/kit/commit/327760c101bf4bebd8602581ad4894aa6ff9c731), [`14a3e5b`](https://github.com/anza-xyz/kit/commit/14a3e5b600e6a034749616fb25f762aed01a7a43)]:
    - @solana/errors@7.1.0
    - @solana/transaction-messages@7.1.0
    - @solana/instructions@7.1.0
    - @solana/keys@7.1.0
    - @solana/transactions@7.1.0
    - @solana/promises@7.1.0

## 7.0.0

### Major Changes

- [#1723](https://github.com/anza-xyz/kit/pull/1723) [`069d56d`](https://github.com/anza-xyz/kit/commit/069d56d69226f755412b282c22818cbc90f2db4f) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add configurable instruction-count limits to transaction planners and message packers, and default planned and packed transaction messages to 16 instructions. The planner limit applies to the final transaction message, including instructions returned by `createTransactionMessage` or added by `onTransactionMessageUpdated`, and can be overridden when creating a planner or for an individual planning call.

    This is useful because Solana limits transactions to 64 instructions, including inner instructions. Kit does not know how many inner instructions each instruction will require when executed. The default of 16 assumes an average of 3 additional inner instructions per top-level instruction.

    When a transaction message reaches this configured ceiling, the planner and message packer throw the new `SOLANA_ERROR__INSTRUCTION_PLANS__MAX_INSTRUCTIONS_PER_TRANSACTION_EXCEEDED` error rather than the `SOLANA_ERROR__TRANSACTION__TOO_MANY_INSTRUCTIONS` error reserved for the hard 64-instruction limit, so the configurable soft limit is distinguishable from the format-enforced one. Throws `SOLANA_ERROR__INSTRUCTION_PLANS__INVALID_MAX_INSTRUCTIONS_PER_TRANSACTION` is the configured max is invalid (not a positive integer, or greater than 64).

    Configure a maximum for every plan created by a transaction planner:

    ```ts
    const transactionPlanner = createTransactionPlanner({
        createTransactionMessage,
        maxInstructionsPerTransaction: 32,
    });
    ```

    Override the maximum for an individual planning request:

    ```ts
    const transactionPlan = await transactionPlanner(instructionPlan, {
        maxInstructionsPerTransaction: 8,
    });
    ```

    Override the maximum when packing a message directly:

    ```ts
    const packedTransactionMessage = messagePacker.packMessageToCapacity(transactionMessage, {
        maxInstructions: 32,
    });
    ```

    **BREAKING CHANGES**

    **Transaction planners and message packers now default to 16 instructions per transaction.** Plans and direct message packer calls that previously fit 17 to 64 top-level instructions in one transaction message may now be split into multiple transaction messages. Apps that depend on larger single-transaction plans can preserve the previous top-level instruction limit by configuring `maxInstructionsPerTransaction: 64` on transaction planners or `maxInstructions: 64` on direct message packer calls; the hard transaction-message limit of 64 top-level instructions still applies.

    ```diff
     const transactionPlanner = createTransactionPlanner({
         createTransactionMessage,
    +    maxInstructionsPerTransaction: 64,
     });
    ```

    ```diff
    -const packedTransactionMessage = messagePacker.packMessageToCapacity(transactionMessage);
    +const packedTransactionMessage = messagePacker.packMessageToCapacity(transactionMessage, { maxInstructions: 64 });
    ```

### Patch Changes

- Updated dependencies [[`3014977`](https://github.com/anza-xyz/kit/commit/30149771475d45b6cfff1c4aacd16c8f7256e256), [`772b82c`](https://github.com/anza-xyz/kit/commit/772b82c4f18c418100560a5010b17e6b40dd7ab3), [`e193711`](https://github.com/anza-xyz/kit/commit/e1937110a3eb300e184b10732f82ccfefe9c2a3f), [`069d56d`](https://github.com/anza-xyz/kit/commit/069d56d69226f755412b282c22818cbc90f2db4f)]:
    - @solana/errors@7.0.0
    - @solana/instructions@7.0.0
    - @solana/keys@7.0.0
    - @solana/transaction-messages@7.0.0
    - @solana/transactions@7.0.0
    - @solana/promises@7.0.0

## 6.10.0

### Patch Changes

- Updated dependencies [[`c318d7f`](https://github.com/anza-xyz/kit/commit/c318d7f2e16fec92859503af41102792be01cece), [`460557b`](https://github.com/anza-xyz/kit/commit/460557b9f706f22aa384cb175deeb45c30081166), [`40e0848`](https://github.com/anza-xyz/kit/commit/40e084878ca49f37f38065c8b2f64f1b62454f36), [`47a785b`](https://github.com/anza-xyz/kit/commit/47a785bdb47f89443cccb69151650974d0f57f65), [`6b499ee`](https://github.com/anza-xyz/kit/commit/6b499ee38a3f695951a8505f23964839fd308b3d), [`74b8d3d`](https://github.com/anza-xyz/kit/commit/74b8d3d5166b4857ab722eae0ec5e2843e480a4b)]:
    - @solana/errors@6.10.0
    - @solana/instructions@6.10.0
    - @solana/keys@6.10.0
    - @solana/transaction-messages@6.10.0
    - @solana/transactions@6.10.0
    - @solana/promises@6.10.0

## 6.9.0

### Minor Changes

- [#1562](https://github.com/anza-xyz/kit/pull/1562) [`096c48e`](https://github.com/anza-xyz/kit/commit/096c48e6771ad7ea833cb4ca51206b7cc827a3d7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Bump the TypeScript peer dependency floor from `>=5.0.0` to `>=5.4.0`.

### Patch Changes

- Updated dependencies [[`8d73de5`](https://github.com/anza-xyz/kit/commit/8d73de5241d709946431f2fdda74f2a0df5e9529), [`92126f4`](https://github.com/anza-xyz/kit/commit/92126f438afff8b7521f827cf0e92b1d2cd69c55), [`a5ef97b`](https://github.com/anza-xyz/kit/commit/a5ef97b17fe747de1e2bee0189ed44e20c0f6c40), [`e82e03e`](https://github.com/anza-xyz/kit/commit/e82e03eb0e982db74f96d11b9aa8fefb4f0038c3), [`096c48e`](https://github.com/anza-xyz/kit/commit/096c48e6771ad7ea833cb4ca51206b7cc827a3d7)]:
    - @solana/promises@6.9.0
    - @solana/errors@6.9.0
    - @solana/instructions@6.9.0
    - @solana/keys@6.9.0
    - @solana/transaction-messages@6.9.0
    - @solana/transactions@6.9.0

## 6.8.0

### Patch Changes

- [#1532](https://github.com/anza-xyz/kit/pull/1532) [`667a0f0`](https://github.com/anza-xyz/kit/commit/667a0f059f5432244ab2cf8a23a22f53c7a36b4b) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Update the TypeScript peer dependency from `^5.0.0` to `>=5.0.0` to allow TypeScript 6 and above.

- Updated dependencies [[`d79f8d1`](https://github.com/anza-xyz/kit/commit/d79f8d115065557194db9604f3a0bfef7d37a2b6), [`667a0f0`](https://github.com/anza-xyz/kit/commit/667a0f059f5432244ab2cf8a23a22f53c7a36b4b), [`fdfcb6c`](https://github.com/anza-xyz/kit/commit/fdfcb6cbf439eb55e07ad7d59372347bd816d6d3), [`43bc570`](https://github.com/anza-xyz/kit/commit/43bc570a5b51a9fda75abc1f0f818728ca3cd439), [`ffb7665`](https://github.com/anza-xyz/kit/commit/ffb76652f6b887eb5020c3584f1d827a1098dccc)]:
    - @solana/keys@6.8.0
    - @solana/errors@6.8.0
    - @solana/instructions@6.8.0
    - @solana/promises@6.8.0
    - @solana/transaction-messages@6.8.0
    - @solana/transactions@6.8.0

## 6.7.0

### Patch Changes

- Updated dependencies []:
    - @solana/errors@6.7.0
    - @solana/instructions@6.7.0
    - @solana/keys@6.7.0
    - @solana/promises@6.7.0
    - @solana/transaction-messages@6.7.0
    - @solana/transactions@6.7.0

## 6.6.0

### Minor Changes

- [#1499](https://github.com/anza-xyz/kit/pull/1499) [`742ffca`](https://github.com/anza-xyz/kit/commit/742ffcaf5304f702334e1f0b2a14cf208ae0ee5f) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add version-aware transaction size limits. Version 1 transactions now allow up to 4096 bytes, while legacy and v0 transactions continue to use the existing 1232-byte limit. Two new helper functions are exported from `@solana/transactions`: `getTransactionSizeLimit` for compiled `Transaction` objects, and `getTransactionMessageSizeLimit` for `TransactionMessage` objects.

    The existing `TRANSACTION_SIZE_LIMIT`, `TRANSACTION_PACKET_SIZE`, and `TRANSACTION_PACKET_HEADER` constants are now deprecated in favour of `getTransactionSizeLimit` and will be removed in a future major version.

### Patch Changes

- [#1497](https://github.com/anza-xyz/kit/pull/1497) [`f055201`](https://github.com/anza-xyz/kit/commit/f055201c2dd3a4a69b9894d66b622ae81c13b8cd) Thanks [@mcintyre94](https://github.com/mcintyre94)! - The transaction planner now handles the four new transaction compilation constraint errors (`TOO_MANY_ACCOUNT_ADDRESSES`, `TOO_MANY_SIGNER_ADDRESSES`, `TOO_MANY_INSTRUCTIONS`, `TOO_MANY_ACCOUNTS_IN_INSTRUCTION`) gracefully. When adding an instruction to an existing candidate transaction would violate a constraint, the planner splits it into a new transaction — the same behaviour it already had for transactions that exceed the byte size limit. If even a fresh transaction cannot accommodate the instruction, the constraint error propagates to the caller.

- Updated dependencies [[`742ffca`](https://github.com/anza-xyz/kit/commit/742ffcaf5304f702334e1f0b2a14cf208ae0ee5f), [`7f02d23`](https://github.com/anza-xyz/kit/commit/7f02d23948cc09e3f0bc70931d845569f1cb38ad)]:
    - @solana/transactions@6.6.0
    - @solana/errors@6.6.0
    - @solana/transaction-messages@6.6.0
    - @solana/instructions@6.6.0
    - @solana/keys@6.6.0
    - @solana/promises@6.6.0

## 6.5.0

### Patch Changes

- Updated dependencies []:
    - @solana/errors@6.5.0
    - @solana/instructions@6.5.0
    - @solana/keys@6.5.0
    - @solana/promises@6.5.0
    - @solana/transaction-messages@6.5.0
    - @solana/transactions@6.5.0

## 6.4.0

### Patch Changes

- [#1470](https://github.com/anza-xyz/kit/pull/1470) [`896412d`](https://github.com/anza-xyz/kit/commit/896412da20ced2b81f9f529e9b5feef16b7e790f) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add trailing newline to multi-line error messages so that chained error causes render on their own line.

- Updated dependencies [[`084e92e`](https://github.com/anza-xyz/kit/commit/084e92e668d41041c6424d616441557560873888)]:
    - @solana/transaction-messages@6.4.0
    - @solana/instructions@6.4.0
    - @solana/keys@6.4.0
    - @solana/transactions@6.4.0
    - @solana/errors@6.4.0
    - @solana/promises@6.4.0

## 6.3.1

### Patch Changes

- [#1464](https://github.com/anza-xyz/kit/pull/1464) [`a557a62`](https://github.com/anza-xyz/kit/commit/a557a62e0f42d2d526f0b8fbdd0a9fcc08ac9ef7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add the last 8 transaction log lines to the error message of `SOLANA_ERROR__FAILED_TO_SEND_TRANSACTION` and `SOLANA_ERROR__FAILED_TO_SEND_TRANSACTIONS` (when only one transaction failed).

- Updated dependencies []:
    - @solana/errors@6.3.1
    - @solana/instructions@6.3.1
    - @solana/keys@6.3.1
    - @solana/promises@6.3.1
    - @solana/transaction-messages@6.3.1
    - @solana/transactions@6.3.1

## 6.3.0

### Minor Changes

- [#1444](https://github.com/anza-xyz/kit/pull/1444) [`f47d5cf`](https://github.com/anza-xyz/kit/commit/f47d5cf30512bbae3233f0ddccae45462af7f309) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Enrich the `SOLANA_ERROR__TRANSACTION__FAILED_WHEN_SIMULATING_TO_ESTIMATE_COMPUTE_LIMIT` error context with the full simulation result (`Omit<RpcSimulateTransactionResult, 'err'>`) and add it to `SolanaErrorCodeWithCause`, aligning it with the `SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SEND_TRANSACTION_PREFLIGHT_FAILURE` error.

### Patch Changes

- Updated dependencies [[`f47d5cf`](https://github.com/anza-xyz/kit/commit/f47d5cf30512bbae3233f0ddccae45462af7f309)]:
    - @solana/errors@6.3.0
    - @solana/instructions@6.3.0
    - @solana/keys@6.3.0
    - @solana/transaction-messages@6.3.0
    - @solana/transactions@6.3.0
    - @solana/promises@6.3.0

## 6.2.0

### Patch Changes

- [#1435](https://github.com/anza-xyz/kit/pull/1435) [`98a8869`](https://github.com/anza-xyz/kit/commit/98a8869d5a728a65b7a525d87ed481616112503c) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `createFailedToExecuteTransactionPlanError` factory helper for custom transaction plan executor authors and refactor the built-in executor to use it.

- [#1434](https://github.com/anza-xyz/kit/pull/1434) [`79db829`](https://github.com/anza-xyz/kit/commit/79db8292b2064145f615576589d8ecbf32196dc1) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `createFailedToSendTransactionError` and `createFailedToSendTransactionsError` factory helpers that create high-level `SolanaError` instances from failed or canceled transaction plan results, with unwrapped simulation errors, preflight data, and logs in the error context.

- [#1433](https://github.com/anza-xyz/kit/pull/1433) [`49c1195`](https://github.com/anza-xyz/kit/commit/49c1195637a8d550b864918e96d9f9681f658bfe) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `abortReason` to the `SOLANA_ERROR__INSTRUCTION_PLANS__FAILED_TO_EXECUTE_TRANSACTION_PLAN` error context so consumers can access the abort reason when converting this error to higher-level error types.

- Updated dependencies [[`0d0be3e`](https://github.com/anza-xyz/kit/commit/0d0be3e18bfbb053b92c4b2d338c5bb0ed414bcc), [`7568a12`](https://github.com/anza-xyz/kit/commit/7568a127e1d1197d2362be464117bc41c82b01ad), [`e33a65f`](https://github.com/anza-xyz/kit/commit/e33a65fd18d52bd2d7a0018ff9a152ff6f43a3b3), [`49c1195`](https://github.com/anza-xyz/kit/commit/49c1195637a8d550b864918e96d9f9681f658bfe)]:
    - @solana/errors@6.2.0
    - @solana/instructions@6.2.0
    - @solana/keys@6.2.0
    - @solana/transaction-messages@6.2.0
    - @solana/transactions@6.2.0
    - @solana/promises@6.2.0

## 6.1.0

### Minor Changes

- [#1334](https://github.com/anza-xyz/kit/pull/1334) [`1f6cd4b`](https://github.com/anza-xyz/kit/commit/1f6cd4bc7f41e865ff81ecd819dd9f728c27af77) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `parseInstructionOrTransactionPlanInput` helper that converts flexible inputs (instruction plan input or transaction plan input) into an `InstructionPlan` or `TransactionPlan`

- [#1332](https://github.com/anza-xyz/kit/pull/1332) [`50010b5`](https://github.com/anza-xyz/kit/commit/50010b5b791ff0e6d8636ded3af33158f2380e4e) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `parseInstructionPlanInput` helper that converts flexible inputs (single instruction, instruction plan, or array) into an `InstructionPlan`

- [#1333](https://github.com/anza-xyz/kit/pull/1333) [`33234f5`](https://github.com/anza-xyz/kit/commit/33234f50760e34a21072304e6aaf1a31b7a410f1) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `parseTransactionPlanInput` helper that converts flexible inputs (single transaction message, transaction plan, or array) into an `TransactionPlan`

### Patch Changes

- Updated dependencies [[`3f711e1`](https://github.com/anza-xyz/kit/commit/3f711e16bc38657d5d1ff71cf98e73897ff19ea5), [`215027c`](https://github.com/anza-xyz/kit/commit/215027c49845bd5cbd86d3da396f0c3895283d75)]:
    - @solana/errors@6.1.0
    - @solana/transaction-messages@6.1.0
    - @solana/transactions@6.1.0
    - @solana/instructions@6.1.0
    - @solana/keys@6.1.0
    - @solana/promises@6.1.0

## 6.0.1

### Patch Changes

- Updated dependencies [[`2d3296f`](https://github.com/anza-xyz/kit/commit/2d3296f1ea03184455197d0284be73ada999b492), [`a8a57ce`](https://github.com/anza-xyz/kit/commit/a8a57cebc47caa24f6d105c346427baa244fa462)]:
    - @solana/transaction-messages@6.0.1
    - @solana/transactions@6.0.1
    - @solana/errors@6.0.1
    - @solana/instructions@6.0.1
    - @solana/keys@6.0.1
    - @solana/promises@6.0.1

## 6.0.0

### Major Changes

- [#1302](https://github.com/anza-xyz/kit/pull/1302) [`5f12df2`](https://github.com/anza-xyz/kit/commit/5f12df20b6f4b4b3536cc76c69b90fb8dc22455d) Thanks [@lorisleiva](https://github.com/lorisleiva)! - The `executeTransactionMessage` callback in `createTransactionPlanExecutor` now receives a mutable context object as its first argument. This context can be incrementally populated during execution (e.g. with the latest transaction message, the compiled transaction, or custom properties) and is preserved in the resulting `SingleTransactionPlanResult` regardless of the outcome. If an error is thrown at any point in the callback, any attributes already saved to the context will still be available in the `FailedSingleTransactionPlanResult`, which is useful for debugging failures or building recovery plans.

    The callback must now return either a `Signature` or a full `Transaction` object directly, instead of wrapping the result in an object.

    **BREAKING CHANGES**

    **`executeTransactionMessage` callback signature changed.** The callback now receives `(context, message, config)` instead of `(message, config)` and returns `Signature | Transaction` instead of `{ transaction: Transaction } | { signature: Signature }`.

    ```diff
      const executor = createTransactionPlanExecutor({
    -   executeTransactionMessage: async (message, { abortSignal }) => {
    +   executeTransactionMessage: async (context, message, { abortSignal }) => {
          const transaction = await signTransactionMessageWithSigners(message);
    +     context.transaction = transaction;
          await sendAndConfirmTransaction(transaction, { commitment: 'confirmed' });
    -     return { transaction };
    +     return transaction;
        }
      });
    ```

    **Custom context is now set via mutation instead of being returned.** Previously, custom context was returned as part of the result object. Now, it must be set directly on the mutable context argument.

    ```diff
      const executor = createTransactionPlanExecutor({
    -   executeTransactionMessage: async (message) => {
    -     const transaction = await signAndSend(message);
    -     return { transaction, context: { custom: 'value' } };
    +   executeTransactionMessage: async (context, message) => {
    +     context.custom = 'value';
    +     const transaction = await signAndSend(message);
    +     return transaction;
        }
      });
    ```

- [#1293](https://github.com/anza-xyz/kit/pull/1293) [`5c810ac`](https://github.com/anza-xyz/kit/commit/5c810ac20414a893b94045f0e89f01a8ca79ba8a) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Reshape the successful `SingleTransactionPlanResult` factory functions. The `successfulSingleTransactionPlanResult` helper now accepts a context object (which must include a `signature` property) instead of a separate `signature` argument. A new `successfulSingleTransactionPlanResultFromTransaction` helper is introduced for the common case of creating a successful result from a full `Transaction` object.

    **BREAKING CHANGES**

    **`successfulSingleTransactionPlanResult` renamed to `successfulSingleTransactionPlanResultFromTransaction`.** If you were creating a successful result from a `Transaction`, update the function name.

    ```diff
    - successfulSingleTransactionPlanResult(message, transaction)
    + successfulSingleTransactionPlanResultFromTransaction(message, transaction)
    ```

    **`successfulSingleTransactionPlanResultFromSignature` renamed to `successfulSingleTransactionPlanResult` with a new signature.** The `signature` is no longer a separate argument — it must be included in the `context` object.

    ```diff
    - successfulSingleTransactionPlanResultFromSignature(message, signature)
    + successfulSingleTransactionPlanResult(message, { signature })
    ```

    ```diff
    - successfulSingleTransactionPlanResultFromSignature(message, signature, context)
    + successfulSingleTransactionPlanResult(message, { ...context, signature })
    ```

- [#1309](https://github.com/anza-xyz/kit/pull/1309) [`bd3d5f1`](https://github.com/anza-xyz/kit/commit/bd3d5f11eac57d1930a747af9ae02cde07d13aa1) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add a new `planType` property to all `InstructionPlan`, `TransactionPlan`, and `TransactionPlanResult` types to distinguish them from each other at runtime. This property is a string literal with the value `'instructionPlan'`, `'transactionPlan'`, or `'transactionPlanResult'` respectively. It also adds new type guard functions that make use of that new property: `isInstructionPlan`, `isTransactionPlan`, and `isTransactionPlanResult`.

    **BREAKING CHANGES**

    **`InstructionPlan`, `TransactionPlan`, and `TransactionPlanResult` type guards updated.** All factories have been updated to add the new `planType` property but any custom instantiation of these types must be updated to include it as well.

    ```diff
      const myInstructionPlan: InstructionPlan = {
        kind: 'parallel',
        plans: [/* ... */],
    +   planType: 'instructionPlan',
      };

      const myTransactionPlan: TransactionPlan = {
        kind: 'parallel',
        plans: [/* ... */],
    +   planType: 'transactionPlan',
      };

      const myTransactionPlanResult: TransactionPlanResult = {
        kind: 'parallel',
        plans: [/* ... */],
    +   planType: 'transactionPlanResult',
      };
    ```

- [#1311](https://github.com/anza-xyz/kit/pull/1311) [`91cdb71`](https://github.com/anza-xyz/kit/commit/91cdb7129daaf0fa0a6d78d16a571e6f2a3feded) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Remove deprecated function `getAllSingleTransactionPlans`

    **BREAKING CHANGES**

    **`getAllSingleTransactionPlans` removed.** Use `flattenTransactionPlan` instead.

    ```diff
    - const singlePlans = getAllSingleTransactionPlans(transactionPlan);
    + const singlePlans = flattenTransactionPlan(transactionPlan);
    ```

- [#1276](https://github.com/anza-xyz/kit/pull/1276) [`2fbad6a`](https://github.com/anza-xyz/kit/commit/2fbad6ab60789e4207f6c4c95c4c2ac514aafab5) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Reshape `SingleTransactionPlanResult` from a single object type with a `status` discriminated union into three distinct types: `SuccessfulSingleTransactionPlanResult`, `FailedSingleTransactionPlanResult`, and `CanceledSingleTransactionPlanResult`. This flattens the result structure so that `status` is now a string literal (`'successful'`, `'failed'`, or `'canceled'`) and properties like `context`, `error`, and `plannedMessage` live at the top level of each variant.

    Other changes include:
    - Rename the `message` property to `plannedMessage` on all single transaction plan result types. This makes it clearer that this original planned message from the `TransactionPlan`, not the final message that was sent to the network.
    - Move the `context` object from inside the `status` field to the top level of each result variant. All variants now carry a `context` — not just successful ones.
    - Expand `context` attribute to optionally include `message`, `signature`, and `transaction` properties. These properties are meant to hold the actual `TransactionMessage`, `Signature`, and `Transaction` used when the transaction was sent to the network — which may differ from the originally `plannedMessage`.
    - Remove the now-unused `TransactionPlanResultStatus` type.
    - `failedSingleTransactionPlanResult` and `canceledSingleTransactionPlanResult` now accept an optional `context` parameter too.

    **BREAKING CHANGES**

    **Accessing the status kind.** Replace `result.status.kind` with `result.status`.

    ```diff
    - if (result.status.kind === 'successful') { /* ... */ }
    + if (result.status === 'successful') { /* ... */ }
    ```

    **Accessing the signature.** The signature has moved from `result.status.signature` to `result.context.signature`.

    ```diff
    - const sig = result.status.signature;
    + const sig = result.context.signature;
    ```

    **Accessing the transaction.** The transaction has moved from `result.status.transaction` to `result.context.transaction`.

    ```diff
    - const tx = result.status.transaction;
    + const tx = result.context.transaction;
    ```

    **Accessing the error.** The error has moved from `result.status.error` to `result.error`.

    ```diff
    - const err = result.status.error;
    + const err = result.error;
    ```

    **Accessing the context.** The context has moved from `result.status.context` to `result.context`.

    ```diff
    - const ctx = result.status.context;
    + const ctx = result.context;
    ```

    **Accessing the message.** The `message` property has been renamed to `plannedMessage`.

    ```diff
    - const msg = result.message;
    + const msg = result.plannedMessage;
    ```

    **`TransactionPlanResultStatus` removed.** Code that references this type must be updated to use the individual result variant types (`SuccessfulSingleTransactionPlanResult`, `FailedSingleTransactionPlanResult`, `CanceledSingleTransactionPlanResult`) or the `SingleTransactionPlanResult` union directly.

### Minor Changes

- [#1275](https://github.com/anza-xyz/kit/pull/1275) [`f8ef83e`](https://github.com/anza-xyz/kit/commit/f8ef83ee7491db8aa7331a0628045ee9072196a4) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add missing `TContext`, `TTransactionMessage` and/or `TSingle` type parameters to `TransactionPlanResult` types and helper functions to better preserve type information through narrowing operations.

### Patch Changes

- Updated dependencies [[`f80b6de`](https://github.com/anza-xyz/kit/commit/f80b6de0649ed2df3aa64fdd01215322bb8cc926), [`b82df4c`](https://github.com/anza-xyz/kit/commit/b82df4c98a9f157c030f62735f4427ba095bee6a), [`986a09c`](https://github.com/anza-xyz/kit/commit/986a09c56c38c2a91752972ec258fe790f8620db)]:
    - @solana/transaction-messages@6.0.0
    - @solana/transactions@6.0.0
    - @solana/errors@6.0.0
    - @solana/instructions@6.0.0
    - @solana/keys@6.0.0
    - @solana/promises@6.0.0

## 5.5.1

### Patch Changes

- [#1264](https://github.com/anza-xyz/kit/pull/1264) [`d957526`](https://github.com/anza-xyz/kit/commit/d9575263c3e563c6951cd35bbc6e65e70a0e6a10) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Exports missing helpers in errors and instruction-plans

- Updated dependencies [[`d957526`](https://github.com/anza-xyz/kit/commit/d9575263c3e563c6951cd35bbc6e65e70a0e6a10)]:
    - @solana/errors@5.5.1
    - @solana/instructions@5.5.1
    - @solana/keys@5.5.1
    - @solana/transaction-messages@5.5.1
    - @solana/transactions@5.5.1
    - @solana/promises@5.5.1

## 5.5.0

### Minor Changes

- [#1245](https://github.com/anza-xyz/kit/pull/1245) [`f731129`](https://github.com/anza-xyz/kit/commit/f731129939bac8b2574ecbbcd6afe0a0a6b00e5f) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add `flattenInstructionPlan` and `flattenTransactionPlan` functions, that can be used to remove the sequential/parallel structure from these plans. Deprecate `getAllSingleTransactionPlans` which is superseded by `flattenTransactionPlan`.

- [#1233](https://github.com/anza-xyz/kit/pull/1233) [`b174ed5`](https://github.com/anza-xyz/kit/commit/b174ed531c15d34e354657d3945e4ea5b38932bc) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `everyInstructionPlan`, `everyTransactionPlan` and `everyTransactionPlanResult` functions that can be used to ensure a given predicate holds for all nodes inside their respective plan structures.

- [#1247](https://github.com/anza-xyz/kit/pull/1247) [`ea97d43`](https://github.com/anza-xyz/kit/commit/ea97d43f588c6b5bf3d4bd96464f3c927967ae28) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add a new function `appendTransactionMessageInstructionPlan` that can be used to add the instructions from an instruction plan to a transaction message

- [#1253](https://github.com/anza-xyz/kit/pull/1253) [`b4f5897`](https://github.com/anza-xyz/kit/commit/b4f5897cab50a92f50b6b390ae76d743173c26dd) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `isX` and `assertIsX` type guard helpers for instruction plans, transaction plans, and transaction plan results

- [#1243](https://github.com/anza-xyz/kit/pull/1243) [`60e8c45`](https://github.com/anza-xyz/kit/commit/60e8c456356d52fb93637a6323cac9d9b2fc6816) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `transformInstructionPlan`, `transformTransactionPlan` and `transformTransactionPlanResult` helpers for bottom-up transformation of instruction plan trees.

- [#1235](https://github.com/anza-xyz/kit/pull/1235) [`a47e441`](https://github.com/anza-xyz/kit/commit/a47e44109e90ddb03193d4e1e207f9e68118679d) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `passthroughFailedTransactionPlanExecution` helper function that wraps a transaction plan execution promise to return a `TransactionPlanResult` even on execution failure. This allows handling execution results in a unified way without try/catch.

- [#1254](https://github.com/anza-xyz/kit/pull/1254) [`ba3f186`](https://github.com/anza-xyz/kit/commit/ba3f1861a9cb53b4c0e7c6d1b92791d8983e001b) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `SuccessfulTransactionPlanResult` type with `isSuccessfulTransactionPlanResult` and `assertIsSuccessfulTransactionPlanResult` type guards

- [#1236](https://github.com/anza-xyz/kit/pull/1236) [`1cc0a31`](https://github.com/anza-xyz/kit/commit/1cc0a3163cf884a715aef5ba336adfd980dabfa6) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add `getFirstFailedSingleTransactionPlanResult`, which you can use to get the first failed transaction plan result from a transaction plan result, or throw if none failed

- [#1232](https://github.com/anza-xyz/kit/pull/1232) [`589d761`](https://github.com/anza-xyz/kit/commit/589d761483a8feaf46b4cda7a97ec7abd5e7ab90) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add `findInstructionPlan`, `findTransactionPlan` and `findTransactionPlanResult` functions that can be used to find the plan matching a given predicate

### Patch Changes

- [#1256](https://github.com/anza-xyz/kit/pull/1256) [`cccea6f`](https://github.com/anza-xyz/kit/commit/cccea6fc266e71bb2f1b4b843c3a815e3032f208) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Fix a bug where a message packer that requires multiple iterations is not correctly added when forced to fit in a single transaction, even if it can fit

- Updated dependencies [[`b4f5897`](https://github.com/anza-xyz/kit/commit/b4f5897cab50a92f50b6b390ae76d743173c26dd), [`08c9062`](https://github.com/anza-xyz/kit/commit/08c906299409e82a5941e1044fc6d47d633df784), [`ba3f186`](https://github.com/anza-xyz/kit/commit/ba3f1861a9cb53b4c0e7c6d1b92791d8983e001b), [`1cc0a31`](https://github.com/anza-xyz/kit/commit/1cc0a3163cf884a715aef5ba336adfd980dabfa6), [`6af7c15`](https://github.com/anza-xyz/kit/commit/6af7c156a9cd196d0d5ecb374fe696ec659756bf)]:
    - @solana/errors@5.5.0
    - @solana/instructions@5.5.0
    - @solana/keys@5.5.0
    - @solana/transaction-messages@5.5.0
    - @solana/transactions@5.5.0
    - @solana/promises@5.5.0

## 5.4.0

### Patch Changes

- [#1187](https://github.com/anza-xyz/kit/pull/1187) [`f5f89eb`](https://github.com/anza-xyz/kit/commit/f5f89eb8e769d5b6056b2f686d51a7ef4a0d1d09) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Make Typescript peer dependency optional + reduce required version to ^5

- Updated dependencies [[`f5f89eb`](https://github.com/anza-xyz/kit/commit/f5f89eb8e769d5b6056b2f686d51a7ef4a0d1d09), [`189de37`](https://github.com/anza-xyz/kit/commit/189de37f76bcb273986d750fd6ed6541f711103b)]:
    - @solana/transaction-messages@5.4.0
    - @solana/instructions@5.4.0
    - @solana/transactions@5.4.0
    - @solana/promises@5.4.0
    - @solana/errors@5.4.0
    - @solana/keys@5.4.0

## 5.3.0

### Patch Changes

- Updated dependencies []:
    - @solana/errors@5.3.0
    - @solana/instructions@5.3.0
    - @solana/keys@5.3.0
    - @solana/promises@5.3.0
    - @solana/transaction-messages@5.3.0
    - @solana/transactions@5.3.0

## 5.2.0

### Minor Changes

- [#1139](https://github.com/anza-xyz/kit/pull/1139) [`6dbaf66`](https://github.com/anza-xyz/kit/commit/6dbaf66015198bd912ec0800c1db1fd63b68e7a2) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Return more precise types from transaction message functions

    Deprecate `BaseTransactionMessage` in favour of `TransactionMessage`

### Patch Changes

- [#1155](https://github.com/anza-xyz/kit/pull/1155) [`b80b092`](https://github.com/anza-xyz/kit/commit/b80b09239762262116cb70b43271ad98a2f716b5) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Throw early when the default transaction plan executor encounters a non-divisible transaction plan.

- Updated dependencies [[`b80b092`](https://github.com/anza-xyz/kit/commit/b80b09239762262116cb70b43271ad98a2f716b5), [`109c78e`](https://github.com/anza-xyz/kit/commit/109c78e8972857323558ca913706a95cdb70c549), [`6dbaf66`](https://github.com/anza-xyz/kit/commit/6dbaf66015198bd912ec0800c1db1fd63b68e7a2)]:
    - @solana/errors@5.2.0
    - @solana/keys@5.2.0
    - @solana/transaction-messages@5.2.0
    - @solana/transactions@5.2.0
    - @solana/instructions@5.2.0
    - @solana/promises@5.2.0

## 5.1.0

### Minor Changes

- [#1044](https://github.com/anza-xyz/kit/pull/1044) [`e64a9b2`](https://github.com/anza-xyz/kit/commit/e64a9b263f7752bd470144d19562eff8819bd799) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add a function to summarize a `TransactionPlanResult`

- [#1035](https://github.com/anza-xyz/kit/pull/1035) [`2bd0bc2`](https://github.com/anza-xyz/kit/commit/2bd0bc2b8d45eedca661ddf056341deba159a6b1) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Add a function to flatten a transaction plan result

- [#1056](https://github.com/anza-xyz/kit/pull/1056) [`a0c394b`](https://github.com/anza-xyz/kit/commit/a0c394b2f5fcaf543382ca30f052830ca91759e3) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Accept any `Error` object in failed `SingleTransactionPlanResult`

- [#1043](https://github.com/anza-xyz/kit/pull/1043) [`5c1f9e5`](https://github.com/anza-xyz/kit/commit/5c1f9e5d61ae55851aaa44e7a5ab83ff09ffee28) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Make Transaction optional in successful transaction plan result + add signature

### Patch Changes

- Updated dependencies [[`becf5f6`](https://github.com/anza-xyz/kit/commit/becf5f63f1b97d43109b2488c7cd0806ce6329f4), [`32214f5`](https://github.com/anza-xyz/kit/commit/32214f57cfb79fb2566e773acec71635bac641df), [`32b13a8`](https://github.com/anza-xyz/kit/commit/32b13a8973fe0645af1f87f0068c289730b4062c), [`2f7bda8`](https://github.com/anza-xyz/kit/commit/2f7bda81ca8248797957bdf693e812abc90b1951), [`81a0eec`](https://github.com/anza-xyz/kit/commit/81a0eec57d196d4ce6b86897640dcab85c5deafd)]:
    - @solana/errors@5.1.0
    - @solana/transactions@5.1.0
    - @solana/transaction-messages@5.1.0
    - @solana/instructions@5.1.0
    - @solana/keys@5.1.0
    - @solana/promises@5.1.0

## 5.0.0

### Patch Changes

- Updated dependencies [[`0fed638`](https://github.com/anza-xyz/kit/commit/0fed6389886639a48b44a09e129ac1b264c44389)]:
    - @solana/errors@5.0.0
    - @solana/transaction-messages@5.0.0
    - @solana/transactions@5.0.0
    - @solana/instructions@5.0.0
    - @solana/promises@5.0.0

## 4.0.0

### Patch Changes

- Updated dependencies [[`5408f52`](https://github.com/anza-xyz/kit/commit/5408f524ae22293cb7b497310440019be5a98c55), [`cb11699`](https://github.com/anza-xyz/kit/commit/cb11699d77536e5901c62d32e43c671b044e4aa1), [`9fa8465`](https://github.com/anza-xyz/kit/commit/9fa8465bf0f264f5a9181c805a0d85cb1ecc2768), [`af01f27`](https://github.com/anza-xyz/kit/commit/af01f2770e4b3a94f3ef3360677b27aa08175c1b), [`22f18d0`](https://github.com/anza-xyz/kit/commit/22f18d0ce8950b26eaa897b146bfe8c1a025b3bb), [`c87cada`](https://github.com/anza-xyz/kit/commit/c87cada3ddf0a8c5fa27ed7122b901b17392c2df), [`54d8445`](https://github.com/anza-xyz/kit/commit/54d8445bbef207b6d84da0ea91a1c091251ee013)]:
    - @solana/transactions@4.0.0
    - @solana/errors@4.0.0
    - @solana/transaction-messages@4.0.0
    - @solana/instructions@4.0.0
    - @solana/promises@4.0.0

## 3.0.0

### Minor Changes

- [#543](https://github.com/anza-xyz/kit/pull/543) [`358df82`](https://github.com/anza-xyz/kit/commit/358df829770c4164fde50e57be04fe0782ddd4b5) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add new `TransactionPlanResult` type with helpers. This type describes the execution results of transaction plans with the same structural hierarchy — capturing the execution status of each transaction message whether executed in parallel, sequentially, or as a single transaction.

- [#546](https://github.com/anza-xyz/kit/pull/546) [`12d06d1`](https://github.com/anza-xyz/kit/commit/12d06d11d6a5fcf6ce06e9f9698175720666de39) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add a `TransactionPlanner` function type that defines how `InstructionPlans` gets planned and turned into `TransactionPlans`.

- [#664](https://github.com/anza-xyz/kit/pull/664) [`9feba85`](https://github.com/anza-xyz/kit/commit/9feba8557b64dd3199cd88af2c17b7ccd5d18fec) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `createTransactionPlanExecutor` implementation for the `TransactionPlanExecutor` type.

- [#648](https://github.com/anza-xyz/kit/pull/648) [`01f159a`](https://github.com/anza-xyz/kit/commit/01f159a436d7a29479aa1a1877c9b4c77da1170f) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add `createTransactionPlanner` implementation for the `TransactionPlanner` type.

- [#547](https://github.com/anza-xyz/kit/pull/547) [`24967d1`](https://github.com/anza-xyz/kit/commit/24967d166e9a7035bab2cdababbaae4b46d0deaa) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add a `TransactionPlanExecutor` function type that defines how `TransactionPlans` get executed and turned into `TransactionPlanResults`.

- [#533](https://github.com/anza-xyz/kit/pull/533) [`7d48ccd`](https://github.com/anza-xyz/kit/commit/7d48ccd47f08de8d7e9105567d3766ee6ff1e64f) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add a new `@solana/instruction-plans` package offering a new `InstructionPlan` type that aims to describe a set of instructions with constraints on how they should be executed — e.g. sequentially, in parallel, divisible, etc.

- [#542](https://github.com/anza-xyz/kit/pull/542) [`f79d05a`](https://github.com/anza-xyz/kit/commit/f79d05a92387522ef05816d1d20b75e050da42f3) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add new `TransactionPlan` type with helpers. This type defines a set of transaction messages with constraints on how they should be executed — e.g. sequentially, in parallel, divisible, etc.

### Patch Changes

- [#727](https://github.com/anza-xyz/kit/pull/727) [`018479f`](https://github.com/anza-xyz/kit/commit/018479f56dc7f487b9a9ec444184cea7f13d9f3a) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Export more types and functions from the `@solana/instruction-plans` package.

- [#742](https://github.com/anza-xyz/kit/pull/742) [`c6e8568`](https://github.com/anza-xyz/kit/commit/c6e8568214c1647b42e259f464f7e5f220627525) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Fix the `onTransactionMessageUpdated` signature of the `createTransactionPlanner` helper by removing the unnecessary `TTransactionMessage` type parameter.

- [#741](https://github.com/anza-xyz/kit/pull/741) [`a4310a5`](https://github.com/anza-xyz/kit/commit/a4310a571268c03e8d31b64ab450c922079de9c3) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Fix the `executeTransactionMessage` signature of the `createTransactionPlanExecutor` helper by removing the unnecessary `TTransactionMessage` type parameter.

- Updated dependencies [[`771f8ae`](https://github.com/anza-xyz/kit/commit/771f8aef1f8c096450c6e4ac05b8611150201485), [`771f8ae`](https://github.com/anza-xyz/kit/commit/771f8aef1f8c096450c6e4ac05b8611150201485), [`6a183bf`](https://github.com/anza-xyz/kit/commit/6a183bf9e9d672e2d42f3aecc589a9e54d01cb1a), [`760fb83`](https://github.com/anza-xyz/kit/commit/760fb8319f6b53fa1baf05f9aa1246cb6c2caceb), [`23d2fa1`](https://github.com/anza-xyz/kit/commit/23d2fa14cbd5197473eca94a1ac6c5abf221b052), [`771f8ae`](https://github.com/anza-xyz/kit/commit/771f8aef1f8c096450c6e4ac05b8611150201485), [`a894d53`](https://github.com/anza-xyz/kit/commit/a894d53192d50b5d2217ada2cb715d71ef4f8f02), [`9feba85`](https://github.com/anza-xyz/kit/commit/9feba8557b64dd3199cd88af2c17b7ccd5d18fec), [`00d66fb`](https://github.com/anza-xyz/kit/commit/00d66fbec15288bb531f7459b6baa48aead1cdc6), [`733605d`](https://github.com/anza-xyz/kit/commit/733605df84ce5f5ffea1e83eea8df74e08789642), [`01f159a`](https://github.com/anza-xyz/kit/commit/01f159a436d7a29479aa1a1877c9b4c77da1170f), [`0bd053b`](https://github.com/anza-xyz/kit/commit/0bd053bfa40b095d37bea7b7cd695259ba5a9cdc), [`55d6b04`](https://github.com/anza-xyz/kit/commit/55d6b040764f5e32de9c94d1844529855233d845), [`a74ea02`](https://github.com/anza-xyz/kit/commit/a74ea0267bf589fba50bb2ebe72dc4f73da9adcf)]:
    - @solana/transaction-messages@3.0.0
    - @solana/instructions@3.0.0
    - @solana/errors@3.0.0
    - @solana/transactions@3.0.0
    - @solana/promises@3.0.0
