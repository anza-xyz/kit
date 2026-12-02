import type { Rpc } from '@solana/rpc-spec';
import { isBlockhash } from '@solana/rpc-types';

import { GetGenesisHashApi } from '../index';
import { createLocalhostSolanaRpc } from './__setup__';

describe('getGenesisHash', () => {
    let rpc: Rpc<GetGenesisHashApi>;
    beforeEach(() => {
        rpc = createLocalhostSolanaRpc();
    });

    it('returns a base58-encoded hash', async () => {
        expect.assertions(1);
        const genesisHash = await rpc.getGenesisHash().send();
        expect(isBlockhash(genesisHash)).toBe(true);
    });

    it('returns the same hash on every call', async () => {
        expect.assertions(1);
        const [first, second] = await Promise.all([rpc.getGenesisHash().send(), rpc.getGenesisHash().send()]);
        expect(first).toBe(second);
    });
});
