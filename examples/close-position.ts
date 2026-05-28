import { createPerpsClient } from '../src/index.js';

const perps = createPerpsClient({
  baseUrl: process.env.PERPS_API_URL ?? 'https://perps-api-v1.fly.dev/v1',
});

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
