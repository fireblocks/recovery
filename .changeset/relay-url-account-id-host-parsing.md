---
'@fireblocks/recovery-shared': patch
'@fireblocks/recovery-utility': patch
'@fireblocks/recovery-relay': patch
---

Fix Relay → Utility transaction signing broken in 1.8.9. Chromium in Electron 44 parses `fireblocks-recovery://accounts/vault/0` per the URL standard, putting `accounts` in the host and dropping it from the pathname, so the vault account ID was lost. The account ID is now extracted from the raw URL regardless of how the host/path are split.
