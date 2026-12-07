import { JsonRpcProvider } from 'ethers';
import { CustomElectronLogger } from '@fireblocks/recovery-shared/lib/getLogger';

/** Gas for a plain value transfer to an account without code. */
export const PLAIN_TRANSFER_GAS = 21000n;

// Headroom on top of the node's estimate when the destination has code. Unused gas is refunded, so this only reserves
// a little more of the balance for the fee.
const CODE_DESTINATION_GAS_BUFFER_PERCENT = 20n;

/**
 * Estimates the gas limit for sweeping `value` to `to`. A destination with code (a contract or an EIP-7702 delegated
 * account) runs that code on receive and needs more than the 21000 of a plain transfer, so a hardcoded 21000 fails
 * on-chain with out-of-gas. Falls back to 21000 when the destination is unknown or the node cannot estimate.
 */
export const estimateNativeTransferGas = async (
  provider: JsonRpcProvider,
  from: string,
  to: string | undefined,
  value: bigint,
  logger: CustomElectronLogger,
): Promise<bigint> => {
  if (!to) {
    return PLAIN_TRANSFER_GAS;
  }

  try {
    const estimate = await provider.estimateGas({ from, to, value });

    if (estimate <= PLAIN_TRANSFER_GAS) {
      return PLAIN_TRANSFER_GAS;
    }

    return (estimate * (100n + CODE_DESTINATION_GAS_BUFFER_PERCENT)) / 100n;
  } catch (e) {
    logger.warn(`Could not estimate gas to ${to}, using ${PLAIN_TRANSFER_GAS}:`, e);
    return PLAIN_TRANSFER_GAS;
  }
};
