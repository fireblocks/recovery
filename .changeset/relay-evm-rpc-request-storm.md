---
'@fireblocks/recovery-relay': patch
---

Fix the Relay hammering the RPC (hundreds or thousands of requests, then 429s and an endless balance spinner) when preparing an EVM/ERC-20 transaction. The EVM wallets created a new, never-destroyed ethers provider on every prepare run, and each one re-sent `eth_chainId` before every call and retried it every second when it failed. Providers are now reused and destroyed when replaced, use a static network, and the prepare query no longer retries 3 times or refetches on window focus. Also change the default Ethereum mainnet RPC to `https://rpc.nodeflare.app/eth/public`.
