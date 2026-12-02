import type { Rpc } from '@solana/rpc-spec';
import type { Commitment } from '@solana/rpc-types';

import { GetMinimumBalanceForRentExemptionApi } from '../index';
import { createLocalhostSolanaRpc } from './__setup__';

describe('getMinimumBalanceForRentExemption', () => {
    let rpc: Rpc<GetMinimumBalanceForRentExemptionApi>;
    beforeEach(() => {
        rpc = createLocalhostSolanaRpc();
    });

    (['confirmed', 'finalized', 'processed'] as Commitment[]).forEach(commitment => {
        describe(`when called with \`${commitment}\` commitment`, () => {
            // The exact amount depends on the node's rent configuration
            it('returns a positive rent amount', async () => {
                expect.assertions(1);
                const result = await rpc.getMinimumBalanceForRentExemption(0n, { commitment }).send();
                expect(result).toBeGreaterThan(0n);
            });

            it('returns a larger rent amount for a larger account', async () => {
                expect.assertions(1);
                const [smaller, larger] = await Promise.all([
                    rpc.getMinimumBalanceForRentExemption(0n, { commitment }).send(),
                    rpc.getMinimumBalanceForRentExemption(100n, { commitment }).send(),
                ]);
                expect(larger).toBeGreaterThan(smaller);
            });
        });
    });
});
