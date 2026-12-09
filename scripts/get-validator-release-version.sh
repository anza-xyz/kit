#!/usr/bin/env bash

# The Agave test validator version used locally (`pnpm test:setup`) and in CI.
#
# This is pinned rather than resolved to the latest GitHub release because Agave 4.5.0 removes RPC methods that Kit's
# tests rely on (and its binaries are not published to release.anza.xyz). We plan to migrate to Surfpool instead.
echo "v4.4.2"
