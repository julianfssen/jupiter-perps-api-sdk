import { createPerpsClient, formatRawUsd } from '../src/index.js';

const perps = createPerpsClient({
  baseUrl: process.env.PERPS_API_URL ?? 'https://perps-api-v1.fly.dev/v1',
});

const walletAddresses = (process.env.WALLETS ?? '').split(',').map((wallet) => wallet.trim()).filter(Boolean);

if (walletAddresses.length === 0) {
  throw new Error('Set WALLETS as a comma-separated list of wallet addresses');
}

const response = await perps.leaderboard.getCompetitionLeaderboard({
  walletAddresses,
  startTimestamp: Math.floor(Date.now() / 1000) - 3600,
});

for (const row of response.dataList) {
  console.log(`#${row.rank} ${row.owner}: ${formatRawUsd(row.livePnlUsd)} PnL, ${formatRawUsd(row.totalVolumeUsd)} volume`);
}
