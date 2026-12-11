import { SOLANA_ERROR__JSON_RPC__PARSE_ERROR, SolanaError } from '@solana/errors';
import { RpcRequest } from '@solana/rpc-spec-types';

import {
    getDefaultResponseTransformerForSolanaRpc,
    getDefaultResponseTransformerForSolanaRpcSubscriptions,
} from '../response-transformer';
import { KEYPATH_WILDCARD } from '../tree-traversal';

describe('getDefaultResponseTransformerForSolanaRpc', () => {
    describe('given an array as input', () => {
        const input = [10, 10n, '10', ['10', [10n, 10], 10]] as const;
        const request = {} as RpcRequest;
        const response = { result: input };
        it('casts the numbers in the array to a `bigint`, recursively', () => {
            const transformer = getDefaultResponseTransformerForSolanaRpc();
            expect(transformer(response, request)).toStrictEqual([
                BigInt(input[0]),
                input[1],
                input[2],
                [input[3][0], [input[3][1][0], BigInt(input[3][1][0])], BigInt(input[3][2])],
            ]);
        });
    });
    describe('given an object as input', () => {
        const input = { a: 10, b: 10n, c: { c1: '10', c2: 10 } } as const;
        const request = {} as RpcRequest;
        const response = { result: input };

        it('casts the numbers in the object to `bigints`, recursively', () => {
            const transformer = getDefaultResponseTransformerForSolanaRpc();
            expect(transformer(response, request)).toStrictEqual({
                a: BigInt(input.a),
                b: input.b,
                c: { c1: input.c.c1, c2: BigInt(input.c.c2) },
            });
        });
    });
    describe('where allowlisted numeric values are concerned', () => {
        it.each`
            description                                          | allowedKeyPaths                                      | expectation                                                         | input
            ${'nested array of numeric responses'}               | ${[[0], [1, 1], [1, 2, 1]]}                          | ${[10, [10n, 10, [10n, 10]]]}                                       | ${[10, [10, 10, [10, 10]]]}
            ${'nested array of numeric responses with wildcard'} | ${[[KEYPATH_WILDCARD], [2, KEYPATH_WILDCARD]]}       | ${[1, [2n], [3, 33, 333], 4]}                                       | ${[1, [2], [3, 33, 333], 4]}
            ${'nested array of objects with numeric responses'}  | ${[['a', 'b', KEYPATH_WILDCARD, 'c']]}               | ${{ a: { b: [{ c: 5, d: 5n }, { c: 10, d: 10n }] } }}               | ${{ a: { b: [{ c: 5, d: 5 }, { c: 10, d: 10 }] } }}
            ${'nested object of numeric responses'}              | ${[['a'], ['b', 'b2', 'b2_1'], ['b', 'b2', 'b2_3']]} | ${{ a: 10, b: { b1: 10n, b2: { b2_1: 10, b2_2: 10n, b2_3: 10 } } }} | ${{ a: 10, b: { b1: 10, b2: { b2_1: 10, b2_2: 10, b2_3: 10 } } }}
            ${'numeric response'}                                | ${[[]]}                                              | ${10}                                                               | ${10}
        `(
            'performs no `bigint` upcasts on $description when the allowlist is of the form in test case $#',
            ({ allowedKeyPaths, expectation, input }) => {
                const transformer = getDefaultResponseTransformerForSolanaRpc({
                    allowedNumericKeyPaths: { getFoo: allowedKeyPaths },
                });
                const request = { methodName: 'getFoo' } as RpcRequest;
                const response = { result: input };
                expect(transformer(response, request)).toStrictEqual(expectation);
            },
        );
    });
    describe('given an object with an own `__proto__` key as input', () => {
        const request = {} as RpcRequest;
        it('preserves `__proto__` as an own property instead of replacing the prototype', () => {
            const transformer = getDefaultResponseTransformerForSolanaRpc();
            const input = JSON.parse('{"__proto__":{"injected":true,"n":1},"a":1}') as unknown;
            const output = transformer({ result: input }, request) as Record<string, unknown>;
            expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
            expect(output).not.toHaveProperty('injected');
            expect(Object.keys(output)).toStrictEqual(['__proto__', 'a']);
            expect(Object.getOwnPropertyDescriptor(output, '__proto__')).toStrictEqual({
                configurable: true,
                enumerable: true,
                value: { injected: true, n: 1n },
                writable: true,
            });
            expect(output.a).toBe(1n);
        });
        it('does not strip `Object.prototype` methods when `__proto__` is `null`', () => {
            const transformer = getDefaultResponseTransformerForSolanaRpc();
            const input = JSON.parse('{"__proto__":null,"a":1}') as unknown;
            const output = transformer({ result: input }, request) as Record<string, unknown>;
            expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
            expect(Object.getOwnPropertyDescriptor(output, '__proto__')?.value).toBeNull();
            expect(String(output)).toBe('[object Object]');
        });
    });
    describe('given a JSON RPC error as input', () => {
        const request = {} as RpcRequest;
        const response = {
            error: { code: SOLANA_ERROR__JSON_RPC__PARSE_ERROR, message: 'o no' },
        };

        it('throws it as a SolanaError', () => {
            const transformer = getDefaultResponseTransformerForSolanaRpc();
            expect(() => transformer(response, request)).toThrow(
                new SolanaError(SOLANA_ERROR__JSON_RPC__PARSE_ERROR, { __serverMessage: 'o no' }),
            );
        });
    });
});

describe('getDefaultResponseTransformerForSolanaRpcSubscriptions', () => {
    it('looks up the allow-list using the Notifications API name when given a Subscribe request', () => {
        const transformer = getDefaultResponseTransformerForSolanaRpcSubscriptions({
            allowedNumericKeyPaths: { blockNotifications: [['version']] },
        });
        const request = { methodName: 'blockSubscribe', params: [] } as RpcRequest;
        expect(transformer({ slot: 1, version: 0 }, request)).toStrictEqual({ slot: 1n, version: 0 });
    });
    it('looks up the allow-list using the Notifications API name when given a wire Notification method', () => {
        const transformer = getDefaultResponseTransformerForSolanaRpcSubscriptions({
            allowedNumericKeyPaths: { blockNotifications: [['version']] },
        });
        const request = { methodName: 'blockNotification', params: [] } as RpcRequest;
        expect(transformer({ slot: 1, version: 0 }, request)).toStrictEqual({ slot: 1n, version: 0 });
    });
    it('preserves an own `__proto__` key in a notification instead of replacing the prototype', () => {
        const transformer = getDefaultResponseTransformerForSolanaRpcSubscriptions();
        const request = { methodName: 'accountNotifications', params: [] } as RpcRequest;
        const input = JSON.parse('{"value":{"__proto__":{"injected":true}}}') as unknown;
        const output = transformer(input, request) as { value: Record<string, unknown> };
        expect(Object.getPrototypeOf(output.value)).toBe(Object.prototype);
        expect(output.value).not.toHaveProperty('injected');
        expect(Object.getOwnPropertyDescriptor(output.value, '__proto__')?.value).toStrictEqual({ injected: true });
    });
});
