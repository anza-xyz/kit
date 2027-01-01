import { getBase58Encoder, getBase64Encoder } from '@solana/codecs-strings';
import type { EncodedInstructionData, InstructionDataEncoding } from '@solana/rpc-types';

/**
 * Decodes the raw instruction data in a JSON RPC response to bytes.
 *
 * The RPC returns a base58 string by default, or a `[data, 'base64']` tuple when
 * the request set `instructionDataEncoding: 'base64'`.
 */
export function decodeInstructionData(data: EncodedInstructionData<InstructionDataEncoding>) {
    return typeof data === 'string' ? getBase58Encoder().encode(data) : getBase64Encoder().encode(data[0]);
}
