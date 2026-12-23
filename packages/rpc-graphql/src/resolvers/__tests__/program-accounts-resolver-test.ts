import type {
    GetAccountInfoApi,
    GetBlockApi,
    GetMultipleAccountsApi,
    GetProgramAccountsApi,
    GetTransactionApi,
    Rpc,
} from '@solana/rpc';

import { createSolanaRpcGraphQL, RpcGraphQL } from '../../index';

const FOREVER_PROMISE = new Promise(() => {
    /* never resolve */
});

describe('program accounts resolver', () => {
    let rpc: Rpc<GetAccountInfoApi & GetBlockApi & GetMultipleAccountsApi & GetProgramAccountsApi & GetTransactionApi>;
    let rpcGraphQL: RpcGraphQL;
    beforeEach(() => {
        jest.useFakeTimers();
        rpc = {
            getAccountInfo: jest.fn().mockReturnValue({ send: jest.fn().mockReturnValue(FOREVER_PROMISE) }),
            getBlock: jest.fn().mockReturnValue({ send: jest.fn().mockReturnValue(FOREVER_PROMISE) }),
            getMultipleAccounts: jest.fn().mockReturnValue({ send: jest.fn().mockReturnValue(FOREVER_PROMISE) }),
            getProgramAccounts: jest.fn().mockReturnValue({ send: jest.fn().mockReturnValue(FOREVER_PROMISE) }),
            getTransaction: jest.fn().mockReturnValue({ send: jest.fn().mockReturnValue(FOREVER_PROMISE) }),
        };
        rpcGraphQL = createSolanaRpcGraphQL(rpc);
    });
    const memcmpFilter = { memcmp: { bytes: 'dGVzdA==', encoding: 'base64', offset: 0n } };
    it.each([
        { filters: [memcmpFilter], name: 'alone', variables: {} },
        {
            filters: [memcmpFilter, { dataSize: 9n }],
            name: 'with a size filter',
            variables: { dataSizeFilters: [{ dataSize: 9n }] },
        },
    ])('forwards a memcmp filter $name to getProgramAccounts', async ({ filters, variables }) => {
        expect.assertions(1);
        const source = /* GraphQL */ `
            query testQuery($dataSizeFilters: [ProgramAccountsDataSizeFilter]) {
                programAccounts(
                    programAddress: "AmtpVzo6H6qQCP9dH9wfu5hfa8kKaAFpTJ4aamPYR6V6"
                    memcmpFilters: [{ bytes: "dGVzdA==", encoding: BASE_64, offset: 0 }]
                    dataSizeFilters: $dataSizeFilters
                ) {
                    address
                }
            }
        `;
        rpcGraphQL.query(source, variables).catch(() => {});
        await jest.runAllTimersAsync();
        expect(rpc.getProgramAccounts).toHaveBeenCalledWith('AmtpVzo6H6qQCP9dH9wfu5hfa8kKaAFpTJ4aamPYR6V6', {
            commitment: 'confirmed',
            encoding: 'base64',
            filters,
        });
    });
    describe('inline fragments', () => {
        it('will resolve inline fragments with `jsonParsed` when `jsonParsed` fields are requested', async () => {
            expect.assertions(2);
            const source = /* GraphQL */ `
                query testQuery {
                    programAccounts(programAddress: "AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca") {
                        ... on MintAccount {
                            supply
                        }
                    }
                }
            `;
            rpcGraphQL.query(source).catch(() => {});
            await jest.runAllTimersAsync();
            expect(rpc.getProgramAccounts).toHaveBeenCalledTimes(1);
            expect(rpc.getProgramAccounts).toHaveBeenLastCalledWith('AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca', {
                commitment: 'confirmed',
                encoding: 'jsonParsed',
            });
        });
        it('will resolve inline fragments with `jsonParsed` and the proper encoding when data and `jsonParsed` fields are requested', async () => {
            expect.assertions(3);
            const source = /* GraphQL */ `
                query testQuery {
                    programAccounts(programAddress: "AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca") {
                        ... on MintAccount {
                            data(encoding: BASE_58)
                            supply
                        }
                    }
                }
            `;
            rpcGraphQL.query(source).catch(() => {});
            await jest.runAllTimersAsync();
            expect(rpc.getProgramAccounts).toHaveBeenCalledTimes(2);
            expect(rpc.getProgramAccounts).toHaveBeenCalledWith('AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca', {
                commitment: 'confirmed',
                encoding: 'jsonParsed',
            });
            expect(rpc.getProgramAccounts).toHaveBeenCalledWith('AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca', {
                commitment: 'confirmed',
                encoding: 'base58',
            });
        });
        it('will resolve inline fragments with only the proper encoding not `jsonParsed` when no `jsonParsed` fields are requested', async () => {
            expect.assertions(3);
            const source = /* GraphQL */ `
                query testQuery {
                    programAccounts(programAddress: "AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca") {
                        ... on MintAccount {
                            data(encoding: BASE_58)
                            lamports
                            space
                        }
                    }
                }
            `;
            rpcGraphQL.query(source).catch(() => {});
            await jest.runAllTimersAsync();
            expect(rpc.getProgramAccounts).toHaveBeenCalledTimes(1);
            expect(rpc.getProgramAccounts).toHaveBeenCalledWith('AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca', {
                commitment: 'confirmed',
                encoding: 'base58',
            });
            expect(rpc.getProgramAccounts).not.toHaveBeenCalledWith('AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca', {
                commitment: 'confirmed',
                encoding: 'jsonParsed',
            });
        });
    });
    describe('fragment spreads', () => {
        it('will resolve fields from fragment spreads', async () => {
            expect.assertions(2);
            const source = /* GraphQL */ `
                query testQuery {
                    programAccounts(programAddress: "AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca") {
                        ...GetLamports
                    }
                }
                fragment GetLamports on Account {
                    lamports
                }
            `;
            rpcGraphQL.query(source).catch(() => {});
            await jest.runAllTimersAsync();
            expect(rpc.getProgramAccounts).toHaveBeenCalledTimes(1);
            expect(rpc.getProgramAccounts).toHaveBeenLastCalledWith('AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca', {
                commitment: 'confirmed',
                encoding: 'base64',
            });
        });
        it('will resolve fields from multiple fragment spreads', async () => {
            expect.assertions(2);
            const source = /* GraphQL */ `
                query testQuery {
                    programAccounts(programAddress: "AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca") {
                        ...GetLamports
                        ...GetDataBase64
                    }
                }
                fragment GetLamports on Account {
                    lamports
                }
                fragment GetDataBase64 on Account {
                    data(encoding: BASE_64_ZSTD)
                }
            `;
            rpcGraphQL.query(source).catch(() => {});
            await jest.runAllTimersAsync();
            expect(rpc.getProgramAccounts).toHaveBeenCalledTimes(1);
            expect(rpc.getProgramAccounts).toHaveBeenLastCalledWith('AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca', {
                commitment: 'confirmed',
                encoding: 'base64+zstd',
            });
        });
        it('will resolve fragment spreads with `jsonParsed` when `jsonParsed` fields are requested', async () => {
            expect.assertions(2);
            const source = /* GraphQL */ `
                query testQuery {
                    programAccounts(programAddress: "AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca") {
                        ...GetLamportsAndSupplyFromMintAccount
                    }
                }
                fragment GetLamportsAndSupplyFromMintAccount on Account {
                    ... on MintAccount {
                        lamports
                        supply
                    }
                }
            `;
            rpcGraphQL.query(source).catch(() => {});
            await jest.runAllTimersAsync();
            expect(rpc.getProgramAccounts).toHaveBeenCalledTimes(1);
            expect(rpc.getProgramAccounts).toHaveBeenLastCalledWith('AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca', {
                commitment: 'confirmed',
                encoding: 'jsonParsed',
            });
        });
        it('will resolve fragment spreads with `jsonParsed` and the proper encoding when data and `jsonParsed` fields are requested', async () => {
            expect.assertions(3);
            const source = /* GraphQL */ `
                query testQuery {
                    programAccounts(programAddress: "AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca") {
                        ...GetDataAndSupplyFromMintAccount
                    }
                }
                fragment GetDataAndSupplyFromMintAccount on Account {
                    ... on MintAccount {
                        data(encoding: BASE_58)
                        supply
                    }
                }
            `;
            rpcGraphQL.query(source).catch(() => {});
            await jest.runAllTimersAsync();
            expect(rpc.getProgramAccounts).toHaveBeenCalledTimes(2);
            expect(rpc.getProgramAccounts).toHaveBeenCalledWith('AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca', {
                commitment: 'confirmed',
                encoding: 'jsonParsed',
            });
            expect(rpc.getProgramAccounts).toHaveBeenCalledWith('AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca', {
                commitment: 'confirmed',
                encoding: 'base58',
            });
        });
        it('will resolve fragment spreads with only the proper encoding not `jsonParsed` when no `jsonParsed` fields are requested', async () => {
            expect.assertions(3);
            const source = /* GraphQL */ `
                query testQuery {
                    programAccounts(programAddress: "AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca") {
                        ...GetLamportsAndDataFromMintAccount
                    }
                }
                fragment GetLamportsAndDataFromMintAccount on Account {
                    ... on MintAccount {
                        lamports
                        data(encoding: BASE_64_ZSTD)
                    }
                }
            `;
            rpcGraphQL.query(source).catch(() => {});
            await jest.runAllTimersAsync();
            expect(rpc.getProgramAccounts).toHaveBeenCalledTimes(1);
            expect(rpc.getProgramAccounts).toHaveBeenLastCalledWith('AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca', {
                commitment: 'confirmed',
                encoding: 'base64+zstd',
            });
            expect(rpc.getProgramAccounts).not.toHaveBeenCalledWith('AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca', {
                commitment: 'confirmed',
                encoding: 'jsonParsed',
            });
        });
    });
    describe('given `jsonParsed` account data with an own `__proto__` key', () => {
        it('does not expose the `__proto__` value as inherited fields of the account', async () => {
            expect.assertions(1);
            const info = JSON.parse('{"__proto__":{"isInitialized":true},"decimals":6}') as unknown;
            jest.mocked(rpc.getProgramAccounts).mockReturnValue({
                send: jest.fn().mockResolvedValue([
                    {
                        account: {
                            data: { parsed: { info, type: 'mint' }, program: 'spl-token', space: 82n },
                            executable: false,
                            lamports: 1n,
                            owner: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
                            space: 82n,
                        },
                        pubkey: 'AyGCwnwxQMCqaU4ixReHt8h5W4dwmxU7eM3BEQBdWVca',
                    },
                ]),
            } as unknown as ReturnType<typeof rpc.getProgramAccounts>);
            const source = /* GraphQL */ `
                query testQuery {
                    programAccounts(programAddress: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA") {
                        ... on MintAccount {
                            decimals
                            isInitialized
                        }
                    }
                }
            `;
            const resultPromise = rpcGraphQL.query(source);
            await jest.runAllTimersAsync();
            await expect(resultPromise).resolves.toEqual({
                data: { programAccounts: [{ decimals: 6, isInitialized: null }] },
            });
        });
    });
});
