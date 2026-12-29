import type { CheckpointSnapshot, StagedAction } from './types';

export class CheckpointManager {
  private checkpoints: Map<string, CheckpointSnapshot> = new Map();

  /**
   * Captures a milestone snapshot of the swarm state
   */
  public createCheckpoint(params: {
    milestoneName: string;
    nodeId: string;
    completedNodeIds: string[];
    stateSnapshot: Record<string, unknown>;
    stagedActions: StagedAction[];
    proofsCount: number;
    summaryText: string;
  }): CheckpointSnapshot {
    const timestamp = new Date().toISOString();
    const cleanMilestone = params.milestoneName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const checkpointId = `CP-${Date.now().toString(36).toUpperCase()}-${cleanMilestone}`;

    const snapshot: CheckpointSnapshot = {
      checkpointId,
      milestoneName: params.milestoneName,
      timestamp,
      nodeId: params.nodeId,
      completedNodeIds: [...params.completedNodeIds],
      // Deep clone snapshot state to prevent mutation
      stateSnapshot: JSON.parse(JSON.stringify(params.stateSnapshot)),
      stagedActions: JSON.parse(JSON.stringify(params.stagedActions)),
      proofsCount: params.proofsCount,
      summaryText: params.summaryText
    };

    this.checkpoints.set(checkpointId, snapshot);
    return snapshot;
  }

  /**
   * Retrieves a specific checkpoint by ID
   */
  public getCheckpoint(checkpointId: string): CheckpointSnapshot | undefined {
    return this.checkpoints.get(checkpointId);
  }

  /**
   * Lists all available milestone checkpoints in chronological order
   */
  public listCheckpoints(): CheckpointSnapshot[] {
    return Array.from(this.checkpoints.values()).sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
  }

  /**
   * Resumes execution from a checkpoint with optional human-injected overrides
   */
  public prepareResume(
    checkpointId: string,
    manualOverrides: Record<string, unknown> = {}
  ): {
    snapshot: CheckpointSnapshot;
    effectiveState: Record<string, unknown>;
    resumeFromNodeId: string;
    validCompletedNodeIds: string[];
  } {
    const snapshot = this.getCheckpoint(checkpointId);
    if (!snapshot) {
      throw new Error(`Checkpoint "${checkpointId}" does not exist in store.`);
    }

    // Merge human manual overrides into the restored state
    const effectiveState = {
      ...snapshot.stateSnapshot,
      ...manualOverrides,
      _resumedFromCheckpoint: checkpointId,
      _resumedAt: new Date().toISOString()
    };

    return {
      snapshot,
      effectiveState,
      resumeFromNodeId: snapshot.nodeId,
      validCompletedNodeIds: snapshot.completedNodeIds
    };
  }

  /**
   * Purge checkpoints (for clean test runs)
   */
  public clear(): void {
    this.checkpoints.clear();
  }
}
