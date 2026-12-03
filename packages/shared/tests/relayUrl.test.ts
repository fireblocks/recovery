import { getRelayParams, getRelayUrl } from '../lib/relayUrl';
import type { RelaySignTxResponseParams } from '../schemas/relayUrl';

const signTxParams = (accountId: number): RelaySignTxResponseParams => ({
  action: 'tx/sign',
  accountId,
  version: '1.8.9',
  unsignedTx: {
    id: 'tx-1',
    assetId: 'ETH',
    to: '0x9f3A41DF8191Cf4605623dD637326CBc63D1d92f',
    from: '0x9f3A41DF8191Cf4605623dD637326CBc63D1d92e',
    path: [44, 60, accountId, 0, 0],
    amount: 1,
    balance: 2,
  },
});

describe('getRelayParams', () => {
  // The relay builds the Utility URL from `fireblocks-recovery:/` + `/accounts/vault/:id`, i.e. with a double slash.
  // Per the URL standard (newer Chromium, and Node), `accounts` is then parsed as the host, not as part of the path.
  const baseUrls = ['fireblocks-recovery:/', 'https://relay.example.com'];

  it.each([0, 7, 123])('keeps the vault account id (%i) when `accounts` is parsed as the URL host', (accountId) => {
    const url = getRelayUrl('utility', 'fireblocks-recovery:/', signTxParams(accountId));

    expect(url.startsWith(`fireblocks-recovery://accounts/vault/${accountId}#`)).toBe(true);
    // Guard the premise of this test: the URL parser puts `accounts` in the host.
    expect(new URL(url).host).toBe('accounts');

    expect(getRelayParams('utility', url).accountId).toBe(accountId);
  });

  it.each(baseUrls)('round-trips the account id for base URL %s', (baseUrl) => {
    const params = signTxParams(5);
    const url = getRelayUrl('utility', baseUrl, params);

    expect(getRelayParams('utility', url)).toMatchObject({ action: 'tx/sign', accountId: 5 });
  });

  it('ignores a look-alike account path in the query string', () => {
    const url = getRelayUrl('utility', 'fireblocks-recovery:/', signTxParams(3));
    const [base, hash] = url.split('#');

    expect(getRelayParams('utility', `${base}?next=/accounts/vault/99#${hash}`).accountId).toBe(3);
  });
});
