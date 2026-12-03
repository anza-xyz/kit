import type { Address } from '@solana/addresses';
import { getBase58Decoder } from '@solana/codecs-strings';
import { SOLANA_ERROR__JSON_RPC__INVALID_PARAMS } from '@solana/errors';
import type { Rpc } from '@solana/rpc-spec';
import type { Blockhash, Commitment, Lamports } from '@solana/rpc-types';

import { GetLatestBlockhashApi, RequestAirdropApi } from '../index';
import { createLocalhostSolanaRpc } from './__setup__';

describe('requestAirdrop', () => {
    let rpc: Rpc<GetLatestBlockhashApi & RequestAirdropApi>;
    beforeEach(() => {
        rpc = createLocalhostSolanaRpc();
    });
    (['confirmed', 'finalized', 'processed'] as Commitment[]).forEach(commitment => {
        describe(`when called with \`${commitment}\` commitment`, () => {
            it('returns the signature of the airdrop', async () => {
                expect.assertions(1);
                const randomBytes = new Uint8Array(32);
                crypto.getRandomValues(randomBytes);
                const publicKeyAddress = getBase58Decoder().decode(randomBytes);
                const resultPromise = rpc
                    .requestAirdrop(publicKeyAddress as Address, 5000000n as Lamports, {
                        commitment,
                    })
                    .send();
                await expect(resultPromise).resolves.toEqual(expect.any(String));
            });
        });
    });

    describe('when called with a `recentBlockhash`', () => {
        it('returns the signature of the airdrop', async () => {
            expect.assertions(1);
            const {
                value: { blockhash },
            } = await rpc.getLatestBlockhash().send();
            const randomBytes = new Uint8Array(32);
            crypto.getRandomValues(randomBytes);
            const publicKeyAddress = getBase58Decoder().decode(randomBytes);
            const resultPromise = rpc
                .requestAirdrop(publicKeyAddress as Address, 5000000n as Lamports, { recentBlockhash: blockhash })
                .send();
            await expect(resultPromise).resolves.toEqual(expect.any(String));
        });

        it('rejects a malformed blockhash', async () => {
            expect.assertions(1);
            const randomBytes = new Uint8Array(32);
            crypto.getRandomValues(randomBytes);
            const publicKeyAddress = getBase58Decoder().decode(randomBytes);
            const resultPromise = rpc
                .requestAirdrop(publicKeyAddress as Address, 5000000n as Lamports, {
                    recentBlockhash: 'not a blockhash' as Blockhash,
                })
                .send();
            await expect(resultPromise).rejects.toHaveProperty(
                'context.__code',
                SOLANA_ERROR__JSON_RPC__INVALID_PARAMS,
            );
        });
    });
});
