import { SOLANA_ERROR__JSON_RPC__INVALID_PARAMS } from '@solana/errors';
import type { Rpc } from '@solana/rpc-spec';

import { GetIdentityApi, GetSlotLeadersApi, MinimumLedgerSlotApi } from '../index';
import { createLocalhostSolanaRpc } from './__setup__';

describe('getSlotLeaders', () => {
    let rpc: Rpc<GetIdentityApi & GetSlotLeadersApi & MinimumLedgerSlotApi>;
    beforeEach(() => {
        rpc = createLocalhostSolanaRpc();
    });

    describe('when called with a valid slot', () => {
        // On a single-node test cluster, every leader will be the node itself
        it('returns the node public keys', async () => {
            expect.assertions(1);
            const minimumLedgerSlot = await rpc.minimumLedgerSlot().send();
            const { identity } = await rpc.getIdentity().send();

            const result = await rpc.getSlotLeaders(minimumLedgerSlot, 3).send();
            expect(result).toStrictEqual([identity, identity, identity]);
        });
    });

    describe('when called with a `startSlot` higher than the highest slot available', () => {
        it('throws an error', async () => {
            expect.assertions(1);
            const sendPromise = rpc
                .getSlotLeaders(
                    2n ** 63n - 1n, // u64:MAX; safe bet it'll be too high.
                    3,
                )
                .send();
            await expect(sendPromise).rejects.toHaveProperty('context.__code', SOLANA_ERROR__JSON_RPC__INVALID_PARAMS);
        });
    });

    describe('when called with a `limit` greater than 5000', () => {
        it('throws an error', async () => {
            expect.assertions(1);
            const minimumLedgerSlot = await rpc.minimumLedgerSlot().send();

            const sendPromise = rpc.getSlotLeaders(minimumLedgerSlot, 5001).send();
            await expect(sendPromise).rejects.toHaveProperty('context.__code', SOLANA_ERROR__JSON_RPC__INVALID_PARAMS);
        });
    });
});
