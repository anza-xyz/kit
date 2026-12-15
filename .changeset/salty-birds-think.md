---
'@solana/instruction-plans': patch
---

Keep message packer instructions in order when they are planned inside a sequential plan. Previously, a later instruction that was small enough could be packed into a transaction that executes before an earlier instruction. Wrap the message packer in a `parallelInstructionPlan` to keep the previous behaviour when the order does not matter.
