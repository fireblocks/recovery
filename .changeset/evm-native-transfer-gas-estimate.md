---
'@fireblocks/recovery-relay': patch
'@fireblocks/recovery-utility': patch
'@fireblocks/wallet-derivation': patch
---

Fix native EVM transfers failing with out-of-gas when the destination address has code, e.g. an EIP-7702 delegated account or a contract. The gas limit was hardcoded to 21000, which only covers a plain transfer. The Relay now estimates the gas limit for the actual destination (plain 21000 is kept when the destination has no code, otherwise the estimate plus a 20% margin) and sends it to the Utility, which signs with it. The Utility falls back to 21000 when the Relay does not send a gas limit. The Relay also reports insufficient balance instead of failing when the balance cannot cover the larger fee.
