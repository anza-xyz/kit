import { isAddress } from '@solana/addresses';
import type { Rpc } from '@solana/rpc-spec';

import { GetIdentityApi } from '../index';
import { createLocalhostSolanaRpc } from './__setup__';

describe('getIdentity', () => {
    let rpc: Rpc<GetIdentityApi>;
    beforeEach(() => {
        rpc = createLocalhostSolanaRpc();
    });

    it('returns the identity of the node as an address', async () => {
        expect.assertions(2);
        const result = await rpc.getIdentity().send();
        expect(result).toStrictEqual({ identity: expect.any(String) });
        expect(isAddress(result.identity)).toBe(true);
    });
});
