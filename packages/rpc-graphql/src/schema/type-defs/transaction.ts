export const transactionTypeDefs = /* GraphQL */ `
    type TransactionStatusOk {
        Ok: String
    }
    type TransactionStatusErr {
        Err: String
    }
    union TransactionStatus = TransactionStatusOk | TransactionStatusErr

    type TransactionLoadedAddresses {
        readonly: [Address]
        writable: [Address]
    }

    type TransactionInnerInstruction {
        index: Int
        instructions: [TransactionInstruction]
    }

    type TransactionMeta {
        computeUnitsConsumed: BigInt
        costUnits: BigInt
        err: String
        fee: Lamports
        innerInstructions: [TransactionInnerInstruction]
        loadedAccountsDataSize: Int
        loadedAddresses: TransactionLoadedAddresses
        logMessages: [String]
        postBalances: [Lamports]
        postTokenBalances: [TokenBalance]
        preBalances: [Lamports]
        preTokenBalances: [TokenBalance]
        returnData: ReturnData
        rewards: [Reward]
        status: TransactionStatus
    }

    type TransactionMessageAccountKey {
        pubkey: Address
        signer: Boolean
        source: String
        writable: Boolean
    }

    type TransactionMessageAddressTableLookup {
        accountKey: Address
        readonlyIndexes: [Int]
        writableIndexes: [Int]
    }

    type TransactionMessageConfig {
        computeUnitLimit: Int
        heapSize: Int
        loadedAccountsDataSizeLimit: Int
        priorityFee: Lamports
    }

    type TransactionMessageHeader {
        numReadonlySignedAccounts: Int
        numReadonlyUnsignedAccounts: Int
        numRequiredSignatures: Int
    }

    type TransactionMessage {
        accountKeys: [TransactionMessageAccountKey]
        addressTableLookups: [TransactionMessageAddressTableLookup]
        header: TransactionMessageHeader
        instructions: [TransactionInstruction]
        recentBlockhash: Hash
        transactionConfig: TransactionMessageConfig
    }

    """
    A Solana transaction
    """
    type Transaction {
        blockTime: BigInt
        data(encoding: TransactionEncoding!): String
        message: TransactionMessage
        meta: TransactionMeta
        signatures: [Signature]
        slot: Slot
        transactionIndex: Int
        version: String
    }
`;
