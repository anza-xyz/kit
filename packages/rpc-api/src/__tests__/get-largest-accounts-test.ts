import { isAddress } from '@solana/addresses';
import type { Rpc } from '@solana/rpc-spec';
import type { Commitment } from '@solana/rpc-types';

import { GetLargestAccountsApi } from '../index';
import { createLocalhostSolanaRpc } from './__setup__';

const CONTEXT_MATCHER = expect.objectContaining({
    slot: expect.any(BigInt),
});

function expectLargestAccounts(value: readonly { address: string; lamports: bigint }[]) {
    // Any node with a genesis has accounts, so an empty list would be wrong
    expect(value.length).toBeGreaterThan(0);
    expect(value.length).toBeLessThanOrEqual(20);
    for (const account of value) {
        expect(account).toStrictEqual({ address: expect.any(String), lamports: expect.any(BigInt) });
        expect(isAddress(account.address)).toBe(true);
    }
    // Results are sorted in descending lamport order by default
    for (let i = 1; i < value.length; i++) {
        expect(value[i - 1].lamports).toBeGreaterThanOrEqual(value[i].lamports);
    }
}

describe('getLargestAccounts', () => {
    let rpc: Rpc<GetLargestAccountsApi>;
    beforeEach(() => {
        rpc = createLocalhostSolanaRpc();
    });

    (['confirmed', 'finalized', 'processed'] as Commitment[]).forEach(commitment => {
        describe(`when called with \`${commitment}\` commitment`, () => {
            describe('when called without filter', () => {
                it('returns a list of the largest accounts', async () => {
                    expect.hasAssertions();
                    const result = await rpc.getLargestAccounts({ commitment }).send();
                    expect(result).toStrictEqual({ context: CONTEXT_MATCHER, value: expect.any(Array) });
                    expectLargestAccounts(result.value);
                });
            });

            describe('when called with the `circulating` filter', () => {
                it('returns a list of the largest circulating accounts', async () => {
                    expect.hasAssertions();
                    const result = await rpc.getLargestAccounts({ commitment, filter: 'circulating' }).send();
                    expect(result).toStrictEqual({ context: CONTEXT_MATCHER, value: expect.any(Array) });
                    expectLargestAccounts(result.value);
                });
            });

            describe('when called with the `nonCirculating` filter', () => {
                // TODO: This will always be an empty array until we can mock
                // non-circulating accounts on the test node.
                it.todo('returns a list of the largest non-circulating accounts');
            });
        });
    });

    describe('when called with `sortResults: false`', () => {
        it('returns a list of the largest accounts', async () => {
            expect.assertions(1);
            const result = await rpc.getLargestAccounts({ sortResults: false }).send();
            // Unsorted results have no guaranteed order, so only check the result is non-empty
            expect(result.value.length).toBeGreaterThan(0);
        });
    });
});
