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

    it('preserves bare strings for outer and inner instructions when explicitly requesting base58', async () => {
        expect.assertions(6);
        const config = { instructionDataEncoding: 'base58' } as const;
        const record = {
            meta: { innerInstructions: [{ index: 0, instructions: [{ data: '' }] }] },
            transaction: { message: { instructions: [{ data: '5T' }] } },
        };
        const transport = jest
            .fn()
            .mockResolvedValueOnce({ result: { transactions: [record] } })
            .mockResolvedValueOnce({ result: record });
        const rpc = createRpc({ api: createSolanaRpcApi(), transport });

        const block = await rpc.getBlock(1n, config).send();
        const tx = await rpc.getTransaction(SIGNATURE, config).send();

        expect(transport.mock.calls[0][0].payload.params[1]).toHaveProperty('instructionDataEncoding', 'base58');
        expect(transport.mock.calls[1][0].payload.params[1]).toHaveProperty('instructionDataEncoding', 'base58');
        expect(block?.transactions[0].transaction.message.instructions[0].data).toBe('5T');
        expect(block?.transactions[0].meta?.innerInstructions?.[0].instructions[0].data).toBe('');
        expect(tx?.transaction.message.instructions[0].data).toBe('5T');
        expect(tx?.meta?.innerInstructions?.[0].instructions[0].data).toBe('');
    });

    it.each([
        { inner: { data: ['', 'base64'] }, outer: { data: ['1111', 'base64'] }, response: 'tagged base64 tuples' },
        // Characterize current pass-through when older nodes ignore the option, despite the inferred tuple type (#2285).
        { inner: { data: '3D' }, outer: { data: '5T' }, response: 'base58 strings from older nodes' },
    ])('requests base64 and preserves $response', async ({ inner, outer }) => {
        expect.assertions(6);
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
