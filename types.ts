export type IssueStatus = 'TODO' | 'IN_PROGRESS' | 'IN_QA' | 'DONE';

export interface Issue {
  id: string;
  title: string;
  priority: number; // 1 to 100
  creator: string;
  assignee: string | null;
  status: IssueStatus | 'BACKLOG'; // BACKLOG indicates it is still inside the Max-Heap
  createdAt: number;
}

export interface AuditLog {
  id: string;
  issueId: string;
  timestamp: number;
  actor: string;
  eventType: 'CREATION' | 'DISPATCH' | 'STATE_TRANSITION' | 'SYSTEM_REJECT' | 'RESET';
  oldState: IssueStatus | 'BACKLOG' | null;
  newState: IssueStatus | 'BACKLOG';
  description: string;
  traceback?: string; // For simulation of algorithmic exceptions
}

export interface Engineer {
  id: string;
  name: string;
  avatar: string;
  specialty: string;
}

export interface WorkflowTransition {
  from: IssueStatus;
  to: IssueStatus[];
}
