import type { Signature } from '@solana/keys';
import type { Rpc } from '@solana/rpc-spec';
import type {
    Base58EncodedBytes,
    Base58EncodedDataResponse,
    Base64EncodedDataResponse,
    Reward,
} from '@solana/rpc-types';

import type { GetBlockApi, GetTransactionApi } from '../index';

declare const rpc: Rpc<GetBlockApi & GetTransactionApi>;
declare const signature: Signature;

void (async () => {
    // [DESCRIBE] Raw instruction data
    {
        // Omitting the option or requesting base58 keeps the existing string type.
        {
            const block = await rpc.getBlock(1n).send();
            block!.transactions[0].transaction.message.instructions[0].data satisfies Base58EncodedBytes;
            const tx = await rpc.getTransaction(signature, { instructionDataEncoding: 'base58' }).send();
            tx!.transaction.message.instructions[0].data satisfies Base58EncodedBytes;
            tx!.meta!.innerInstructions![0].instructions[0].data satisfies Base58EncodedBytes;
        }
        // Requesting base64 works with the default JSON encoding, including inner instructions.
        {
            const block = await rpc.getBlock(1n, { instructionDataEncoding: 'base64' }).send();
            block!.rewards satisfies readonly Reward[];
            const tx = block!.transactions[0];
            tx.transaction.message.instructions[0].data satisfies Base64EncodedDataResponse;
            tx.meta!.innerInstructions[0].instructions[0].data satisfies Base64EncodedDataResponse;
            tx.transaction.signatures[0] satisfies Base58EncodedBytes;
            const result = await rpc.getTransaction(signature, { instructionDataEncoding: 'base64' }).send();
            result!.transaction.message.instructions[0].data satisfies Base64EncodedDataResponse;
            result!.meta!.innerInstructions![0].instructions[0].data satisfies Base64EncodedDataResponse;
            // @ts-expect-error A tagged tuple cannot be used as a base58 string.
            result!.transaction.message.instructions[0].data satisfies Base58EncodedBytes;
        }
        // Version and reward options remain independent of instruction data encoding.
        {
            const block = await rpc
                .getBlock(1n, {
                    encoding: 'json',
                    instructionDataEncoding: 'base64',
                    maxSupportedTransactionVersion: 0,
                    rewards: false,
                })
                .send();
            // @ts-expect-error Rewards were excluded.
            block!.rewards satisfies unknown;
            block!.transactions[0].version satisfies 'legacy' | 0 | 1;
            block!.transactions[0].transaction.message.instructions[0].data satisfies Base64EncodedDataResponse;
        }
        // Only the partially decoded variant carries raw instruction bytes.
        {
            const config = {
                encoding: 'jsonParsed',
                instructionDataEncoding: 'base64',
                maxSupportedTransactionVersion: 1,
            } as const;
            const block = await rpc.getBlock(1n, config).send();
            const tx = await rpc.getTransaction(signature, config).send();
            for (const instruction of [
                block!.transactions[0].transaction.message.instructions[0],
                block!.transactions[0].meta!.innerInstructions[0].instructions[0],
                tx!.transaction.message.instructions[0],
                tx!.meta!.innerInstructions![0].instructions[0],
            ]) {
                if ('data' in instruction) {
                    instruction.data satisfies Base64EncodedDataResponse;
                } else {
                    instruction.parsed.type satisfies string;
                    // @ts-expect-error Fully parsed instructions have no raw data.
                    instruction.data satisfies unknown;
                }
            }
        }
        // Binary transaction encodings keep the current inner instruction format.
        {
            const block = await rpc.getBlock(1n, { encoding: 'base58', instructionDataEncoding: 'base64' }).send();
            block!.transactions[0].transaction satisfies Base58EncodedDataResponse;
            block!.transactions[0].meta!.innerInstructions[0].instructions[0].data satisfies Base58EncodedBytes;
            const tx = await rpc
                .getTransaction(signature, { encoding: 'base64', instructionDataEncoding: 'base64' })
                .send();
            tx!.transaction satisfies Base64EncodedDataResponse;
            tx!.meta!.innerInstructions![0].instructions[0].data satisfies Base58EncodedBytes;
        }
        // The first getBlock overload must survive the RPC wrapper along with all the JSON variants.
        {
            const block = await rpc
                .getBlock(1n, { instructionDataEncoding: 'base64', rewards: false, transactionDetails: 'none' })
                .send();
            block!.parentSlot satisfies bigint;
            // @ts-expect-error No transaction details were requested.
            block!.transactions satisfies unknown;
        }
        // Instruction data only supports base58 and base64.
        {
            // @ts-expect-error Transaction encodings are not valid instruction encodings.
            rpc.getTransaction(signature, { instructionDataEncoding: 'json' });
            // @ts-expect-error Unknown encodings are invalid even when no data is returned.
            rpc.getBlock(1n, { instructionDataEncoding: 'hex', transactionDetails: 'signatures' });
        }
    }
})();
