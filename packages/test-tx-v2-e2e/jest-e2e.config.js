import path from 'node:path';
import { fileURLToPath } from 'node:url';

import nodeConfig from '@solana/test-config/jest-unit.config.node.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const config = {
    ...nodeConfig,
    displayName: {
        color: 'magenta',
        name: 'E2E Test (v2 transactions)',
    },
    globalSetup: path.resolve(__dirname, 'test-validator-setup.cjs'),
    globalTeardown: path.resolve(__dirname, 'test-validator-teardown.cjs'),
    // Transactions need a few slots to confirm.
    testTimeout: 60_000,
    // `@noble/post-quantum` and its dependencies are published as ES modules only.
    transformIgnorePatterns: ['/node_modules/(?!.*@noble/)', '\\.pnp\\.[^\\/]+$'],
};

export default config;
