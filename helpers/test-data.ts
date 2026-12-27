import { APIRequestContext } from '@playwright/test';
import { ENV } from '../config/env';

export type MatchStatus =
  | 'SCHEDULED'
  | 'TIMED'
  | 'IN_PLAY'
  | 'PAUSED'
  | 'LIVE'
  | 'FINISHED'
  | 'POSTPONED'
  | 'LINEUPS-READY'
  | 'SUSPENDED'
  | 'CANCELLED'
  | 'AWARDED';

export interface TestPlayer {
  id: number;
  name: string;
  position?: string;
}

export interface TestLineup {
  teamId: number;
  players: TestPlayer[];
}

export interface TestMatchDetails {
  homeScore?: number;
  awayScore?: number;
  liveHomeScore?: number;
  liveAwayScore?: number;
  duration?: string;
  scorers?: TestPlayer[];
  homeLineup?: TestLineup;
  awayLineup?: TestLineup;
  homeBench?: TestLineup;
  awayBench?: TestLineup;
}

export interface TestMatchInput {
  id: number;
  matchday?: number;
  stage?: string;
  homeTeamId?: number;
  awayTeamId?: number;
  startTime?: string;
  startOffsetSeconds?: number;
  startOffsetMinutes?: number;
  startOffsetHours?: number;
  startOffset?: string;
  status?: MatchStatus;
  isMatchOfTheWeek?: boolean;
  matchDetails?: TestMatchDetails;
}

export interface UpsertMatchesRequest {
  season?: string;
  currentMatchday?: number;
  recalculate?: boolean;
  matches: TestMatchInput[];
}

export interface PatchMatchRequest {
  matchday?: number;
  stage?: string;
  homeTeamId?: number;
  awayTeamId?: number;
  startTime?: string;
  startOffsetSeconds?: number;
  startOffsetMinutes?: number;
  startOffsetHours?: number;
  startOffset?: string;
  status?: MatchStatus;
  isMatchOfTheWeek?: boolean;
  recalculate?: boolean;
  matchDetails?: TestMatchDetails;
}

export interface SeedRequest {
  competitions?: string[];
  upcomingOffsetHours?: number;
  spacingHours?: number;
  status?: MatchStatus;
  resetFirst?: boolean;
  recalculate?: boolean;
}

export interface ResetRequest {
  recalculate?: boolean;
  clearPredictions?: boolean;
  clearPowerups?: boolean;
  userIds?: string[];
  competitionCodes?: string[];
}

export interface RecalculateRequest {
  competitionCode?: string;
  competitionCodes?: string[];
}

/**
 * Typed client for the PredictBall backend's test-only data ingestion API (`/api/test/...`).
 */
export class TestDataClient {
  private readonly request: APIRequestContext;
  private readonly apiBaseUrl: string;
  private readonly token: string;

  constructor(
    request: APIRequestContext,
    apiBaseUrl: string = ENV.apiBaseUrl,
    token: string = ENV.testDataToken
  ) {
    this.request = request;
    this.apiBaseUrl = apiBaseUrl.replace(/\/+$/, '');
    this.token = token;
  }

  isConfigured(): boolean {
    return this.token.length > 0;
  }

  private headers(): Record<string, string> {
    if (!this.token) {
      throw new Error('TEST_DATA_TOKEN is not configured. Set TEST_DATA_TOKEN in env or .env.');
    }
    return {
      'Content-Type': 'application/json',
      'X-Test-Token': this.token,
    };
  }

  private url(endpointPath: string): string {
    return `${this.apiBaseUrl}${endpointPath}`;
  }

  private async send<T>(method: 'GET' | 'POST' | 'PATCH', endpointPath: string, data?: unknown): Promise<T> {
    const targetUrl = this.url(endpointPath);
    const res = await this.request.fetch(targetUrl, {
      method,
      headers: this.headers(),
      data,
    });

    if (!res.ok()) {
      const body = (await res.text().catch(() => '')).trim();
      const hint =
        res.status() === 404
          ? ' (Ensure ENABLE_TEST_DATA_API=true and non-prod APP_ENV are set on the backend)'
          : res.status() === 401
            ? ' (Check TEST_DATA_TOKEN matches the backend)'
            : '';
      throw new Error(`Test Data API ${method} ${targetUrl} failed (${res.status()}): ${body}${hint}`);
    }

    return (await res.json()) as T;
  }

  async getState<T = Record<string, unknown>>(): Promise<T> {
    return this.send<T>('GET', '/api/test/state');
  }

  async seed<T = Record<string, unknown>>(payload: SeedRequest = {}): Promise<T> {
    return this.send<T>('POST', '/api/test/seed', payload);
  }

  async reset<T = Record<string, unknown>>(payload: ResetRequest = {}): Promise<T> {
    return this.send<T>('POST', '/api/test/reset', payload);
  }

  async upsertMatches<T = Record<string, unknown>>(
    competitionCode: string,
    payload: UpsertMatchesRequest
  ): Promise<T> {
    return this.send<T>('POST', `/api/test/competitions/${encodeURIComponent(competitionCode)}/matches`, payload);
  }

  async patchMatch<T = Record<string, unknown>>(
    matchId: number,
    payload: PatchMatchRequest
  ): Promise<T> {
    return this.send<T>('PATCH', `/api/test/matches/${matchId}`, payload);
  }

  async recalculateScoring<T = Record<string, unknown>>(
    payload: RecalculateRequest = {}
  ): Promise<T> {
    return this.send<T>('POST', '/api/test/scoring/recalculate', payload);
  }
}
