import { Address } from '@solana/addresses';
import { AccountLookupMeta, AccountMeta, Instruction, isSignerRole } from '@solana/instructions';

import { AddressesByLookupTableAddress } from './addresses-by-lookup-table-address';
import { TransactionMessage } from './transaction-message';

type Mutable<T> = {
    -readonly [P in keyof T]: T[P];
};

type LookupTableEntry = Readonly<{
    addressIndex: number;
    lookupTableAddress: Address;
}>;

// Scan lookup tables once to match only the candidate addresses present in the transaction,
// preserving first-occurrence semantics and stopping early once every candidate is resolved.
function findCandidatesInLookupTables(
    candidateAddresses: ReadonlySet<Address>,
    addressesByLookupTableAddress: AddressesByLookupTableAddress,
): Map<Address, LookupTableEntry> {
    const found = new Map<Address, LookupTableEntry>();
    let remaining = candidateAddresses.size;
    for (const [lookupTableAddress, addresses] of Object.entries(addressesByLookupTableAddress)) {
        for (let i = 0; i < addresses.length; i++) {
            const address = addresses[i];
            if (candidateAddresses.has(address) && !found.has(address)) {
                found.set(address, {
                    addressIndex: i,
                    lookupTableAddress: lookupTableAddress as Address,
                });
                if (--remaining === 0) {
                    return found;
                }
            }
        }
    }
    return found;
}

function freezeUnchangedMessage<TTransactionMessage extends SupportedTransactionMessage>(
    transactionMessage: TTransactionMessage,
): TTransactionMessage {
    for (const instruction of transactionMessage.instructions) {
        if (instruction.accounts) {
            Object.freeze(instruction);
        }
    }
    return Object.freeze(transactionMessage);
}

type SupportedTransactionMessage = Extract<TransactionMessage, { version: 0 }>;

// Each account can be AccountLookupMeta | AccountMeta
type WidenInstructionAccounts<TInstruction extends Instruction> =
    TInstruction extends Instruction<infer TProgramAddress, infer TAccounts>
        ? Instruction<
              TProgramAddress,
              {
                  [K in keyof TAccounts]: TAccounts[K] extends AccountMeta<infer TAddress>
                      ? AccountLookupMeta<TAddress> | AccountMeta<TAddress>
                      : TAccounts[K];
              }
          >
        : TInstruction;

type WidenTransactionMessageInstructions<TTransactionMessage extends TransactionMessage> = TTransactionMessage extends {
    readonly instructions: readonly (infer TInstruction extends Instruction)[];
}
    ? Omit<TTransactionMessage, 'instructions'> & {
          readonly instructions: readonly WidenInstructionAccounts<TInstruction>[];
      }
    : TTransactionMessage;

/**
 * Given a transaction message and a mapping of lookup tables to the addresses stored in them, this
 * function will return a new transaction message with the same instructions but with all non-signer
 * accounts that are found in the given lookup tables represented by an {@link AccountLookupMeta}
 * instead of an {@link AccountMeta}.
 *
 * This means that these accounts will take up less space in the compiled transaction message. This
 * size reduction is most significant when the transaction includes many accounts from the same
 * lookup table.
 *
 * @example
 * ```ts
 * import { address } from '@solana/addresses';
 * import {
 *     AddressesByLookupTableAddress,
 *     compressTransactionMessageUsingAddressLookupTables,
 * } from '@solana/transaction-messages';
 * import { fetchAddressLookupTable } from '@solana-program/address-lookup-table';
 *
 * const lookupTableAddress = address('4QwSwNriKPrz8DLW4ju5uxC2TN5cksJx6tPUPj7DGLAW');
 * const {
 *     data: { addresses },
 * } = await fetchAddressLookupTable(rpc, lookupTableAddress);
 * const addressesByAddressLookupTable: AddressesByLookupTableAddress = {
 *     [lookupTableAddress]: addresses,
 * };
 *
 * const compressedTransactionMessage = compressTransactionMessageUsingAddressLookupTables(
 *     transactionMessage,
 *     addressesByAddressLookupTable,
 * );
 * ```
 */
export function compressTransactionMessageUsingAddressLookupTables<
    TTransactionMessage extends SupportedTransactionMessage = SupportedTransactionMessage,
>(
    transactionMessage: TTransactionMessage,
    addressesByLookupTableAddress: AddressesByLookupTableAddress,
): TTransactionMessage | WidenTransactionMessageInstructions<TTransactionMessage> {
    const programAddresses = new Set<Address>();
    for (const instruction of transactionMessage.instructions) {
        programAddresses.add(instruction.programAddress);
    }
    const candidateAddresses = new Set<Address>();
    for (const instruction of transactionMessage.instructions) {
        if (!instruction.accounts) {
            continue;
        }
        for (const account of instruction.accounts) {
            if (
                !('lookupTableAddress' in account) &&
                !isSignerRole(account.role) &&
                !programAddresses.has(account.address)
            ) {
                candidateAddresses.add(account.address);
            }
        }
    }
    if (candidateAddresses.size === 0) {
        return freezeUnchangedMessage(transactionMessage);
    }

    const lookupTableEntries = findCandidatesInLookupTables(candidateAddresses, addressesByLookupTableAddress);
    if (lookupTableEntries.size === 0) {
        return freezeUnchangedMessage(transactionMessage);
    }

    const newInstructions: Instruction[] = [];
    for (const instruction of transactionMessage.instructions) {
        if (!instruction.accounts) {
            newInstructions.push(instruction);
            continue;
        }

        const newAccounts: Mutable<NonNullable<Instruction['accounts']>> = [];
        let updatedAnyAccounts = false;
        for (const account of instruction.accounts) {
            // If the address is already a lookup or is a signer role, return as-is.
            if ('lookupTableAddress' in account || isSignerRole(account.role)) {
                newAccounts.push(account);
                continue;
            }

            const lookupEntry = lookupTableEntries.get(account.address);
            if (!lookupEntry) {
                newAccounts.push(account);
                continue;
            }

            const lookupMetaAccount: AccountLookupMeta = {
                address: account.address,
                addressIndex: lookupEntry.addressIndex,
                lookupTableAddress: lookupEntry.lookupTableAddress,
                role: account.role,
            };
            newAccounts.push(Object.freeze(lookupMetaAccount));
            updatedAnyAccounts = true;
        }

        newInstructions.push(
            Object.freeze(updatedAnyAccounts ? { ...instruction, accounts: newAccounts } : instruction),
        );
    }

    return Object.freeze({ ...transactionMessage, instructions: newInstructions });
}
