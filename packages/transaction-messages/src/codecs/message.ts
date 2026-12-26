import {
    combineCodec,
    createDecoder,
    createEncoder,
    VariableSizeCodec,
    VariableSizeDecoder,
    VariableSizeEncoder,
} from '@solana/codecs-core';
import { SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED, SolanaError } from '@solana/errors';

import { CompiledTransactionMessage, CompiledTransactionMessageWithLifetime } from '../compile/message';
import {
    getMessageDecoder as getLegacyMessageDecoder,
    getMessageEncoder as getLegacyMessageEncoder,
} from './legacy/message';
import { getTransactionVersionDecoder } from './transaction-version';
import { getMessageDecoder as getV0MessageDecoder, getMessageEncoder as getV0MessageEncoder } from './v0/message';
import { getMessageDecoder as getV1MessageDecoder, getMessageEncoder as getV1MessageEncoder } from './v1/message';

/**
 * Returns an encoder that you can use to encode a {@link CompiledTransactionMessage} to a byte
 * array.
 *
 * The wire format of a Solana transaction consists of signatures followed by a compiled transaction
 * message. The byte array produced by this encoder is the message part.
 */
export function getCompiledTransactionMessageEncoder(): VariableSizeEncoder<
    CompiledTransactionMessage | (CompiledTransactionMessage & CompiledTransactionMessageWithLifetime)
> {
    type Value = CompiledTransactionMessage | (CompiledTransactionMessage & CompiledTransactionMessageWithLifetime);
    // Each encoder is built on first use and reused afterwards.
    let legacyMessageEncoder: VariableSizeEncoder<Value> | undefined;
    let v0MessageEncoder: VariableSizeEncoder<Value> | undefined;
    let v1MessageEncoder: VariableSizeEncoder<Value> | undefined;
    function getMessageEncoder({ version }: Value): VariableSizeEncoder<Value> {
        switch (version) {
            case 'legacy':
                return (legacyMessageEncoder ??= getLegacyMessageEncoder() as VariableSizeEncoder<Value>);
            case 0:
                return (v0MessageEncoder ??= getV0MessageEncoder() as VariableSizeEncoder<Value>);
            case 1:
                return (v1MessageEncoder ??= getV1MessageEncoder() as VariableSizeEncoder<Value>);
            default:
                throw new SolanaError(SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED, {
                    unsupportedVersion: version satisfies never,
                });
        }
    }
    return createEncoder({
        getSizeFromValue: value => getMessageEncoder(value).getSizeFromValue(value),
        write: (value, bytes, offset) => getMessageEncoder(value).write(value, bytes, offset),
    });
}

/**
 * Returns a decoder that you can use to decode a byte array representing a
 * {@link CompiledTransactionMessage}.
 *
 * The wire format of a Solana transaction consists of signatures followed by a compiled transaction
 * message. You can use this decoder to decode the message part.
 */
export function getCompiledTransactionMessageDecoder(): VariableSizeDecoder<
    CompiledTransactionMessage & CompiledTransactionMessageWithLifetime
> {
    type ReturnType = VariableSizeDecoder<CompiledTransactionMessage & CompiledTransactionMessageWithLifetime>;
    // Each decoder is built on first use and reused afterwards.
    let legacyMessageDecoder: ReturnType | undefined;
    let v0MessageDecoder: ReturnType | undefined;
    let v1MessageDecoder: ReturnType | undefined;

    return createDecoder({
        read(bytes, offset) {
            const [version] = getTransactionVersionDecoder().read(bytes, offset);

            switch (version) {
                case 'legacy':
                    return (legacyMessageDecoder ??= getLegacyMessageDecoder() as ReturnType).read(bytes, offset);
                case 0:
                    return (v0MessageDecoder ??= getV0MessageDecoder() as ReturnType).read(bytes, offset);
                case 1:
                    return (v1MessageDecoder ??= getV1MessageDecoder() as ReturnType).read(bytes, offset);
                default:
                    throw new SolanaError(SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED, {
                        unsupportedVersion: version satisfies never,
                    });
            }
        },
    });
}

/**
 * Returns a codec that you can use to encode from or decode to {@link CompiledTransactionMessage}
 *
 * @see {@link getCompiledTransactionMessageDecoder}
 * @see {@link getCompiledTransactionMessageEncoder}
 */
export function getCompiledTransactionMessageCodec(): VariableSizeCodec<
    CompiledTransactionMessage | (CompiledTransactionMessage & CompiledTransactionMessageWithLifetime),
    CompiledTransactionMessage & CompiledTransactionMessageWithLifetime
> {
    return combineCodec(getCompiledTransactionMessageEncoder(), getCompiledTransactionMessageDecoder());
}
