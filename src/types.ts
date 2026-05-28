export type ApiVersion = 'v2';
export type Asset = 'BTC' | 'ETH' | 'SOL';
export type InputToken = Asset | 'USDC';
export type ReceiveToken = Asset | 'USDC';
export type CollateralToken = Asset | 'USDC' | 'USDT';
export type Side = 'long' | 'short';
export type TpslRequestType = 'tp' | 'sl';
export type RankBy = 'livePnl' | 'realizedPnl' | 'volume' | 'positionValue';

export const MINTS = {
  SOL: 'So11111111111111111111111111111111111111112',
  BTC: '3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh',
  ETH: '7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs',
  USDC: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  USDT: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
} as const;

export type SupportedMarketMint = typeof MINTS.SOL | typeof MINTS.BTC | typeof MINTS.ETH;
export type SupportedCollateralMint = SupportedMarketMint | typeof MINTS.USDC | typeof MINTS.USDT;

export type TransactionAction =
  | 'cancel-tpsl'
  | 'create-tpsl'
  | 'update-tpsl'
  | 'tpsl'
  | 'cancel-limit-order'
  | 'create-limit-order'
  | 'update-limit-order'
  | 'limit-order'
  | 'increase-position'
  | 'decrease-position';

export interface PerpsClientConfig {
  baseUrl?: string;
  fetch?: typeof fetch;
  headers?: HeadersInit;
}

export interface JupiterErrorResponse {
  code: string;
  message: string;
  metadata?: unknown;
}

export interface TxMetadata {
  blockhash: string;
  lastValidBlockHeight: string;
  transactionFeeLamports: string;
  accountRentLamports: string;
}

export interface SerializedTransactionResponse {
  serializedTxBase64: string | null;
  txMetadata: TxMetadata | null;
}

export interface GetPositionsRequest {
  walletAddress: string;
  includeClosedPositions?: boolean;
}

export interface PositionTpslRequest {
  positionRequestPubkey: string;
  requestType: TpslRequestType;
  desiredMint: string;
  desiredToken: CollateralToken;
  collateralUsdDelta: string;
  entirePosition: boolean;
  sizeUsd: string;
  sizePercentage: string;
  triggerPriceUsd: string | null;
  openTime: string;
}

export interface Position {
  asset: Asset;
  assetMint: SupportedMarketMint;
  collateralToken: CollateralToken;
  collateralMint: SupportedCollateralMint;
  positionPubkey: string;
  side: Side;
  leverage: string;
  sizeUsd: string;
  sizeTokenAmount: string;
  collateralUsd: string;
  valueUsd: string;
  entryPriceUsd: string;
  markPriceUsd: string;
  liquidationPriceUsd: string;
  openFeesUsd: string;
  closeFeesUsd: string;
  borrowFeesUsd: string;
  totalFeesUsd: string;
  pnlBeforeFeesUsd: string;
  pnlBeforeFeesPct: string;
  pnlAfterFeesUsd: string;
  pnlAfterFeesPct: string;
  createdTime: number;
  updatedTime: number;
  tpslRequests: PositionTpslRequest[];
}

export interface GetPositionsResponse {
  count: number;
  dataList: Position[];
}

export interface GetTradesRequest {
  walletAddress?: string;
  txid?: string;
  mint?: SupportedMarketMint;
  side?: Side;
  action?: 'Increase' | 'Decrease';
  createdAtAfter?: string | number;
  createdAtBefore?: string | number;
  start?: number;
  end?: number;
}

export interface Trade {
  action: 'Increase' | 'Decrease';
  collateralUsdDelta: string;
  createdTime: number;
  baseFee: string;
  borrowFee: string;
  liquidationFee: string;
  priceImpactFee: string;
  fee: string;
  integratorFeeTokenAmount: string | null;
  integratorFeeTokenMint: string | null;
  mint: SupportedMarketMint;
  orderType: 'Market' | 'Trigger' | 'Liquidation';
  owner: string;
  pnl: string | null;
  pnlPercentage: string | null;
  positionName: 'SOL-PERP' | 'ETH-PERP' | 'BTC-PERP';
  positionPubkey: string;
  price: string;
  side: Side;
  size: string;
  transactionFeeLamports: string | null;
  priorityFeeLamports: string | null;
  swapFeeBps: string | null;
  swapFeeUsd: string | null;
  swapFeeTokenAmount: string | null;
  swapFeeTokenMint: string | null;
  txHash: string;
  updatedTime: number;
}

export interface GetTradesResponse {
  count: number;
  dataList: Trade[];
}

export interface MarketStatsRequest {
  mint: SupportedMarketMint;
}

export interface MarketStatsResponse {
  price: string;
  priceChange24H: string;
  priceHigh24H: string;
  priceLow24H: string;
  volume: string;
}

export interface PoolInfoRequest {
  mint: SupportedMarketMint;
}

export interface PoolInfoResponse {
  longAvailableLiquidity: string;
  longBorrowRatePercent: string;
  longUtilizationPercent: string;
  shortAvailableLiquidity: string;
  shortBorrowRatePercent: string;
  shortUtilizationPercent: string;
  openFeePercent: string;
  maxRequestExecutionSec: string;
  maxPriceImpactFeePercent: string;
}

export interface JlpInfoResponse {
  aumUsd: string;
  aumUsdFormatted: string;
  aumLimitUsd: string;
  aumLimitUsdFormatted: string;
  jlpPriceUsd: string;
  jlpPriceUsdFormatted: string;
  jlpTotalSupply: string;
  jlpTotalSupplyFormatted: string;
  jlpAprBps: string;
  jlpAprPct: string;
  jlpApyBps: string;
  jlpApyPct: string;
  jlpAprLastUpdatedTimestamp: string;
  jlpRealizedFeeUsd: string;
  custodies: Array<Record<string, string | boolean>>;
}

export interface CollateralLimitsRequest {
  inputMint: SupportedCollateralMint;
  positionPubkey: string;
}

export interface CollateralLimitsResponse {
  maxCollateralDepositTokenAmount: string;
  maxCollateralDepositUsd: string;
  minCollateralDepositTokenAmount: string;
  minCollateralDepositUsd: string;
  maxCollateralWithdrawalTokenAmount: string;
  maxCollateralWithdrawalUsd: string;
  minCollateralWithdrawalTokenAmount: string;
  minCollateralWithdrawalUsd: string;
}

export interface CompetitionLeaderboardRequest {
  walletAddresses: string[];
  startTimestamp: number;
  endTimestamp?: number;
  marketMint?: SupportedMarketMint;
  rankBy?: RankBy;
}

export interface CompetitionLeaderboardEntry {
  rank: number;
  owner: string;
  realizedPnlUsd: string;
  unrealizedPnlUsd: string;
  livePnlUsd: string;
  openPositionValueUsd: string;
  totalVolumeUsd: string;
}

export interface CompetitionLeaderboardResponse {
  startTimestamp: number;
  endTimestamp: number;
  marketMint: string | null;
  rankBy: RankBy;
  dataList: CompetitionLeaderboardEntry[];
}

export interface IncreasePositionRequest {
  asset: Asset;
  inputToken: InputToken;
  inputTokenAmount: string;
  side: Side;
  maxSlippageBps: string;
  walletAddress?: string;
  leverage?: string;
  sizeUsdDelta?: string;
  priorityFeeMicroLamports?: string;
  tpsl?: Array<{
    receiveToken: ReceiveToken;
    triggerPrice: string;
    requestType: TpslRequestType;
  }> | null;
}

export interface IncreasePositionQuote {
  averagePriceUsd: string;
  collateralUsdDelta: string;
  leverage: string;
  liquidationPriceUsd: string;
  openFeeUsd: string;
  outstandingBorrowFeeUsd: string;
  positionCollateralUsd: string;
  positionSizeUsd: string;
  priceImpactFeeBps: string;
  priceImpactFeeUsd: string;
  side: Side;
  sizeUsdDelta: string;
  sizeTokenDelta: string;
}

export interface IncreasePositionResponse extends SerializedTransactionResponse {
  positionPubkey: string | null;
  quote: IncreasePositionQuote;
  tpsl: Array<{
    hasProfit: boolean;
    pnlUsd: string;
    pnlPercent: string;
    pubkey: string;
    requestType: TpslRequestType;
  }>;
}

export interface DecreasePositionRequest {
  positionPubkey: string;
  receiveToken: ReceiveToken;
  maxSlippageBps?: string;
  entirePosition?: boolean;
  collateralUsdDelta?: string | null;
  sizeUsdDelta?: string | null;
  priorityFeeMicroLamports?: string;
}

export interface DecreasePositionQuote {
  closeFeeUsd: string;
  collateralUsdDelta: string;
  leverage: string;
  liquidationPriceUsd: string;
  outstandingBorrowFeeUsd: string;
  pnlAfterFeesUsd: string;
  pnlAfterFeesPercent: string;
  pnlBeforeFeesUsd: string;
  pnlBeforeFeesPercent: string;
  positionCollateralUsd: string;
  positionSizeUsd: string;
  priceImpactFeeBps: string;
  priceImpactFeeUsd: string;
  side: Side;
  sizeUsdDelta: string;
  totalFeeUsd: string;
  transferAmountToken: string;
  transferAmountUsd: string;
  transferTokenMint: string;
}

export interface DecreasePositionResponse {
  positionPubkey: string;
  quote: DecreasePositionQuote;
  serializedTxBase64: string;
  txMetadata: TxMetadata;
}

export interface CreateLimitOrderRequest {
  asset: Asset;
  inputToken: InputToken;
  inputTokenAmount: string;
  side: Side;
  triggerPrice: string;
  walletAddress?: string;
  includeSerializedTx?: boolean;
  leverage?: string;
  sizeUsdDelta?: string;
}

export type LimitOrderQuote = IncreasePositionQuote;

export interface CreateLimitOrderResponse extends SerializedTransactionResponse {
  positionPubkey: string | null;
  quote: LimitOrderQuote;
}

export interface UpdateLimitOrderRequest {
  positionRequestPubkey: string;
  triggerPrice: string;
}

export interface UpdateLimitOrderResponse extends SerializedTransactionResponse {
  positionPubkey: string | null;
  positionRequestPubkey: string | null;
  quote: LimitOrderQuote;
}

export interface CloseLimitOrderRequest {
  positionRequestPubkey: string;
}

export interface CloseLimitOrderResponse {
  serializedTxBase64: string | null;
  txMetadata: TxMetadata;
  positionPubkey: string | null;
  positionRequestPubkey: string | null;
  requireKeeperSignature?: boolean | null;
}

export interface GetLimitOrdersRequest {
  walletAddress: string;
}

export interface LimitOrder {
  collateralMint: string;
  collateralCustody: string;
  collateralUsd: string;
  collateralUsdAtTriggerPrice: string;
  collateralTokenAmount: string;
  custody: string;
  executed: boolean;
  inputMint: string;
  liquidationPriceUsd: string;
  marketMint: string;
  maxSizeUsdDelta: string;
  minSizeUsdDelta: string;
  openTime: string;
  positionPubkey: string;
  positionRequestPubkey: string;
  side: Side;
  sizeUsdDelta: string;
  triggerPrice: string | null;
  triggerToLiquidationPercent: string | null;
}

export interface GetLimitOrdersResponse {
  count: number;
  dataList: LimitOrder[];
}

export interface CreateTpslRequest {
  walletAddress: string;
  positionPubkey: string;
  tpsl: Array<{
    receiveToken: ReceiveToken;
    entirePosition?: boolean;
    sizeUsdDelta?: string | null;
    triggerPrice: string;
    requestType: TpslRequestType;
  }>;
}

export interface TpslResponseRequest {
  estimatedPnlUsd: string;
  estimatedPnlPercent: string;
  hasProfit: boolean;
  requestType: TpslRequestType;
  positionRequestPubkey: string;
}

export interface CreateTpslResponse {
  tpslPubkeys: string[];
  requireKeeperSignature: boolean;
  serializedTxBase64: string;
  tpslRequests: TpslResponseRequest[];
  transactionType: 'instant';
  txMetadata: TxMetadata;
}

export interface UpdateTpslRequest {
  positionRequestPubkey: string;
  triggerPrice: string;
}

export type UpdateTpslResponse = Omit<CreateTpslResponse, 'tpslPubkeys'>;

export interface CancelTpslRequest {
  positionRequestPubkey: string;
}

export interface CancelTpslResponse {
  requireKeeperSignature: boolean;
  serializedTxBase64: string;
  transactionType: 'legacy';
  txMetadata: TxMetadata;
}

export interface CloseAllPositionsRequest {
  walletAddress: string;
}

export interface CloseAllPositionsResponse {
  serializedTxs: Array<{
    serializedTxBase64: string;
    positionRequestPubkey: string;
  }>;
  txMetadata: {
    blockhash: string;
    lastValidBlockHeight: string;
  };
}

export interface ExecuteTransactionRequest {
  action: TransactionAction;
  serializedTxBase64: string;
}

export interface ExecuteTransactionResponse {
  action: string;
  txid: string;
}
