/* eslint-disable no-unneeded-ternary */
/* eslint-disable no-nested-ternary */
import { Wallet } from 'ethers';
import { EVMWallet as EVMBase, Input } from '@fireblocks/wallet-derivation';
import { TxPayload, GenerateTxInput } from '../types';
import { SigningWallet } from '../SigningWallet';

export class EVM extends EVMBase implements SigningWallet {
  constructor(input: Input, chainId: number = 60) {
    // If chainId is not provided or is 0, default to 60
    super(input, chainId && chainId !== 0 ? chainId : 60);
  }

  public async generateTx({
    to,
    // amount,
    nonce,
    gasPrice, // Should we use maxGasPrice? i.e. EIP1559.
    chainId,
    extraParams,
  }: GenerateTxInput): Promise<TxPayload> {
    if (!this.privateKey) {
      throw new Error('No private key found');
    }

    const balanceHex = extraParams?.get(this.KEY_EVM_WEI_BALANCE);
    const forceLegacyTx = extraParams?.get(this.KEY_EVM_FORCE_LEGACY_TX);
    // The Relay estimates the gas limit for the actual destination (a plain transfer is 21000, but a destination with
    // code, e.g. an EIP-7702 delegated account or a contract, needs more). Fall back to 21000 for an older Relay.
    const relayGasLimit = extraParams?.get(this.KEY_EVM_GAS_LIMIT);
    const gasLimit = relayGasLimit ? BigInt(relayGasLimit) : 21000n;

    const txObject = {
      from: this.address,
      to,
      nonce,
      gasLimit,
      gasPrice,
      value: BigInt(`0x${balanceHex}`),
      chainId: chainId ? chainId : this.path.coinType === 1 ? 5 : 1,
      type: forceLegacyTx ? 0 : undefined,
    };

    if (txObject.type === undefined) {
      delete txObject.type;
    }

    this.utilityLogger.logSigningTx('EVM', txObject);

    const serialized = await new Wallet(this.privateKey).signTransaction(txObject);

    return {
      tx: serialized,
    };
  }
}
