import { IssueStatus } from '../types';

/**
 * Directed Graph mapping valid workflow transitions:
 * 'TODO' -> 'IN_PROGRESS'
 * 'IN_PROGRESS' -> 'TODO' | 'IN_QA'
 * 'IN_QA' -> 'IN_PROGRESS' | 'DONE'
 * 'DONE' -> Terminal state (no transitions allowed out)
 */
export const WORKFLOW_GRAPH: Record<IssueStatus, IssueStatus[]> = {
  TODO: ['IN_PROGRESS'],
  IN_PROGRESS: ['TODO', 'IN_QA'],
  IN_QA: ['IN_PROGRESS', 'DONE'],
  DONE: [], // Terminal State
};

/**
 * Custom algorithmic exception class designed to mimic
 * Python's native exception logs with standard stack traces.
 */
export class WorkflowStateViolationException extends Error {
  public fromState: string;
  public toState: string;
  public issueId: string;
  public timestamp: number;
  public traceback: string;

  constructor(issueId: string, fromState: string, toState: string) {
    const msg = `CRITICAL STATE MACHINE VIOLATION: Transition from '${fromState}' to '${toState}' is not permitted in this directed graph topology for Issue '${issueId}'.`;
    super(msg);
    this.name = 'WorkflowStateViolationException';
    this.fromState = fromState;
    this.toState = toState;
    this.issueId = issueId;
    this.timestamp = Date.now();
    this.traceback = this.generateTraceback();
  }

  private generateTraceback(): string {
    return `Traceback (most recent call last):
  File "app.py", line 184, in transition_state
    workflow.validate_transition(issue_id, current_state, target_state)
  File "sys_core/workflow.py", line 72, in validate_transition
    raise WorkflowStateViolationException(issue_id, from_state, to_state)
sys_core.exceptions.WorkflowStateViolationException: Critical topological validation failed.
  Requested path: ${this.fromState} ===✖===> ${this.toState}
  Topological Constraints Enforced:
    - TODO          -> ['IN_PROGRESS']
    - IN_PROGRESS   -> ['TODO', 'IN_QA']
    - IN_QA         -> ['IN_PROGRESS', 'DONE']
    - DONE          -> (Terminal Node, Immutable)
  Current Issue State Ledger: State '${this.fromState}' is fully sealed.
  Incident recorded at UTC: ${new Date(this.timestamp).toISOString()}`;
  }
}

/**
 * Validates state transitions using our Directed Graph rules.
 * Throws a WorkflowStateViolationException if the transition violates the graph rules.
 */
export function validateStateTransition(
  issueId: string,
  from: IssueStatus | 'BACKLOG',
  to: IssueStatus | 'BACKLOG'
): void {
  // 1. Same state transition is a no-op / invalid
  if (from === to) {
    throw new WorkflowStateViolationException(issueId, from, to);
  }

  // 2. Dispatch from backlog to TODO is valid
  if (from === 'BACKLOG') {
    if (to === 'TODO') {
      return; // Allowed dispatch path
    } else {
      throw new WorkflowStateViolationException(issueId, from, to);
    }
  }

  // 3. Backlog is not a target state for already-assigned issues
  if (to === 'BACKLOG') {
    throw new WorkflowStateViolationException(issueId, from, to);
  }

  // 4. Validate graph transitions
  const allowedTargets = WORKFLOW_GRAPH[from as IssueStatus];
  if (!allowedTargets || !allowedTargets.includes(to as IssueStatus)) {
    throw new WorkflowStateViolationException(issueId, from, to);
  }
}
