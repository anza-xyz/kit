import type { Base58EncodedBytes } from '../encoded-bytes';
import type { Lamports } from '../lamports';
import type {
    Ed25519TransactionSignature,
    MlDsa44TransactionSignature,
    TransactionForAccounts,
    TransactionForFullBase58,
    TransactionForFullBase64,
    TransactionForFullJson,
    TransactionForFullJsonParsed,
    TransactionId,
    TransactionSignature,
} from '../transaction';

// [DESCRIBE] TransactionForFullJson
{
    // The version 1 compute budget is reachable on the message without a cast
    {
        const transaction = null as unknown as TransactionForFullJson<0>;
        transaction.transaction.message.transactionConfig satisfies
            | Readonly<{
                  computeUnitLimit: number | null;
                  heapSize: number | null;
                  loadedAccountsDataSizeLimit: number | null;
                  priorityFee: Lamports | null;
              }>
            | undefined;
    }

    // The three `u32` fields are numbers rather than bigints
    {
        const transaction = null as unknown as TransactionForFullJson<0>;
        const config = transaction.transaction.message.transactionConfig;
        config?.computeUnitLimit satisfies number | null | undefined;
        config?.heapSize satisfies number | null | undefined;
        config?.loadedAccountsDataSizeLimit satisfies number | null | undefined;
    }

    // The `u64` priority fee is a `Lamports`, which is a branded bigint
    {
        const transaction = null as unknown as TransactionForFullJson<0>;
        transaction.transaction.message.transactionConfig?.priorityFee satisfies Lamports | null | undefined;
        // @ts-expect-error A `u32` field is not a bigint.
        transaction.transaction.message.transactionConfig?.computeUnitLimit satisfies bigint | null | undefined;
    }

    // The `u32` loaded accounts data size is an optional number rather than a bigint
    {
        const transaction = null as unknown as TransactionForFullJson<0>;
        transaction.meta?.loadedAccountsDataSize satisfies number | undefined;
        // @ts-expect-error A `u32` field is not a bigint.
        transaction.meta?.loadedAccountsDataSize satisfies bigint | undefined;
    }
}

// [DESCRIBE] TransactionForFullJsonParsed
{
    // The version 1 compute budget is reachable under `jsonParsed` encoding too
    {
        const transaction = null as unknown as TransactionForFullJsonParsed<0>;
        transaction.transaction.message.transactionConfig?.computeUnitLimit satisfies number | null | undefined;
        transaction.transaction.message.transactionConfig?.priorityFee satisfies Lamports | null | undefined;
    }
}

// [DESCRIBE] TransactionForAccounts
{
    // The loaded accounts data size is not part of the accounts-only meta
    {
        const transaction = null as unknown as TransactionForAccounts<0>;
        // @ts-expect-error `loadedAccountsDataSize` is only returned with full transaction details.
        void transaction.meta?.loadedAccountsDataSize;
    }
}

// [DESCRIBE] TransactionId and v2 structured signatures
{
    // Full responses carry optional `transactionId` across all encodings
    {
        const jsonTx = null as unknown as TransactionForFullJson<2>;
        const jsonParsedTx = null as unknown as TransactionForFullJsonParsed<2>;
        const base58Tx = null as unknown as TransactionForFullBase58<2>;
        const base64Tx = null as unknown as TransactionForFullBase64<2>;
        const legacyTx = null as unknown as TransactionForFullJson<void>;

        jsonTx.transactionId satisfies TransactionId | undefined;
        jsonParsedTx.transactionId satisfies TransactionId | undefined;
        base58Tx.transactionId satisfies TransactionId | undefined;
        base64Tx.transactionId satisfies TransactionId | undefined;
        legacyTx.transactionId satisfies TransactionId | undefined;
    }

    // Accounts-only responses omit `transactionId`
    {
        const accountsTx = null as unknown as TransactionForAccounts<2>;
        // @ts-expect-error `transactionId` is only returned with full transaction details.
        void accountsTx.transactionId;
    }

    // Pre-v2 transaction versions keep base58 string signatures
    {
        const v0Json = null as unknown as TransactionForFullJson<0>;
        const v1Json = null as unknown as TransactionForFullJson<1>;
        const v0Accounts = null as unknown as TransactionForAccounts<0>;

        v0Json.transaction.signatures satisfies readonly Base58EncodedBytes[];
        v1Json.transaction.signatures satisfies readonly Base58EncodedBytes[];
        v0Accounts.transaction.signatures satisfies readonly Base58EncodedBytes[];
    }

    // Version 2 allows structured ed25519 and mlDsa44 signature entries
    {
        const v2Json = null as unknown as TransactionForFullJson<2>;
        const v2JsonParsed = null as unknown as TransactionForFullJsonParsed<2>;
        const v2Accounts = null as unknown as TransactionForAccounts<2>;

        v2Json.transaction.signatures satisfies readonly TransactionSignature[];
        v2JsonParsed.transaction.signatures satisfies readonly TransactionSignature[];
        v2Accounts.transaction.signatures satisfies readonly TransactionSignature[];

        // @ts-expect-error v2 signatures may be structured objects rather than base58 strings.
        v2Json.transaction.signatures satisfies readonly Base58EncodedBytes[];

        const ed25519Sig: Ed25519TransactionSignature = { scheme: 'ed25519', signature: '00' };
        const mlDsaSig: MlDsa44TransactionSignature = {
            bump: 255,
            publicKey: 'aa',
            scheme: 'mlDsa44',
            signature: 'bb',
        };
        ed25519Sig satisfies TransactionSignature;
        mlDsaSig satisfies TransactionSignature;
    }
}
