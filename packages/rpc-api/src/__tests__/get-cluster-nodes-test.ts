import { isAddress } from '@solana/addresses';
import type { Rpc } from '@solana/rpc-spec';

import { GetClusterNodesApi } from '../index';
import { createLocalhostSolanaRpc } from './__setup__';

const NULLABLE_STRING_FIELDS = [
    'clientId',
    'gossip',
    'pubsub',
    'rpc',
    'serveRepair',
    'tpu',
    'tpuForwards',
    'tpuForwardsQuic',
    'tpuQuic',
    'tpuVote',
    'tvu',
    'version',
] as const;

function isNullableString(value: unknown) {
    return value == null || typeof value === 'string';
}

function isNullableInteger(value: unknown, max: number) {
    return value == null || (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= max);
}

describe('getClusterNodes', () => {
    let rpc: Rpc<GetClusterNodesApi>;
    beforeEach(() => {
        rpc = createLocalhostSolanaRpc();
    });

    it('returns contact records with an address and nullable endpoint and version fields', async () => {
        // The spec doesn't require the list to be non-empty, but a test node always sees itself, and
        // this guards against the loop below passing vacuously
        expect.hasAssertions();
        const nodes = await rpc.getClusterNodes().send();
        for (const node of nodes) {
            expect(isAddress(node.pubkey)).toBe(true);
            for (const field of NULLABLE_STRING_FIELDS) {
                expect(isNullableString(node[field])).toBe(true);
            }
            expect(isNullableInteger(node.featureSet, 0xffffffff)).toBe(true);
            expect(isNullableInteger(node.shredVersion, 0xffff)).toBe(true);
        }
    });
});
