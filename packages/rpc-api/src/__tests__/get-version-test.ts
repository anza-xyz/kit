import type { Rpc } from '@solana/rpc-spec';

import { GetVersionApi } from '../index';
import { createLocalhostSolanaRpc } from './__setup__';

function isNullableU32(value: unknown) {
    return value == null || (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 0xffffffff);
}

describe('getVersion', () => {
    let rpc: Rpc<GetVersionApi>;
    beforeEach(() => {
        rpc = createLocalhostSolanaRpc();
    });

    describe('when called on a valid node', () => {
        it('returns the version', async () => {
            expect.assertions(2);
            const version = await rpc.getVersion().send();
            // `solana-core` is implementation-provided text, not necessarily a semantic version
            expect(version['solana-core']).toEqual(expect.stringMatching(/.+/));
            // `feature-set` is optional, and may be omitted or `null` by some implementations
            expect(isNullableU32(version['feature-set'])).toBe(true);
        });
    });
});
