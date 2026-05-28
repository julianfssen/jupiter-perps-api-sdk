import { PerpsApiError } from './errors.js';
import { deserializeTransaction, serializeTransaction, signAndExecuteTransaction } from './transactions.js';
import type { ExecuteSignedTransactionInput, SignTransactionWallet } from './transactions.js';
import type {
  CancelTpslRequest,
  CancelTpslResponse,
  CloseAllPositionsRequest,
  CloseAllPositionsResponse,
  CloseLimitOrderRequest,
  CloseLimitOrderResponse,
  CollateralLimitsRequest,
  CollateralLimitsResponse,
  CompetitionLeaderboardRequest,
  CompetitionLeaderboardResponse,
  CreateLimitOrderRequest,
  CreateLimitOrderResponse,
  CreateTpslRequest,
  CreateTpslResponse,
  DecreasePositionRequest,
  DecreasePositionResponse,
  ExecuteTransactionRequest,
  ExecuteTransactionResponse,
  GetLimitOrdersRequest,
  GetLimitOrdersResponse,
  GetPositionsRequest,
  GetPositionsResponse,
  GetTradesRequest,
  GetTradesResponse,
  IncreasePositionRequest,
  IncreasePositionResponse,
  JlpInfoResponse,
  MarketStatsRequest,
  MarketStatsResponse,
  PerpsClientConfig,
  PoolInfoRequest,
  PoolInfoResponse,
  UpdateLimitOrderRequest,
  UpdateLimitOrderResponse,
  UpdateTpslRequest,
  UpdateTpslResponse,
} from './types.js';

type QueryValue = string | number | boolean | null | undefined;
type RequestOptions = {
  body?: unknown;
  headers?: HeadersInit;
  method?: string;
  query?: object;
};

const DEFAULT_BASE_URL = 'https://perps-api.jup.ag/v1';
const API_VERSION_HEADER = 'x-perps-api-version';

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '');
}

function appendQuery(url: URL, query: object | undefined) {
  if (!query) return;

  for (const [key, value] of Object.entries(query) as Array<[string, QueryValue]>) {
    if (value == null) continue;
    url.searchParams.set(key, String(value));
  }
}

async function parseResponse(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function mergeHeaders(...headersList: Array<HeadersInit | undefined>): Headers {
  const headers = new Headers();

  for (const headersInit of headersList) {
    if (!headersInit) continue;
    new Headers(headersInit).forEach((value, key) => headers.set(key, value));
  }

  return headers;
}

export function createPerpsClient(config: PerpsClientConfig = {}) {
  const baseUrl = normalizeBaseUrl(config.baseUrl ?? DEFAULT_BASE_URL);
  const fetchImpl = config.fetch ?? globalThis.fetch;

  if (!fetchImpl) {
    throw new Error('No fetch implementation available. Pass `fetch` in createPerpsClient config.');
  }

  async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const url = new URL(`${baseUrl}${path}`);
    appendQuery(url, options.query);

    const headers = mergeHeaders(
      {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      config.headers,
      options.headers,
    );
    headers.set(API_VERSION_HEADER, 'v2');

    const init: RequestInit = {
      headers,
      method: options.method ?? 'GET',
    };

    if (options.body !== undefined) {
      init.body = JSON.stringify(options.body);
    }

    const response = await fetchImpl(url.toString(), init);

    const body = await parseResponse(response);

    if (!response.ok) {
      throw new PerpsApiError(response.status, body);
    }

    return body as T;
  }

  const positions = {
    get(input: GetPositionsRequest): Promise<GetPositionsResponse> {
      return request('/positions', {
        query: {
          includeClosedPositions: input.includeClosedPositions ?? false,
          walletAddress: input.walletAddress,
        },
      });
    },

    getTrades(input: GetTradesRequest): Promise<GetTradesResponse> {
      return request('/trades', { query: input });
    },

    getCollateralLimits(input: CollateralLimitsRequest): Promise<CollateralLimitsResponse> {
      return request('/positions/collateral-limits', { query: input });
    },

    closeAll(input: CloseAllPositionsRequest): Promise<CloseAllPositionsResponse> {
      return request('/positions/close-all', { body: input, method: 'POST' });
    },

    increase(input: IncreasePositionRequest): Promise<IncreasePositionResponse> {
      return request('/positions/increase', { body: input, method: 'POST' });
    },

    decrease(input: DecreasePositionRequest): Promise<DecreasePositionResponse> {
      return request('/positions/decrease', { body: input, method: 'POST' });
    },
  };

  const orders = {
    createLimit(input: CreateLimitOrderRequest): Promise<CreateLimitOrderResponse> {
      return request('/orders/limit', { body: input, method: 'POST' });
    },

    updateLimit(input: UpdateLimitOrderRequest): Promise<UpdateLimitOrderResponse> {
      return request('/orders/limit', { body: input, method: 'PATCH' });
    },

    getLimitOrders(input: GetLimitOrdersRequest): Promise<GetLimitOrdersResponse> {
      return request('/orders/limit', { query: input });
    },

    closeLimit(input: CloseLimitOrderRequest): Promise<CloseLimitOrderResponse> {
      return request('/orders/limit', { body: input, method: 'DELETE' });
    },
  };

  const tpsl = {
    create(input: CreateTpslRequest): Promise<CreateTpslResponse> {
      return request('/tpsl', { body: { ...input, transactionType: 'instant' }, method: 'POST' });
    },

    update(input: UpdateTpslRequest): Promise<UpdateTpslResponse> {
      return request('/tpsl', { body: { ...input, transactionType: 'instant' }, method: 'PATCH' });
    },

    cancel(input: CancelTpslRequest): Promise<CancelTpslResponse> {
      return request('/tpsl', { body: input, method: 'DELETE' });
    },
  };

  const transactions = {
    deserialize: deserializeTransaction,
    serialize: serializeTransaction,

    execute(input: ExecuteTransactionRequest): Promise<ExecuteTransactionResponse> {
      return request('/transaction/execute', { body: input, method: 'POST' });
    },

    executeSigned(input: ExecuteSignedTransactionInput): Promise<ExecuteTransactionResponse> {
      return request('/transaction/execute', {
        body: {
          action: input.action,
          serializedTxBase64: serializeTransaction(input.transaction),
        },
        method: 'POST',
      });
    },
  };

  const leaderboard = {
    getCompetitionLeaderboard(input: CompetitionLeaderboardRequest): Promise<CompetitionLeaderboardResponse> {
      return request('/competition-leaderboard', { body: input, method: 'POST' });
    },
  };

  const markets = {
    getStats(input: MarketStatsRequest): Promise<MarketStatsResponse> {
      return request('/market-stats', { query: input });
    },

    getPoolInfo(input: PoolInfoRequest): Promise<PoolInfoResponse> {
      return request('/pool-info', { query: input });
    },
  };

  const jlp = {
    getInfo(): Promise<JlpInfoResponse> {
      return request('/jlp-info');
    },
  };

  const trading = {
    cancelTpsl: tpsl.cancel,
    closeAllPositions: positions.closeAll,
    closeLimitOrder: orders.closeLimit,
    createLimitOrder: orders.createLimit,
    createTpsl: tpsl.create,
    decreasePosition: positions.decrease,
    executeTransaction: transactions.execute,
    executeSignedTransaction: transactions.executeSigned,
    getLimitOrders: orders.getLimitOrders,
    increasePosition: positions.increase,
    updateTpsl: tpsl.update,
    updateLimitOrder: orders.updateLimit,

    async signAndExecute(input: {
      action: ExecuteTransactionRequest['action'];
      serializedTxBase64: string;
      wallet: SignTransactionWallet;
    }): Promise<ExecuteTransactionResponse> {
      return signAndExecuteTransaction({
        ...input,
        executeSignedTransaction: transactions.executeSigned,
      });
    },
  };

  return {
    jlp,
    leaderboard,
    markets,
    orders,
    positions,
    request,
    tpsl,
    trading,
    transactions,
  };
}

export type PerpsClient = ReturnType<typeof createPerpsClient>;
