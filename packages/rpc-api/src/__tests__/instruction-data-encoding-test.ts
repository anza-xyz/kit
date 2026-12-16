import type { Signature } from '@solana/keys';
import { createRpc } from '@solana/rpc-spec';

import { createSolanaRpcApi } from '../index';

const SIGNATURE =
    '4nHvMbxHURt2AXd7yQpKSKM5XCVKQiNbfsFmvPtHNJnJPSJHFT6cGUUNQGYK3wcxDCTvBMTLpQFf6HGqhLTUsxwj' as Signature;

describe('instructionDataEncoding', () => {
    it('leaves existing requests and base58 strings unchanged', async () => {
        expect.assertions(4);
        const record = { transaction: { message: { instructions: [{ data: '1111' }] } } };
        const transport = jest
            .fn()
            .mockResolvedValueOnce({ result: { transactions: [record] } })
            .mockResolvedValueOnce({ result: record });
        const rpc = createRpc({ api: createSolanaRpcApi(), transport });

        const block = await rpc.getBlock(1n).send();
        const tx = await rpc.getTransaction(SIGNATURE).send();

        expect(transport.mock.calls[0][0].payload.params[1]).not.toHaveProperty('instructionDataEncoding');
        expect(transport.mock.calls[1][0].payload.params[1]).not.toHaveProperty('instructionDataEncoding');
        expect(block?.transactions[0].transaction.message.instructions[0].data).toBe('1111');
        expect(tx?.transaction.message.instructions[0].data).toBe('1111');
    });

    it('forwards the option independently of transaction encoding and preserves the base64 tag', async () => {
        expect.assertions(6);
        const outer = { data: ['1111', 'base64'] };
        const inner = { data: ['', 'base64'] };
        const parsed = { parsed: { type: 'transfer' }, program: 'system' };
        const record = {
            meta: { innerInstructions: [{ index: 0, instructions: [inner] }] },
            transaction: { message: { instructions: [outer] } },
        };
        const parsedRecord = { ...record, transaction: { message: { instructions: [parsed, outer] } } };
        const transport = jest
            .fn()
            .mockResolvedValueOnce({ result: { transactions: [record] } })
            .mockResolvedValueOnce({ result: parsedRecord });
        const rpc = createRpc({ api: createSolanaRpcApi(), transport });

        const block = await rpc.getBlock(1n, { instructionDataEncoding: 'base64' }).send();
        const tx = await rpc
            .getTransaction(SIGNATURE, { encoding: 'jsonParsed', instructionDataEncoding: 'base64' })
            .send();

        expect(transport.mock.calls[0][0].payload.params[1]).toMatchObject({ instructionDataEncoding: 'base64' });
        expect(transport.mock.calls[1][0].payload.params[1]).toMatchObject({
            encoding: 'jsonParsed',
            instructionDataEncoding: 'base64',
        });
        expect(block?.transactions[0].transaction.message.instructions).toStrictEqual([outer]);
        expect(block?.transactions[0].meta?.innerInstructions[0].instructions).toStrictEqual([inner]);
        expect(tx?.transaction.message.instructions).toStrictEqual([parsed, outer]);
        expect(tx?.meta?.innerInstructions?.[0].instructions).toStrictEqual([inner]);
    });
});
