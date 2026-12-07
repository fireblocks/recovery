import { JsonRpcProvider, formatEther } from 'ethers';
import { EVMWallet as EVMBase, Input } from '@fireblocks/wallet-derivation';
import { AccountData } from '../types';
import { ConnectedWallet } from '../ConnectedWallet';
import BigNumber from 'bignumber.js';
import { estimateNativeTransferGas } from './estimateNativeTransferGas';

export class EVM extends EVMBase implements ConnectedWallet {
  protected provider: JsonRpcProvider | undefined;

  protected weiBalance: bigint | string | undefined = BigInt(0);

  public rpcURL: string | undefined;

  constructor(input: Input, protected chainId?: number) {
    super(input);

    this.relayLogger.info('Creating EVM wallet:', { chainId, input });
  }

  public setRPCUrl(url: string): void {
    // This is called on every prepare query run. Reuse the provider for an unchanged URL, and destroy a replaced one:
    // an ethers v6 provider that is not destroyed keeps retrying its network detection (`eth_chainId`) every second forever.
    if (this.provider && this.rpcURL === url) {
      return;
    }

    this.provider?.destroy();
    this.rpcURL = url;
    // `staticNetwork` makes ethers trust the known chain ID instead of sending an extra `eth_chainId` before every call.
    this.provider = new JsonRpcProvider(this.rpcURL, this.chainId, {
      cacheTimeout: -1,
      staticNetwork: this.chainId !== undefined,
    });
  }

  public async getBalance() {
    this.weiBalance = await this.provider!.getBalance(this.address);
    const balance = formatEther(this.weiBalance);
    const ethBalance = Number(balance);

    console.info('Eth balance info', { ethBalance });

    return ethBalance;
  }

  public async prepare(to?: string): Promise<AccountData> {
    const displayBalance = await this.getBalance();

    if (displayBalance === 0) {
      return {
        balance: 0,
        insufficientBalance: true,
      };
    }

    const nonce = await this.provider!.getTransactionCount(this.address, 'latest');

    // Should we use maxGasPrice? i.e. EIP1559.
    const { gasPrice } = await this.provider!.getFeeData();

    if (!gasPrice) {
      throw new Error('No gas price found');
    }

    // The gas limit depends on the destination: a destination with code (contract / EIP-7702 delegation) needs more than 21000.
    const gasLimit = await estimateNativeTransferGas(
      this.provider!,
      this.address,
      to,
      BigInt(this.weiBalance!),
      this.relayLogger,
    );
    const gas = gasPrice * gasLimit;
    //@ts-ignore
    const balance = new BigNumber(this.weiBalance.toString());

    const adjustedBalance = balance.minus(new BigNumber(gas.toString()));

    if (adjustedBalance.lt(new BigNumber(0))) {
      this.relayLogger.error('Insufficient balance');
      return {
        balance: displayBalance,
        insufficientBalance: true,
      };
    }

    const chainId = (await this.provider!.getNetwork()).chainId;

    const extraParams = new Map();
    extraParams.set(this.KEY_EVM_WEI_BALANCE, adjustedBalance.toString(16));
    extraParams.set(this.KEY_EVM_GAS_LIMIT, gasLimit.toString());

    const preparedData = {
      balance: displayBalance,
      nonce,
      gasPrice,
      chainId: parseInt(chainId.toString()),
      extraParams,
    };

    this.relayLogger.logPreparedData('EVM', preparedData);
    return preparedData;
  }

  public async broadcastTx(tx: string): Promise<string> {
    try {
      const txRes = await this.provider!.broadcastTransaction(tx);
      this.relayLogger.debug(`EVM: Tx broadcasted: ${JSON.stringify(txRes, null, 2)}`);
      return txRes.hash;
    } catch (e) {
      this.relayLogger.error('EVM: Error broadcasting tx:', e);
      if ((e as Error).message.includes('insufficient funds for intrinsic transaction cost')) {
        throw new Error(
          'Insufficient funds for transfer, this might be due to a spike in network fees, please wait and try again',
        );
      }
      throw e;
    }
  }
}
