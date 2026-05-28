import type { PerpsClient } from './client.js';
import type { CompetitionLeaderboardRequest, CompetitionLeaderboardResponse } from './types.js';

export interface PollingLeaderboardOptions {
  client: PerpsClient;
  input: CompetitionLeaderboardRequest;
  intervalMs?: number;
  signal?: AbortSignal;
  onError?: (error: unknown) => void;
  onUpdate: (response: CompetitionLeaderboardResponse) => void;
}

export function createPollingLeaderboard({
  client,
  input,
  intervalMs = 5_000,
  onError,
  onUpdate,
  signal,
}: PollingLeaderboardOptions) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let runId = 0;
  let started = false;
  let stopped = false;

  const stop = () => {
    stopped = true;
    started = false;
    runId += 1;
    if (timer != null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  const tick = async (currentRunId: number) => {
    if (stopped || signal?.aborted || currentRunId !== runId) {
      stop();
      return;
    }

    try {
      onUpdate(await client.leaderboard.getCompetitionLeaderboard(input));
    } catch (error) {
      onError?.(error);
    }

    if (!stopped && !signal?.aborted && currentRunId === runId) {
      timer = setTimeout(() => {
        void tick(currentRunId);
      }, intervalMs);
    }
  };

  return {
    start() {
      if (started || signal?.aborted) return;

      stopped = false;
      started = true;
      runId += 1;
      void tick(runId);
    },
    stop,
  };
}
