import type {
  StagedAction,
  StagedActionStatus,
  StagedActionType
} from './types';

export class StagingSandbox {
  private stagedActions: Map<string, StagedAction> = new Map();

  /**
   * Stages a proposed modification in quarantine awaiting human approval
   */
  public stageAction(params: {
    id: string;
    actionType: StagedActionType;
    title: string;
    targetEntity: string;
    currentValue: string | number;
    proposedValue: string | number;
    monetaryImpact: number;
    statutoryBasis: string;
    suggestedByNodeId: string;
  }): StagedAction {
    const diffSummary = this.generateDiffSummary(params.currentValue, params.proposedValue);

    const action: StagedAction = {
      ...params,
      diffSummary,
      status: 'STAGED_PENDING_APPROVAL',
      stagedAt: new Date().toISOString()
    };

    this.stagedActions.set(action.id, action);
    return action;
  }

  /**
   * Commits a staged action into production case records (Human IP Approval)
   */
  public commitAction(actionId: string, reviewNotes = 'Approved by Insolvency Practitioner'): StagedAction {
    const action = this.stagedActions.get(actionId);
    if (!action) {
      throw new Error(`Staged action with ID ${actionId} not found in sandbox.`);
    }

    action.status = 'COMMITTED';
    action.reviewedAt = new Date().toISOString();
    action.reviewNotes = reviewNotes;

    this.stagedActions.set(actionId, action);
    return action;
  }

  /**
   * Rejects a staged action with justification
   */
  public rejectAction(actionId: string, reviewNotes = 'Rejected by Insolvency Practitioner'): StagedAction {
    const action = this.stagedActions.get(actionId);
    if (!action) {
      throw new Error(`Staged action with ID ${actionId} not found in sandbox.`);
    }

    action.status = 'REJECTED';
    action.reviewedAt = new Date().toISOString();
    action.reviewNotes = reviewNotes;

    this.stagedActions.set(actionId, action);
    return action;
  }

  /**
   * Commits all pending staged actions
   */
  public commitAll(reviewNotes = 'Bulk approved by Insolvency Practitioner'): StagedAction[] {
    const committed: StagedAction[] = [];
    for (const [id, action] of this.stagedActions.entries()) {
      if (action.status === 'STAGED_PENDING_APPROVAL') {
        action.status = 'COMMITTED';
        action.reviewedAt = new Date().toISOString();
        action.reviewNotes = reviewNotes;
        committed.push(action);
      }
    }
    return committed;
  }

  /**
   * Get all actions currently quarantined in sandbox
   */
  public getAllActions(): StagedAction[] {
    return Array.from(this.stagedActions.values());
  }

  public getPendingActions(): StagedAction[] {
    return this.getAllActions().filter((a) => a.status === 'STAGED_PENDING_APPROVAL');
  }

  public getCommittedActions(): StagedAction[] {
    return this.getAllActions().filter((a) => a.status === 'COMMITTED');
  }

  public getRejectedActions(): StagedAction[] {
    return this.getAllActions().filter((a) => a.status === 'REJECTED');
  }

  /**
   * Sums potential monetary impact of all staged actions
   */
  public getMonetarySummary(): {
    totalPending: number;
    totalCommitted: number;
    totalRejected: number;
  } {
    let totalPending = 0;
    let totalCommitted = 0;
    let totalRejected = 0;

    for (const action of this.stagedActions.values()) {
      if (action.status === 'STAGED_PENDING_APPROVAL') totalPending += action.monetaryImpact;
      if (action.status === 'COMMITTED') totalCommitted += action.monetaryImpact;
      if (action.status === 'REJECTED') totalRejected += action.monetaryImpact;
    }

    return { totalPending, totalCommitted, totalRejected };
  }

  private generateDiffSummary(currentVal: string | number, proposedVal: string | number): string {
    const c = typeof currentVal === 'number' ? `£${currentVal.toLocaleString()}` : String(currentVal);
    const p = typeof proposedVal === 'number' ? `£${proposedVal.toLocaleString()}` : String(proposedVal);
    return `[CURRENT: ${c}] ➔ [PROPOSED: ${p}]`;
  }
}
