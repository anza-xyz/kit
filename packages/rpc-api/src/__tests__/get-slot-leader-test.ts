import { SOLANA_ERROR__JSON_RPC__SERVER_ERROR_MIN_CONTEXT_SLOT_NOT_REACHED, SolanaError } from '@solana/errors';
import type { Rpc } from '@solana/rpc-spec';
import type { Commitment } from '@solana/rpc-types';

import { GetIdentityApi, GetSlotLeaderApi } from '../index';
import { createLocalhostSolanaRpc } from './__setup__';

describe('getSlotLeader', () => {
    let rpc: Rpc<GetIdentityApi & GetSlotLeaderApi>;
    beforeEach(() => {
        rpc = createLocalhostSolanaRpc();
    });

    (['confirmed', 'finalized', 'processed'] as Commitment[]).forEach(commitment => {
        describe(`when called with \`${commitment}\` commitment`, () => {
            describe('when called with no `minContextSlot`', () => {
                // On a single-node test cluster, this will always be the node itself
                it("returns the leader's address", async () => {
                    expect.assertions(1);
                    const slotLeaderPromise = rpc.getSlotLeader({ commitment }).send();
                    await expect(slotLeaderPromise).resolves.toEqual((await rpc.getIdentity().send()).identity);
                });
            });

            describe('when called with a valid `minContextSlot`', () => {
                // On a single-node test cluster, this will always be the node itself
                it("returns the leader's address", async () => {
                    expect.assertions(1);
                    const slotLeaderPromise = rpc.getSlotLeader({ commitment, minContextSlot: 0n }).send();
                    await expect(slotLeaderPromise).resolves.toEqual((await rpc.getIdentity().send()).identity);
                });
            });
        });
    });

    describe('when called with a `minContextSlot` higher than the highest slot available', () => {
        it('throws an error', async () => {
            expect.assertions(3);
            const sendPromise = rpc
                .getSlotLeader({
                    minContextSlot: 2n ** 63n - 1n, // u64:MAX; safe bet it'll be too high.
                })
                .send();
            await Promise.all([
                expect(sendPromise).rejects.toThrow(SolanaError),
                expect(sendPromise).rejects.toHaveProperty(
                    'context.__code',
                    SOLANA_ERROR__JSON_RPC__SERVER_ERROR_MIN_CONTEXT_SLOT_NOT_REACHED,
                ),
                expect(sendPromise).rejects.toHaveProperty('context.contextSlot', expect.any(BigInt)),
            ]);
        });
    });
});
