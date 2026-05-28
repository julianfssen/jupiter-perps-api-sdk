import { createPerpsClient, type PerpsClientConfig } from '../src/index.js';

const config: PerpsClientConfig = process.env.PERPS_API_URL ? { baseUrl: process.env.PERPS_API_URL } : {};
const perps = createPerpsClient(config);

const walletAddress = process.env.WALLET_ADDRESS;
if (!walletAddress) {
  throw new Error('Set WALLET_ADDRESS');
}

const quote = await perps.trading.increasePosition({
  walletAddress,
  asset: 'SOL',
  inputToken: 'USDC',
  inputTokenAmount: '10000000',
  side: 'long',
  leverage: '5',
  maxSlippageBps: '100',
});

console.log(quote.quote);
console.log(`serialized tx: ${quote.serializedTxBase64}`);
