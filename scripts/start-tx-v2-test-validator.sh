#!/usr/bin/env bash

# Starts the experimental v2 transaction test validator installed by `setup-tx-v2-test-validator.sh`.
#
# It listens on different ports from the main test validator (RPC on 18899, subscriptions on 18900) so that both can
# run at once. Unlike `start-shared-test-validator.sh` this does not pass `--rpc-pubsub-enable-vote-subscription`,
# which newer Agave versions have removed.

set -euo pipefail

ROOT_DIR=$( cd "$(dirname "${BASH_SOURCE[0]}")/.." ; pwd -P )
TEST_VALIDATOR=$ROOT_DIR/.agave-tx-v2/bin/solana-test-validator

if [ ! -x "$TEST_VALIDATOR" ]; then
    echo "ERROR: The v2 transaction test validator is not installed. Install it using: pnpm test:setup:tx-v2" >&2
    exit 1
fi

exec "$TEST_VALIDATOR" \
    --ledger "$ROOT_DIR/.agave-tx-v2/test-ledger" \
    --reset \
    --quiet \
    --bind-address 127.0.0.1 \
    --rpc-port 18899 \
    --faucet-port 19900 \
    --gossip-port 18001 \
    --dynamic-port-range 18002-18200 \
    "$@"
