#!/usr/bin/env bash

# The Agave repository and commit used to run the experimental v2 transaction (SIMD-0759) end-to-end tests.
#
# Upstream Agave doesn't support v2 transactions yet, so we build a test validator from Agave's block production fork.
# Its test validator activates every feature from genesis, including `enable_tx_v2` and SIMD-0742's larger transaction
# size limit. The commit is currently the head of https://github.com/anza-xyz/agave-block-production/pull/131, which
# GitHub serves from the fork even before it merges. Once that pull request lands, pin a commit from the fork's
# `postquantum_transactions` branch instead.
echo "https://github.com/anza-xyz/agave-block-production 4a6dd2f873daba301e5e67733742a0cde7295a42"
