#!/usr/bin/env bash

# Builds the experimental v2 transaction test validator from source and installs it to `.agave-tx-v2/bin`.
#
# Requires a Rust toolchain (rustup installs the version Agave pins) and the system packages Agave needs to build, for
# example on Debian or Ubuntu: `clang cmake libclang-dev libprotobuf-dev libssl-dev libudev-dev llvm make pkg-config
# protobuf-compiler zlib1g-dev`.
#
# The first build takes a long time. To reuse an existing Agave checkout (and its build cache) instead of cloning into
# `.agave-tx-v2/src`, set `AGAVE_TX_V2_SRC` to its path; it will be checked out at the pinned commit.

set -euo pipefail

SCRIPTS_DIR=$( cd "$(dirname "${BASH_SOURCE[0]}")" ; pwd -P )
TARGET_DIR=$( cd "$SCRIPTS_DIR/.." ; pwd -P )/.agave-tx-v2
SRC_DIR=${AGAVE_TX_V2_SRC:-$TARGET_DIR/src}
read -r REPOSITORY COMMIT <<< "$(bash "$SCRIPTS_DIR/get-tx-v2-validator-source.sh")"

if [ -x "$TARGET_DIR/bin/solana-test-validator" ] && [ "$(cat "$TARGET_DIR/bin/COMMIT" 2>/dev/null)" = "$COMMIT" ]; then
    echo "The v2 transaction test validator at $COMMIT is already installed"
    exit 0
fi

if [ ! -d "$SRC_DIR/.git" ]; then
    git init --quiet "$SRC_DIR"
fi
if ! git -C "$SRC_DIR" cat-file -e "$COMMIT^{commit}" 2>/dev/null; then
    git -C "$SRC_DIR" fetch --depth 1 "$REPOSITORY" "$COMMIT"
fi
git -C "$SRC_DIR" -c advice.detachedHead=false checkout "$COMMIT"

# LTO and a single codegen unit make the release build much slower and don't matter for a test validator.
(
    cd "$SRC_DIR"
    CARGO_PROFILE_RELEASE_LTO=off CARGO_PROFILE_RELEASE_CODEGEN_UNITS=16 \
        cargo build --release --package agave-validator --bin solana-test-validator
)

mkdir -p "$TARGET_DIR/bin"
cp "$SRC_DIR/target/release/solana-test-validator" "$TARGET_DIR/bin/solana-test-validator"
echo "$COMMIT" > "$TARGET_DIR/bin/COMMIT"
"$TARGET_DIR/bin/solana-test-validator" --version
