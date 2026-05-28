import { createPerpsClient, type PerpsClientConfig } from '../src/index.js';

const config: PerpsClientConfig = process.env.PERPS_API_URL ? { baseUrl: process.env.PERPS_API_URL } : {};
const perps = createPerpsClient(config);

const positionPubkey = process.env.POSITION_PUBKEY;
if (!positionPubkey) {
  throw new Error('Set POSITION_PUBKEY');
}

const quote = await perps.trading.decreasePosition({
  positionPubkey,
  receiveToken: 'USDC',
  entirePosition: true,
  maxSlippageBps: '200',
});

console.log(quote.quote);
console.log(`serialized tx: ${quote.serializedTxBase64}`);
