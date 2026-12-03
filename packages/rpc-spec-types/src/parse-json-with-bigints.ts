import { SOLANA_ERROR__MALFORMED_BIGINT_STRING, SolanaError } from '@solana/errors';

/**
 * Matches an optionally-signed integer with an optional non-negative exponent —
 * the shape of the integers that {@link wrapBigIntValueObject} wraps. Capturing
 * the sign, mantissa, and exponent separately lets us estimate how many digits
 * it would materialize into.
 */
const BIGINT_VALUE_OBJECT_PATTERN = /^(-?)(\d+)(?:[eE]\+?(\d+))?$/;

/**
 * The largest integer (by decimal digit count) we are willing to materialize
 * from a `$n` value object. This prevents an integer with an absurdly large
 * exponent (eg. `1e999999999`) from causing us to allocate overly large numbers.
 */
const MAX_BIGINT_DIGITS = 1_000;

/**
 * This function is a replacement for `JSON.parse` that can handle large
 * unsafe integers by parsing them as BigInts. It transforms every
 * numerical value into a BigInt without loss of precision.
 *
 * Integers are wrapped in `{"$n":"<integer>"}` value objects before parsing,
 * then unwrapped into BigInts. So that a value object present in the input
 * (eg. in arbitrary JSON that a third party published on chain) cannot be
 * mistaken for one of ours, every string in the input that starts with `$` is
 * escaped by prefixing it with an extra `$`, which is removed after parsing.
 */
export function parseJsonWithBigInts(json: string): unknown {
    const { hasEscapes, json: wrappedJson } = wrapIntegersInBigIntValueObject(json);
    // Only pay for unescaping when the input contained strings that start with `$`.
    return JSON.parse(wrappedJson, hasEscapes ? bigIntAndUnescapingReviver : bigIntReviver);
}

function bigIntReviver(_: string, value: unknown): unknown {
    return isBigIntValueObject(value) ? unwrapBigIntValueObject(value) : value;
}

function bigIntAndUnescapingReviver(_: string, value: unknown): unknown {
    if (typeof value === 'string') {
        return unescapeDollarSign(value);
    }
    if (isBigIntValueObject(value)) {
        return unwrapBigIntValueObject(value);
    }
    if (isPlainObject(value)) {
        return unescapeDollarSignInKeys(value);
    }
    return value;
}

function wrapIntegersInBigIntValueObject(json: string): { hasEscapes: boolean; json: string } {
    const out = [];
    let hasEscapes = false;
    let inQuote = false;
    for (let ii = 0; ii < json.length; ii++) {
        let isEscaped = false;
        if (json[ii] === '\\') {
            out.push(json[ii++]);
            isEscaped = !isEscaped;
        }
        if (json[ii] === '"') {
            out.push(json[ii]);
            if (!isEscaped) {
                inQuote = !inQuote;
                // Escape strings (keys and values alike) that start with `$`.
                if (inQuote && startsWithDollarSign(json, ii + 1)) {
                    out.push('$');
                    hasEscapes = true;
                }
            }
            continue;
        }
        if (!inQuote) {
            const consumedNumber = consumeNumber(json, ii);
            if (consumedNumber?.length) {
                ii += consumedNumber.length - 1;
                // Don't wrap numbers that contain a decimal point or a negative exponent.
                if (consumedNumber.match(/\.|[eE]-/)) {
                    out.push(consumedNumber);
                } else {
                    out.push(wrapBigIntValueObject(consumedNumber));
                }
                continue;
            }
        }
        out.push(json[ii]);
    }

    return { hasEscapes, json: out.join('') };
}

function consumeNumber(json: string, ii: number): string | null {
    /** @see https://stackoverflow.com/a/13340826/11440277 */
    const JSON_NUMBER_REGEX = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/;

    // Stop early if the first character isn't a digit or a minus sign.
    if (!json[ii]?.match(/[-\d]/)) {
        return null;
    }

    // Otherwise, check if the next characters form a valid JSON number.
    const numberMatch = json.slice(ii).match(JSON_NUMBER_REGEX);
    return numberMatch ? numberMatch[0] : null;
}

type BigIntValueObject = {
    // `$` implies 'this is a value object'.
    // `n` implies 'interpret the value as a bigint'.
    $n: string;
};

function wrapBigIntValueObject(value: string): string {
    return `{"$n":"${value}"}`;
}

function unwrapBigIntValueObject({ $n }: BigIntValueObject): bigint {
    const match = $n.match(BIGINT_VALUE_OBJECT_PATTERN);
    if (match) {
        const [, sign, mantissa, exponent] = match;
        // The materialized integer has `mantissa.length + exponent` digits.
        // `Number(exponent)` saturates to `Infinity` for absurd exponents, which
        // safely exceeds the limit rather than overflowing.
        const digitCount = mantissa.length + (exponent ? Number(exponent) : 0);
        if (digitCount <= MAX_BIGINT_DIGITS) {
            return exponent ? BigInt(`${sign}${mantissa}`) * 10n ** BigInt(exponent) : BigInt($n);
        }
    }
    throw new SolanaError(SOLANA_ERROR__MALFORMED_BIGINT_STRING, { value: $n });
}

function isBigIntValueObject(value: unknown): value is BigIntValueObject {
    return !!value && typeof value === 'object' && '$n' in value && typeof value.$n === 'string';
}

/**
 * Whether the JSON string contents starting at `index` start with `$`, either
 * literally or as the `\u0024` escape sequence.
 */
function startsWithDollarSign(json: string, index: number): boolean {
    const char = json[index];
    return char === '$' || (char === '\\' && json.startsWith('\\u0024', index));
}

function unescapeDollarSign(value: string): string {
    return value.startsWith('$') ? value.slice(1) : value;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return !!value && typeof value === 'object' && !Array.isArray(value);
}

function unescapeDollarSignInKeys(value: Record<string, unknown>): Record<string, unknown> {
    const keys = Object.keys(value);
    if (!keys.some(key => key.startsWith('$'))) {
        return value;
    }
    return Object.fromEntries(keys.map(key => [unescapeDollarSign(key), value[key]]));
}
