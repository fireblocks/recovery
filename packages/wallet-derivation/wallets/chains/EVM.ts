import { Input } from '../../types';
import { ECDSAWallet } from '../ECDSAWallet';

export class EVMWallet extends ECDSAWallet {
  constructor(input: Input, chainId: number = 60) {
    super(input, chainId);
  }

  protected getAddress(evmAddress?: string) {
    return evmAddress as string;
  }

  protected readonly KEY_EVM_WEI_BALANCE = 'b';

  protected readonly KEY_EVM_FORCE_LEGACY_TX = 'fltx';

  // Gas limit (decimal string) estimated by the Relay for the transfer. Absent when talking to an older Relay.
  protected readonly KEY_EVM_GAS_LIMIT = 'gl';
}
