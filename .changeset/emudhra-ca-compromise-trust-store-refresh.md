---
'@fireblocks/recovery-relay': patch
---

Security: raise the Node.js engines floor to `>=24.22.1 <25 || >=26.12.1`, the Node security releases whose bundled trust store (NSS 3.131.1) distrusts the compromised eMudhra intermediate CAs (advisory of 20 Oct 2026). Node 25.x and Node 26.0.0–26.12.0 are excluded because their bundled trust store predates the fix. Operators who alter the effective trust set via `NODE_EXTRA_CA_CERTS` (adds to the bundle), `--use-system-ca` (combines system certificates with the bundle), or a custom TLS `ca` option (replaces the default set) are responsible for keeping their chosen trust source current. No application code changes.
