import type {
  CircuitBreakerConfig,
  CircuitBreakerStatus,
  CircuitBreakerTelemetry
} from './types';

export const DEFAULT_CIRCUIT_CONFIG: CircuitBreakerConfig = {
  ttlMs: 30000, // 30 seconds hard timeout per sub-agent task
  tokenBudget: 16000, // Max tokens per sub-agent pass
  maxRepetitiveActions: 3, // Stop after 3 identical or near-identical tool calls
  maxRetries: 2,
  repetitionThreshold: 0.85
};

export class CircuitBreaker {
  private config: CircuitBreakerConfig;
  private status: CircuitBreakerStatus = 'CLOSED';
  private startTime: number = Date.now();
  private elapsedMs: number = 0;
  private tokensUsed: number = 0;
  private retryCount: number = 0;
  private repetitionScore: number = 0;
  private actionHistory: string[] = [];
  private trippedReason?: string;
  private tripTimestamp?: string;

  constructor(config: Partial<CircuitBreakerConfig> = {}) {
    this.config = { ...DEFAULT_CIRCUIT_CONFIG, ...config };
    this.startTime = Date.now();
  }

  /**
   * Evaluates the circuit breaker against all limits.
   * Throws or returns tripped state if any limit breached.
   */
  public evaluate(): { tripped: boolean; reason?: string } {
    if (this.status === 'OPEN') {
      return { tripped: true, reason: this.trippedReason };
    }

    this.elapsedMs = Date.now() - this.startTime;

    // 1. Check TTL limit
    if (this.elapsedMs > this.config.ttlMs) {
      return this.trip(
        `TTL_EXCEEDED: Sub-agent execution reached ${this.elapsedMs}ms (hard limit: ${this.config.ttlMs}ms)`
      );
    }

    // 2. Check token budget
    if (this.tokensUsed > this.config.tokenBudget) {
      return this.trip(
        `TOKEN_BUDGET_EXCEEDED: Consumed ${this.tokensUsed} tokens (budget: ${this.config.tokenBudget})`
      );
    }

    // 3. Check repetition score
    if (this.repetitionScore >= this.config.repetitionThreshold) {
      return this.trip(
        `REPETITION_LOOP_DETECTED: Action repetition score ${(this.repetitionScore * 100).toFixed(1)}% exceeded threshold ${(this.config.repetitionThreshold * 100).toFixed(1)}%`
      );
    }

    return { tripped: false };
  }

  /**
   * Tracks an action/tool call and updates the loop detection heuristic
   */
  public recordAction(actionName: string, payload: unknown = {}): { tripped: boolean; reason?: string } {
    const signature = `${actionName}:${this.hashPayload(payload)}`;
    this.actionHistory.push(signature);

    // Look for repeating sequences in recent history (last 5 actions)
    const recent = this.actionHistory.slice(-5);
    const identicalCount = recent.filter((sig) => sig === signature).length;

    if (identicalCount >= this.config.maxRepetitiveActions) {
      this.repetitionScore = 1.0;
      return this.trip(
        `REPETITION_LOOP_DETECTED: Action "${actionName}" repeated ${identicalCount} consecutive times with near-identical parameters.`
      );
    } else {
      this.repetitionScore = identicalCount / this.config.maxRepetitiveActions;
    }

    return this.evaluate();
  }

  /**
   * Tracks token usage
   */
  public consumeTokens(tokens: number): { tripped: boolean; reason?: string } {
    this.tokensUsed += tokens;
    return this.evaluate();
  }

  /**
   * Tracks a retry attempt
   */
  public recordRetry(reason: string): { tripped: boolean; reason?: string } {
    this.retryCount += 1;
    if (this.retryCount > this.config.maxRetries) {
      return this.trip(
        `MAX_RETRIES_EXCEEDED: Sub-agent failed ${this.retryCount} times. Last failure: ${reason}`
      );
    }
    return { tripped: false };
  }

  /**
   * Explicitly trip the circuit breaker
   */
  public trip(reason: string): { tripped: true; reason: string } {
    this.status = 'OPEN';
    this.trippedReason = reason;
    this.tripTimestamp = new Date().toISOString();
    return { tripped: true, reason };
  }

  /**
   * Reset the circuit breaker (e.g. after human manual fix)
   */
  public reset(halfOpen = false): void {
    this.status = halfOpen ? 'HALF_OPEN' : 'CLOSED';
    this.startTime = Date.now();
    this.elapsedMs = 0;
    this.tokensUsed = 0;
    this.retryCount = 0;
    this.repetitionScore = 0;
    this.actionHistory = [];
    this.trippedReason = undefined;
    this.tripTimestamp = undefined;
  }

  /**
   * Export telemetry snapshot
   */
  public getTelemetry(): CircuitBreakerTelemetry {
    this.elapsedMs = Date.now() - this.startTime;
    return {
      status: this.status,
      elapsedMs: this.elapsedMs,
      tokensUsed: this.tokensUsed,
      repetitionScore: Math.min(1, Number(this.repetitionScore.toFixed(3))),
      retryCount: this.retryCount,
      isTripped: this.status === 'OPEN',
      trippedReason: this.trippedReason,
      tripTimestamp: this.tripTimestamp
    };
  }

  private hashPayload(payload: unknown): string {
    try {
      const str = typeof payload === 'string' ? payload : JSON.stringify(payload);
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        hash = (hash << 5) - hash + str.charCodeAt(i);
        hash |= 0;
      }
      return hash.toString(16);
    } catch {
      return 'unhashable';
    }
  }
}
