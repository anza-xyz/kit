import { ReadonlyUint8Array } from '@solana/codecs-core';

import { getTypedSignatureLength, ML_DSA_44_SIGNATURE_SCHEME } from './typed-signatures';

const ML_DSA_44_SIGNATURE_PAYLOAD_OFFSET = 1 + 1 + 1312;

/**
 * Returns `true` if `bytes` is a non-Ed25519 typed signature whose signature payload is all zero
 * bytes, matching the all-zero convention used for missing Ed25519 signatures.
 */
export function isEmptyTypedSignaturePayload(bytes: ReadonlyUint8Array): boolean {
    if (
        bytes[0] === ML_DSA_44_SIGNATURE_SCHEME &&
        bytes.length === getTypedSignatureLength(ML_DSA_44_SIGNATURE_SCHEME)
    ) {
        for (let i = ML_DSA_44_SIGNATURE_PAYLOAD_OFFSET; i < bytes.length; i++) {
            if (bytes[i] !== 0) {
                return false;
            }
        }
        return true;
    }
    return false;
}
