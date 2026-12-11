---
'@solana/offchain-messages': patch
---

Reject v1 offchain message envelopes whose required signatories are duplicated or not sorted, as required by the spec. Previously, only `getOffchainMessageV1Decoder` enforced this, while `getOffchainMessageEnvelopeDecoder`, `getOffchainMessageEnvelopeEncoder`, `verifyOffchainMessageEnvelope` and the signing helpers accepted such envelopes.
