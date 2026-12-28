---
'@solana/instruction-plans': minor
---

Fix the transaction planner silently dropping instructions when `onTransactionMessageUpdated` makes a message filled by a message packer exceed the transaction limits. The planner now packs the message again, leaving room for what the callback adds. To support this, `packMessageToCapacity` accepts a new optional `reservedBytes`, the number of bytes to leave free in the packed message. Custom message packers should subtract it from the transaction size limit.
