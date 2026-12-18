/* eslint-disable */
const { setup } = require('jest-dev-server');

// Starts the v2 transaction test validator, or reuses one that is already listening on its RPC port.
module.exports = async function globalSetup() {
    globalThis.servers = await setup({
        command: '../../scripts/start-tx-v2-test-validator.sh',
        host: '127.0.0.1',
        launchTimeout: 120_000,
        path: 'health',
        port: 18899,
        protocol: 'http',
        usedPortAction: 'ignore',
    });
};
