# Jupiter Perps API SDK

V2-only TypeScript client for the Jupiter Perpetuals API.

## Install

```sh
npm install jupiter-perps-api-sdk
```

```ts
import { createPerpsClient, formatRawUsd } from 'jupiter-perps-api-sdk';

const perps = createPerpsClient({
  baseUrl: 'https://perps-api-v1.fly.dev/v1',
});

const leaderboard = await perps.leaderboard.getCompetitionLeaderboard({
  walletAddresses: ['<wallet>'],
  startTimestamp: Math.floor(Date.now() / 1000) - 3600,
});

console.log(formatRawUsd(leaderboard.dataList[0]?.livePnlUsd ?? '0'));
```

The SDK always sends `x-perps-api-version: v2`. You can use a `/v1` base URL with the
header, or pass a `/v2` base URL.

## Client Surface

```ts
await perps.positions.get({ walletAddress });
await perps.positions.getTrades({ walletAddress });
await perps.markets.getStats({ mint: MINTS.SOL });
await perps.markets.getPoolInfo({ mint: MINTS.SOL });
await perps.jlp.getInfo();
await perps.positions.getCollateralLimits({ inputMint: MINTS.USDC, positionPubkey });
await perps.leaderboard.getCompetitionLeaderboard({ walletAddresses, startTimestamp });

await perps.trading.increasePosition(input);
await perps.trading.decreasePosition(input);
await perps.trading.createLimitOrder(input);
await perps.trading.updateLimitOrder(input);
await perps.trading.getLimitOrders({ walletAddress });
await perps.trading.closeLimitOrder({ positionRequestPubkey });
await perps.trading.createTpsl(input);
await perps.trading.updateTpsl(input);
await perps.trading.cancelTpsl({ positionRequestPubkey });
await perps.trading.executeTransaction({ action, serializedTxBase64 });
```

## Trading Flow

Trading endpoints return a base64 serialized transaction. The caller signs it with
their wallet, then sends the signed transaction to `/transaction/execute`.

```ts
const increase = await perps.trading.increasePosition({
  walletAddress,
  asset: 'SOL',
  inputToken: 'USDC',
  inputTokenAmount: '10000000',
  side: 'long',
  leverage: '5',
  maxSlippageBps: '100',
});

if (!increase.serializedTxBase64) throw new Error('No transaction returned');

const transaction = perps.transactions.deserialize(increase.serializedTxBase64);
const signed = await wallet.signTransaction(transaction);

const result = await perps.transactions.executeSigned({
  action: 'increase-position',
  transaction: signed,
});

console.log(result.txid);
```

All v2 USD values are raw integers scaled by `1e6` unless a field explicitly says it
is formatted. Use `formatRawUsd` or divide by `1_000_000` for display.
