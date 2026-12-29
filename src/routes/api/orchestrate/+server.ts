import { json, type RequestHandler } from '@sveltejs/kit';
import { SupervisoryAgent } from '$lib/orchestrator/supervisory-agent';
import { NodeCaseDataLoader } from '$lib/parsers/node-loader';

// In-memory persistent supervisor instance for the active session
let activeSupervisor: SupervisoryAgent | null = null;

function getSupervisor(): SupervisoryAgent {
  if (!activeSupervisor) {
    const rawData = NodeCaseDataLoader.loadFromDirectory('case_data');
    activeSupervisor = new SupervisoryAgent(rawData);
  }
  return activeSupervisor;
}

export const GET: RequestHandler = async () => {
  const supervisor = getSupervisor();
  const run = supervisor.getRun();
  const sandboxActions = supervisor.getSandbox().getAllActions();
  const checkpoints = supervisor.getCheckpointManager().listCheckpoints();

  return json({
    run,
    sandboxActions,
    checkpoints,
    monetary: supervisor.getSandbox().getMonetarySummary()
  });
};

export const POST: RequestHandler = async ({ request }) => {
  let body: Record<string, unknown> = {};
  try {
    const text = await request.text();
    if (text && text.trim().length > 0) {
      body = JSON.parse(text);
    }
  } catch {
    body = {};
  }
  const action = (body.action as string) || 'run';

  let supervisor = getSupervisor();

  try {
    if (action === 'reset') {
      activeSupervisor = null;
      supervisor = getSupervisor();
      return json({
        success: true,
        message: 'Supervisory Swarm re-initialized to initial state.',
        run: supervisor.getRun()
      });
    }

    if (action === 'start_process') {
      const run = await supervisor.startProcess();
      return json({
        success: true,
        message: 'Supervisory process started. Hard-paused at Milestone 1: Planning Gate.',
        run,
        sandboxActions: supervisor.getSandbox().getAllActions(),
        checkpoints: supervisor.getCheckpointManager().listCheckpoints()
      });
    }

    if (action === 'advance') {
      const operator = (body.operator as string) || 'Licensed Insolvency Practitioner';
      const notes = (body.notes as string) || undefined;
      const run = await supervisor.advancePipeline(operator, notes);
      return json({
        success: true,
        message: 'Pipeline advanced to next milestone stage.',
        run,
        sandboxActions: supervisor.getSandbox().getAllActions(),
        checkpoints: supervisor.getCheckpointManager().listCheckpoints()
      });
    }

    if (action === 'approve_plan') {
      const operator = (body.operator as string) || 'Licensed Insolvency Practitioner';
      const notes = (body.notes as string) || 'Approved after deliberative human review';
      const approvedPlan = supervisor.approveExecutionPlan(operator, notes);
      return json({
        success: true,
        message: 'Execution plan approved. Hard execution lock released. DAG scheduler unlocked.',
        plan: approvedPlan,
        run: supervisor.getRun()
      });
    }

    if (action === 'run') {
      const run = await supervisor.executeFullPipeline();
      return json({
        success: true,
        message: 'Multi-agent pipeline executed to completion.',
        run,
        sandboxActions: supervisor.getSandbox().getAllActions(),
        checkpoints: supervisor.getCheckpointManager().listCheckpoints()
      });
    }

    if (action === 'step') {
      let nodeId = body.nodeId as string;
      if (!nodeId || nodeId === 'next') {
        const pending = supervisor.getRun().nodes.find((n) => n.status === 'PENDING');
        if (!pending) {
          // If all nodes completed, commit any pending staged actions in sandbox
          if (supervisor.getSandbox().getPendingActions().length > 0) {
            supervisor.approveAllStagedActions('Bulk approved at pipeline completion');
            const run = supervisor.getRun();
            run.status = 'COMPLETED';
            run.planGateStatus = 'COMPLETED';
            return json({
              success: true,
              completed: true,
              message: 'All quarantined recovery proposals committed to case records.',
              run,
              sandboxActions: supervisor.getSandbox().getAllActions()
            });
          }
          return json({
            success: true,
            completed: true,
            message: 'All nodes have completed execution.',
            run: supervisor.getRun(),
            sandboxActions: supervisor.getSandbox().getAllActions()
          });
        }
        nodeId = pending.id;
      }
      const stepResult = await supervisor.executeStep(nodeId);
      return json({
        success: stepResult.success,
        node: stepResult.node,
        run: supervisor.getRun(),
        sandboxActions: supervisor.getSandbox().getAllActions()
      });
    }

    if (action === 'resume') {
      const checkpointId = body.checkpointId as string;
      const manualOverrides = (body.manualOverrides as Record<string, unknown>) || {};
      if (!checkpointId) return json({ error: 'checkpointId is required for resume.' }, { status: 400 });
      const run = await supervisor.resumeFromCheckpoint(checkpointId, manualOverrides);
      return json({
        success: true,
        message: `Successfully resumed from checkpoint ${checkpointId}.`,
        run,
        sandboxActions: supervisor.getSandbox().getAllActions(),
        checkpoints: supervisor.getCheckpointManager().listCheckpoints()
      });
    }

    if (action === 'commit_action') {
      const actionId = body.actionId as string;
      const notes = body.notes as string | undefined;
      supervisor.approveStagedAction(actionId, notes);
      return json({
        success: true,
        message: `Staged action ${actionId} approved and committed to production case records.`,
        run: supervisor.getRun(),
        sandboxActions: supervisor.getSandbox().getAllActions()
      });
    }

    if (action === 'reject_action') {
      const actionId = body.actionId as string;
      const notes = body.notes as string | undefined;
      supervisor.rejectStagedAction(actionId, notes);
      return json({
        success: true,
        message: `Staged action ${actionId} rejected by Insolvency Practitioner.`,
        run: supervisor.getRun(),
        sandboxActions: supervisor.getSandbox().getAllActions()
      });
    }

    if (action === 'commit_all') {
      const notes = body.notes as string | undefined;
      supervisor.approveAllStagedActions(notes);
      return json({
        success: true,
        message: 'All quarantined staged actions approved and committed.',
        run: supervisor.getRun(),
        sandboxActions: supervisor.getSandbox().getAllActions()
      });
    }

    return json({ error: `Unknown action: ${action}` }, { status: 400 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return json({ success: false, error: message }, { status: 500 });
  }
};
