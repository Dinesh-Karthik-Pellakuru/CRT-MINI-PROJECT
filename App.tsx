import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  ArrowRight, 
  Shuffle, 
  User, 
  CheckSquare, 
  Layers, 
  AlertCircle, 
  Trash2, 
  History, 
  UserCheck, 
  Trello, 
  Database, 
  Search, 
  Activity, 
  FileText, 
  Sparkles,
  Info,
  RefreshCw,
  AlertTriangle,
  Flame,
  CheckCircle2,
  Clock,
  Briefcase
} from 'lucide-react';

import { Issue, IssueStatus, AuditLog, Engineer } from './types';
import { MaxHeap } from './utils/heap';
import { validateStateTransition, WorkflowStateViolationException } from './utils/workflow';
import HeapVisualizer from './components/HeapVisualizer';
import StateViolationAlert from './components/StateViolationAlert';

// Pre-configured Engineers
const ENGINEERS: Engineer[] = [
  { id: 'eng-1', name: 'Alice Vance', avatar: 'AV', specialty: 'Distributed Systems' },
  { id: 'eng-2', name: 'Bob Miller', avatar: 'BM', specialty: 'Database Reliability' },
  { id: 'eng-3', name: 'Charlie Zhang', avatar: 'CZ', specialty: 'Workflow QA & Dev' },
  { id: 'eng-4', name: 'Diana Prince', avatar: 'DP', specialty: 'Kernel Security' },
  { id: 'eng-5', name: 'Ethan Hunt', avatar: 'EH', specialty: 'SRE & Operations' },
];

// Seed/Initial Issues
const INITIAL_ISSUES: Issue[] = [
  { id: 'SYS-101', title: 'Memory leak in socket dispatcher ring', priority: 95, creator: 'Alice Vance', assignee: null, status: 'BACKLOG', createdAt: Date.now() - 3600000 * 5 },
  { id: 'NET-102', title: 'Intermittent packet drop in load balancer proxy', priority: 78, creator: 'Ethan Hunt', assignee: null, status: 'BACKLOG', createdAt: Date.now() - 3600000 * 4 },
  { id: 'DB-103', title: 'Query planner fallback on un-indexed foreign key', priority: 45, creator: 'Bob Miller', assignee: null, status: 'BACKLOG', createdAt: Date.now() - 3600000 * 3 },
  { id: 'UI-104', title: 'Redundant state re-renders on pipeline visualizer', priority: 20, creator: 'Charlie Zhang', assignee: null, status: 'BACKLOG', createdAt: Date.now() - 3600000 * 2 },
  { id: 'SEC-105', title: 'Buffer overflow in legacy audit log compiler', priority: 88, creator: 'Diana Prince', assignee: 'Diana Prince', status: 'IN_PROGRESS', createdAt: Date.now() - 3600000 * 10 },
  { id: 'QA-106', title: 'Automate smoke tests on heap dispatcher', priority: 52, creator: 'Charlie Zhang', assignee: 'Charlie Zhang', status: 'IN_QA', createdAt: Date.now() - 3600000 * 8 },
  { id: 'SYS-107', title: 'Configure multi-region container replication', priority: 65, creator: 'Alice Vance', assignee: 'Alice Vance', status: 'DONE', createdAt: Date.now() - 3600000 * 12 },
];

// Seed/Initial Audit Logs
const INITIAL_LOGS: AuditLog[] = [
  { id: 'log-1', issueId: 'SYS-107', timestamp: Date.now() - 3600000 * 12, actor: 'Alice Vance', eventType: 'CREATION', oldState: null, newState: 'BACKLOG', description: 'Issue SYS-107 registered in system backlog.' },
  { id: 'log-2', issueId: 'SYS-107', timestamp: Date.now() - 3600000 * 11.5, actor: 'Alice Vance', eventType: 'DISPATCH', oldState: 'BACKLOG', newState: 'TODO', description: 'SYS-107 extracted from max-heap and dispatched to Alice Vance.' },
  { id: 'log-3', issueId: 'SYS-107', timestamp: Date.now() - 3600000 * 11, actor: 'Alice Vance', eventType: 'STATE_TRANSITION', oldState: 'TODO', newState: 'IN_PROGRESS', description: 'SYS-107 transitioned from TODO to IN_PROGRESS.' },
  { id: 'log-4', issueId: 'SYS-107', timestamp: Date.now() - 3600000 * 10.5, actor: 'Alice Vance', eventType: 'STATE_TRANSITION', oldState: 'IN_PROGRESS', newState: 'IN_QA', description: 'SYS-107 transitioned from IN_PROGRESS to IN_QA.' },
  { id: 'log-5', issueId: 'SYS-107', timestamp: Date.now() - 3600000 * 10, actor: 'Alice Vance', eventType: 'STATE_TRANSITION', oldState: 'IN_QA', newState: 'DONE', description: 'SYS-107 completed and validated. Marked as DONE.' },
  { id: 'log-6', issueId: 'SEC-105', timestamp: Date.now() - 3600000 * 10, actor: 'Diana Prince', eventType: 'CREATION', oldState: null, newState: 'BACKLOG', description: 'Issue SEC-105 registered in system backlog.' },
  { id: 'log-7', issueId: 'SEC-105', timestamp: Date.now() - 3600000 * 9.5, actor: 'Diana Prince', eventType: 'DISPATCH', oldState: 'BACKLOG', newState: 'TODO', description: 'SEC-105 extracted from max-heap and dispatched to Diana Prince.' },
  { id: 'log-8', issueId: 'SEC-105', timestamp: Date.now() - 3600000 * 9, actor: 'Diana Prince', eventType: 'STATE_TRANSITION', oldState: 'TODO', newState: 'IN_PROGRESS', description: 'SEC-105 transitioned from TODO to IN_PROGRESS.' },
  { id: 'log-9', issueId: 'QA-106', timestamp: Date.now() - 3600000 * 8, actor: 'Charlie Zhang', eventType: 'CREATION', oldState: null, newState: 'BACKLOG', description: 'Issue QA-106 registered in system backlog.' },
  { id: 'log-10', issueId: 'QA-106', timestamp: Date.now() - 3600000 * 7.5, actor: 'Charlie Zhang', eventType: 'DISPATCH', oldState: 'BACKLOG', newState: 'TODO', description: 'QA-106 extracted from max-heap and dispatched to Charlie Zhang.' },
  { id: 'log-11', issueId: 'QA-106', timestamp: Date.now() - 3600000 * 7, actor: 'Charlie Zhang', eventType: 'STATE_TRANSITION', oldState: 'TODO', newState: 'IN_PROGRESS', description: 'QA-106 transitioned from TODO to IN_PROGRESS.' },
  { id: 'log-12', issueId: 'QA-106', timestamp: Date.now() - 3600000 * 6, actor: 'Charlie Zhang', eventType: 'STATE_TRANSITION', oldState: 'IN_PROGRESS', newState: 'IN_QA', description: 'QA-106 transitioned from IN_PROGRESS to IN_QA.' },
];

export default function App() {
  // Global States (synchronized to localStorage)
  const [issues, setIssues] = useState<Issue[]>(() => {
    const saved = localStorage.getItem('tracker_issues');
    return saved ? JSON.parse(saved) : INITIAL_ISSUES;
  });

  const [logs, setLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('tracker_logs');
    return saved ? JSON.parse(saved) : INITIAL_LOGS;
  });

  // State Exception
  const [activeException, setActiveException] = useState<WorkflowStateViolationException | null>(null);

  // Form states (Ingestion)
  const [newId, setNewId] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<number>(50);
  const [newCreator, setNewCreator] = useState(ENGINEERS[0].name);
  const [formError, setFormError] = useState<string | null>(null);

  // Dispatcher states
  const [selectedDispatcherEng, setSelectedDispatcherEng] = useState(ENGINEERS[0].name);

  // State Machine Controller states
  const [controllerIssueId, setControllerIssueId] = useState('');
  const [controllerTargetState, setControllerTargetState] = useState<IssueStatus | 'BACKLOG'>('IN_PROGRESS');

  // Audit Ledger filters
  const [ledgerSearchId, setLedgerSearchId] = useState('');
  const [ledgerTypeFilter, setLedgerTypeFilter] = useState<string>('ALL');

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('tracker_issues', JSON.stringify(issues));
  }, [issues]);

  useEffect(() => {
    localStorage.setItem('tracker_logs', JSON.stringify(logs));
  }, [logs]);

  // Set default issue for controller on load or issues change
  useEffect(() => {
    const nonBacklogIssues = issues.filter(i => i.status !== 'BACKLOG');
    if (nonBacklogIssues.length > 0 && !controllerIssueId) {
      setControllerIssueId(nonBacklogIssues[0].id);
    }
  }, [issues, controllerIssueId]);

  // Build Binary Max-Heap from issues with status 'BACKLOG'
  const heap = useMemo(() => {
    const backlogIssues = issues.filter(i => i.status === 'BACKLOG');
    return new MaxHeap(backlogIssues);
  }, [issues]);

  const heapArray = useMemo(() => {
    return heap.toArray();
  }, [heap]);

  // Key performance indicators (KPIs)
  const kpiTotal = issues.length;
  const kpiBacklog = heapArray.length;
  const kpiWIP = issues.filter(i => i.status === 'IN_PROGRESS' || i.status === 'IN_QA').length;
  const kpiCompleted = issues.filter(i => i.status === 'DONE').length;

  // Ingestion: Random ID generator
  const generateRandomId = () => {
    const prefixes = ['SYS', 'NET', 'DB', 'SEC', 'CORE', 'QA'];
    const randPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const randNum = Math.floor(100 + Math.random() * 900); // 100 to 999
    const generated = `${randPrefix}-${randNum}`;
    setNewId(generated);
    setFormError(null);
  };

  // Action: Ingest Issue into Backlog Max-Heap
  const handleIngest = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newId.trim()) {
      setFormError('Exception: Unique ID Code is required.');
      return;
    }
    if (!newTitle.trim()) {
      setFormError('Exception: Title string is required.');
      return;
    }

    const formattedId = newId.trim().toUpperCase();

    // Check for unique constraint violation
    if (issues.some(item => item.id.toUpperCase() === formattedId)) {
      setFormError(`DUPLICATE KEY EXCEPTION: Issue ID Code "${formattedId}" already exists in global state tracking maps. Duplicate task exceptions are caught and suppressed via ingestion safety hooks.`);
      return;
    }

    const newIssue: Issue = {
      id: formattedId,
      title: newTitle.trim(),
      priority: Number(newPriority),
      creator: newCreator,
      assignee: null,
      status: 'BACKLOG',
      createdAt: Date.now(),
    };

    // Update state
    setIssues(prev => [...prev, newIssue]);

    // Append Audit log
    const newLog: AuditLog = {
      id: `log-ingest-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      issueId: formattedId,
      timestamp: Date.now(),
      actor: newCreator,
      eventType: 'CREATION',
      oldState: null,
      newState: 'BACKLOG',
      description: `Ingested issue [${formattedId}] into binary max-heap backlog. Priority = ${newPriority}. Creator = ${newCreator}.`,
    };
    setLogs(prev => [newLog, ...prev]);

    // Reset Form
    setNewId('');
    setNewTitle('');
    setNewPriority(50);
    setFormError(null);
  };

  // Action: Dispatch Top task from Max-Heap (Greedy pop)
  const handleDispatch = () => {
    // We clone current backlog issues to extract max
    const backlogIssues = issues.filter(i => i.status === 'BACKLOG');
    if (backlogIssues.length === 0) return;

    const tempHeap = new MaxHeap(backlogIssues);
    const topIssue = tempHeap.extractMax();

    if (!topIssue) return;

    // Mutate the matched issue inside the overall list
    setIssues(prev => prev.map(issue => {
      if (issue.id === topIssue.id) {
        return {
          ...issue,
          status: 'TODO',
          assignee: selectedDispatcherEng,
        };
      }
      return issue;
    }));

    // Register Log
    const newLog: AuditLog = {
      id: `log-dispatch-${Date.now()}`,
      issueId: topIssue.id,
      timestamp: Date.now(),
      actor: 'SYS_SCHEDULER',
      eventType: 'DISPATCH',
      oldState: 'BACKLOG',
      newState: 'TODO',
      description: `Greedy Scheduler dispatched issue [${topIssue.id}] (Root Priority: ${topIssue.priority}) from Max-Heap backlog. Assigned to engineer: ${selectedDispatcherEng}.`,
    };
    setLogs(prev => [newLog, ...prev]);
  };

  // Action: State Transition via Controller or shortcuts
  const handleTransition = (issueId: string, target: IssueStatus | 'BACKLOG') => {
    const issue = issues.find(i => i.id === issueId);
    if (!issue) return;

    const currentStatus = issue.status;

    try {
      // Validate transition via state-machine rules
      validateStateTransition(issue.id, currentStatus, target);

      // Transition is valid - update status
      setIssues(prev => prev.map(item => {
        if (item.id === issueId) {
          return {
            ...item,
            status: target as IssueStatus,
            // If transition back to BACKLOG was somehow passed, clear assignee, but validateStateTransition rejects to BACKLOG natively
            assignee: target === 'BACKLOG' ? null : item.assignee,
          };
        }
        return item;
      }));

      // Log transition
      const newLog: AuditLog = {
        id: `log-transition-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        issueId: issue.id,
        timestamp: Date.now(),
        actor: issue.assignee || 'SYS_CONTROLLER',
        eventType: 'STATE_TRANSITION',
        oldState: currentStatus,
        newState: target,
        description: `Successfully transitioned issue [${issue.id}] from '${currentStatus}' to '${target}'.`,
      };
      setLogs(prev => [newLog, ...prev]);

    } catch (error) {
      if (error instanceof WorkflowStateViolationException) {
        // Intercept exception to show graphical stack trace dialog
        setActiveException(error);

        // Still record the rejected attempt in the ledger as a system warning
        const newLog: AuditLog = {
          id: `log-error-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          issueId: issue.id,
          timestamp: Date.now(),
          actor: 'SYS_INTEGRITY_SHIELD',
          eventType: 'SYSTEM_REJECT',
          oldState: currentStatus,
          newState: currentStatus, // no change
          description: `BLOCKED ILLEGAL TRANSITION: Transition from '${currentStatus}' to '${target}' failed directed graph topology rules.`,
          traceback: error.traceback,
        };
        setLogs(prev => [newLog, ...prev]);
      } else {
        console.error(error);
      }
    }
  };

  // Reset entire simulation
  const handleResetSystem = () => {
    if (window.confirm('CRITICAL ACTION: Reset the state tracking database and re-seed defaults?')) {
      setIssues(INITIAL_ISSUES);
      setLogs(INITIAL_LOGS);
      setNewId('');
      setNewTitle('');
      setFormError(null);
      setControllerIssueId('');
      // Log event
      const newLog: AuditLog = {
        id: `log-reset-${Date.now()}`,
        issueId: 'SYSTEM',
        timestamp: Date.now(),
        actor: 'ADMIN_SYS',
        eventType: 'RESET',
        oldState: null,
        newState: 'BACKLOG',
        description: 'System state matrices fully flushed and re-seeded with factory default topology.',
      };
      setLogs(prev => [newLog, ...prev]);
    }
  };

  // Filtered logs for split ledger view
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = log.issueId.toLowerCase().includes(ledgerSearchId.toLowerCase()) || 
                            log.description.toLowerCase().includes(ledgerSearchId.toLowerCase());
      const matchesType = ledgerTypeFilter === 'ALL' || log.eventType === ledgerTypeFilter;
      return matchesSearch && matchesType;
    });
  }, [logs, ledgerSearchId, ledgerTypeFilter]);

  // Priority color categorizer
  const getPriorityBadgeColor = (p: number) => {
    if (p >= 81) return 'bg-red-500/10 text-red-400 border-red-500/25';
    if (p >= 61) return 'bg-amber-500/10 text-amber-400 border-amber-500/25';
    if (p >= 31) return 'bg-blue-500/10 text-blue-400 border-blue-500/25';
    return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25';
  };

  const getPriorityText = (p: number) => {
    if (p >= 81) return 'CRITICAL';
    if (p >= 61) return 'HIGH';
    if (p >= 31) return 'MEDIUM';
    return 'LOW';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col antialiased">
      {/* Top Professional Header Bar */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-lg shadow-md shadow-indigo-500/10 border border-indigo-400/20">
            <Trello className="w-5 h-5 text-indigo-100" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-display tracking-tight flex items-center gap-2">
              Interactive Issue Tracker
              <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-mono px-2 py-0.5 rounded">
                v1.2 // Max-Heap Scheduler
              </span>
            </h1>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              Principal Systems Control & Directed Workflow Graph Topology Visualizer
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-stretch sm:self-auto">
          <button
            onClick={handleResetSystem}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-bold text-slate-400 hover:text-red-400 bg-slate-900/60 hover:bg-red-500/10 border border-slate-800 hover:border-red-500/30 rounded-lg transition-all"
            title="Flush database & logs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            RESET SESSION STATE
          </button>
        </div>
      </header>

      {/* Main Multi-Column Layout */}
      <main className="flex-1 p-5 lg:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 max-w-7xl mx-auto w-full">
        
        {/* LEFT & CENTER SECTIONS (Span 9) */}
        <div className="xl:col-span-9 flex flex-col gap-6">

          {/* KPI Analytics HUD Matrix */}
          <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Total Registry</p>
                <p className="text-2xl font-bold font-display text-slate-100 mt-1">{kpiTotal}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Database className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono text-amber-400 uppercase tracking-wider">Backlog Volume (Heap)</p>
                <p className="text-2xl font-bold font-display text-amber-400 mt-1">{kpiBacklog}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Layers className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">Active WIP</p>
                <p className="text-2xl font-bold font-display text-blue-400 mt-1">{kpiWIP}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <Activity className="w-5 h-5 animate-pulse" />
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">Completed Items</p>
                <p className="text-2xl font-bold font-display text-emerald-400 mt-1">{kpiCompleted}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <CheckSquare className="w-5 h-5" />
              </div>
            </div>
          </section>

          {/* Operations Center (3 Columns) */}
          <section className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 shadow-xl grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            
            {/* Column 1: Backlog Ingestion form */}
            <div className="flex flex-col border-b md:border-b-0 md:border-r border-slate-800 pb-6 md:pb-0 md:pr-6">
              <h3 className="text-xs font-bold font-mono tracking-wider text-indigo-400 uppercase mb-3 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                1. Backlog Ingestor
              </h3>
              
              <form onSubmit={handleIngest} className="space-y-3.5 flex-1 flex flex-col">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">
                    Issue ID Code
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="e.g., KERN-404"
                      value={newId}
                      onChange={e => { setNewId(e.target.value); setFormError(null); }}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono uppercase"
                    />
                    <button
                      type="button"
                      onClick={generateRandomId}
                      className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-750 text-indigo-300 hover:text-indigo-200 rounded-lg border border-slate-700/60 text-xs flex items-center gap-1 font-mono transition-colors"
                      title="Auto-generate a non-colliding issue code"
                    >
                      <Shuffle className="w-3 h-3" />
                      Gen
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">
                    Title / Description
                  </label>
                  <input
                    type="text"
                    placeholder="Describe the system anomaly"
                    value={newTitle}
                    onChange={e => { setNewTitle(e.target.value); setFormError(null); }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] font-mono text-slate-400 uppercase">
                      Priority Weight
                    </label>
                    <span className="text-[10px] font-mono font-bold text-indigo-400">
                      {newPriority} / 100
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={newPriority}
                    onChange={e => setNewPriority(Number(e.target.value))}
                    className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                  <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-1">
                    <span>1 (Low)</span>
                    <span className="text-indigo-400 font-bold">
                      {getPriorityText(newPriority)}
                    </span>
                    <span>100 (Critical)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">
                    Creator Engineer
                  </label>
                  <select
                    value={newCreator}
                    onChange={e => setNewCreator(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 font-mono"
                  >
                    {ENGINEERS.map(eng => (
                      <option key={eng.id} value={eng.name}>
                        {eng.name} ({eng.avatar})
                      </option>
                    ))}
                  </select>
                </div>

                {formError && (
                  <div className="p-2 bg-red-950/20 border border-red-500/20 text-red-400 text-[10px] rounded-lg font-mono flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="pt-2 mt-auto">
                  <button
                    type="submit"
                    className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/10 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Ingest to Backlog
                  </button>
                </div>
              </form>
            </div>

            {/* Column 2: Greedy Task Dispatcher */}
            <div className="flex flex-col border-b md:border-b-0 md:border-r border-slate-800 pb-6 md:pb-0 md:px-6">
              <h3 className="text-xs font-bold font-mono tracking-wider text-amber-400 uppercase mb-3 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                2. Greedy Task Dispatcher
              </h3>

              <div className="flex flex-col flex-1">
                <div className="p-3 bg-slate-950/80 border border-slate-850 rounded-xl space-y-3 mb-4">
                  <div className="flex justify-between items-center text-[11px] font-mono">
                    <span className="text-slate-400">Backlog Heap Root:</span>
                    {heapArray.length > 0 ? (
                      <span className="font-bold text-amber-400 bg-amber-400/5 border border-amber-400/25 px-1.5 py-0.2 rounded">
                        {heapArray[0].id}
                      </span>
                    ) : (
                      <span className="text-slate-600">NULL</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center text-[11px] font-mono">
                    <span className="text-slate-400">Peak Weight Score:</span>
                    {heapArray.length > 0 ? (
                      <span className="font-bold text-indigo-400">
                        {heapArray[0].priority} / 100
                      </span>
                    ) : (
                      <span className="text-slate-600">0</span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 leading-relaxed font-sans">
                    The greedy scheduler dispatches the absolute root node in <code className="text-indigo-400 bg-slate-900 px-1 py-0.2 rounded">O(1)</code> time, guaranteeing the highest priority issue is assigned first.
                  </p>
                </div>

                <div className="space-y-4 mt-auto">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">
                      Choose Assignee
                    </label>
                    <select
                      value={selectedDispatcherEng}
                      onChange={e => setSelectedDispatcherEng(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-amber-500 font-mono"
                    >
                      {ENGINEERS.map(eng => (
                        <option key={eng.id} value={eng.name}>
                          {eng.name} ({eng.specialty})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={handleDispatch}
                    disabled={heapArray.length === 0}
                    className={`w-full py-2 font-mono text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      heapArray.length > 0
                        ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/10'
                        : 'bg-slate-800 text-slate-500 border border-slate-850 cursor-not-allowed'
                    }`}
                  >
                    <UserCheck className="w-4 h-4" />
                    Dispatch Max-Heap Root
                  </button>
                  {heapArray.length === 0 && (
                    <p className="text-[9px] text-slate-500 text-center font-mono mt-1">
                      Queue locked. Ingest items to enable.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Column 3: State Machine Controller */}
            <div className="flex flex-col md:pl-6">
              <h3 className="text-xs font-bold font-mono tracking-wider text-emerald-400 uppercase mb-3 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                3. Topological Controller
              </h3>

              <div className="flex flex-col flex-1 justify-between">
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">
                      Active Issue
                    </label>
                    <select
                      value={controllerIssueId}
                      onChange={e => setControllerIssueId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 font-mono"
                    >
                      {issues.filter(i => i.status !== 'BACKLOG').length === 0 ? (
                        <option value="">(No active dispatched issues)</option>
                      ) : (
                        issues.filter(i => i.status !== 'BACKLOG').map(issue => (
                          <option key={issue.id} value={issue.id}>
                            {issue.id} — {issue.title.substring(0, 24)}...
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  {controllerIssueId && (
                    <div className="bg-slate-950/80 p-3 border border-slate-850 rounded-xl space-y-2 text-[11px] font-mono">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Current Status:</span>
                        <span className={`font-bold uppercase px-1.5 py-0.2 rounded ${
                          issues.find(i => i.id === controllerIssueId)?.status === 'DONE'
                            ? 'text-emerald-400 bg-emerald-400/5'
                            : issues.find(i => i.id === controllerIssueId)?.status === 'IN_QA'
                            ? 'text-amber-400 bg-amber-400/5'
                            : 'text-indigo-400 bg-indigo-400/5'
                        }`}>
                          {issues.find(i => i.id === controllerIssueId)?.status}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Assignee:</span>
                        <span className="text-slate-200">
                          {issues.find(i => i.id === controllerIssueId)?.assignee ?? 'Unassigned'}
                        </span>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">
                      Target State Adjust
                    </label>
                    <select
                      value={controllerTargetState}
                      onChange={e => setControllerTargetState(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 font-mono"
                    >
                      <option value="BACKLOG">BACKLOG (Unassigned Heap)</option>
                      <option value="TODO">TODO</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="IN_QA">IN_QA</option>
                      <option value="DONE">DONE (Terminal)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 mt-auto">
                  <button
                    onClick={() => controllerIssueId && handleTransition(controllerIssueId, controllerTargetState)}
                    disabled={!controllerIssueId}
                    className={`w-full py-1.5 font-mono text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      controllerIssueId
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/10'
                        : 'bg-slate-800 text-slate-500 border border-slate-850 cursor-not-allowed'
                    }`}
                  >
                    <ArrowRight className="w-4 h-4" />
                    Transition State
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Heap Visualizer Section */}
          <section>
            <HeapVisualizer heapArray={heapArray} />
          </section>

          {/* Kanban Board Pipelines */}
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-5 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Trello className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-semibold text-slate-200 font-display">
                  Visual Kanban Pipelines
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500">
                DRIVEN BY STRICT GRAPH TOPOLOGY
              </span>
            </div>

            {/* Kanban Columns */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              
              {/* Column Helper Renderer */}
              {(['TODO', 'IN_PROGRESS', 'IN_QA', 'DONE'] as IssueStatus[]).map(columnStatus => {
                const columnIssues = issues.filter(i => i.status === columnStatus);
                
                let colTitleColor = 'text-slate-400';
                let colBorderColor = 'border-slate-800';
                let colBg = 'bg-slate-950/20';

                if (columnStatus === 'TODO') {
                  colTitleColor = 'text-blue-400';
                  colBorderColor = 'border-blue-500/10';
                } else if (columnStatus === 'IN_PROGRESS') {
                  colTitleColor = 'text-indigo-400';
                  colBorderColor = 'border-indigo-500/10';
                } else if (columnStatus === 'IN_QA') {
                  colTitleColor = 'text-amber-400';
                  colBorderColor = 'border-amber-500/10';
                } else if (columnStatus === 'DONE') {
                  colTitleColor = 'text-emerald-400';
                  colBorderColor = 'border-emerald-500/10';
                }

                return (
                  <div key={columnStatus} className={`flex flex-col rounded-xl border ${colBorderColor} ${colBg} p-3 min-h-[350px]`}>
                    
                    {/* Header */}
                    <div className="flex justify-between items-center mb-3">
                      <span className={`text-xs font-bold font-mono tracking-wider ${colTitleColor}`}>
                        {columnStatus}
                      </span>
                      <span className="text-[10px] font-mono bg-slate-900/80 px-2 py-0.5 border border-slate-800 text-slate-400 rounded-full">
                        {columnIssues.length}
                      </span>
                    </div>

                    {/* Column Content */}
                    <div className="flex-1 flex flex-col gap-3 overflow-y-auto max-h-[450px] scrollbar-none">
                      {columnIssues.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center border border-dashed border-slate-900 rounded-lg p-4 text-center">
                          <p className="text-[10px] font-mono text-slate-600 uppercase">
                            No Issues
                          </p>
                        </div>
                      ) : (
                        columnIssues.map(issue => (
                          <div 
                            key={issue.id}
                            className="bg-slate-900/90 border border-slate-800/80 rounded-lg p-3 hover:border-slate-700/80 hover:bg-slate-900 transition-all shadow-md group relative"
                          >
                            {/* Card Top */}
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[10px] font-mono font-bold text-slate-300">
                                {issue.id}
                              </span>
                              <span className={`text-[9px] font-mono px-1.5 py-0.2 border rounded-md ${getPriorityBadgeColor(issue.priority)}`}>
                                {issue.priority}
                              </span>
                            </div>

                            {/* Title */}
                            <h4 className="text-xs font-semibold text-slate-200 line-clamp-2 leading-relaxed mb-3 font-sans">
                              {issue.title}
                            </h4>

                            {/* Footer Metrics */}
                            <div className="border-t border-slate-850 pt-2 flex items-center justify-between text-[9px] font-mono text-slate-400">
                              <span className="flex items-center gap-1">
                                <User className="w-2.5 h-2.5 text-slate-500" />
                                {issue.assignee?.split(' ')[0] ?? 'N/A'}
                              </span>
                              <span className="text-slate-500">
                                {issue.creator.split(' ')[0]}
                              </span>
                            </div>

                            {/* Quick Directed Transition Controls on Hover */}
                            <div className="absolute inset-x-0 bottom-0 bg-slate-950/95 border-t border-slate-800 py-1.5 px-2 rounded-b-lg opacity-0 group-hover:opacity-100 transition-opacity flex justify-around items-center z-10">
                              <span className="text-[9px] font-mono text-slate-500">
                                Shift To:
                              </span>
                              {columnStatus !== 'TODO' && (
                                <button
                                  onClick={() => handleTransition(issue.id, 'TODO')}
                                  className="text-[9px] font-mono font-bold text-blue-400 hover:bg-blue-500/10 px-1 py-0.5 rounded cursor-pointer"
                                  title="Transition to TODO"
                                >
                                  TODO
                                </button>
                              )}
                              {columnStatus !== 'IN_PROGRESS' && (
                                <button
                                  onClick={() => handleTransition(issue.id, 'IN_PROGRESS')}
                                  className="text-[9px] font-mono font-bold text-indigo-400 hover:bg-indigo-500/10 px-1 py-0.5 rounded cursor-pointer"
                                  title="Transition to IN_PROGRESS"
                                >
                                  PROG
                                </button>
                              )}
                              {columnStatus !== 'IN_QA' && (
                                <button
                                  onClick={() => handleTransition(issue.id, 'IN_QA')}
                                  className="text-[9px] font-mono font-bold text-amber-400 hover:bg-amber-500/10 px-1 py-0.5 rounded cursor-pointer"
                                  title="Transition to IN_QA"
                                >
                                  QA
                                </button>
                              )}
                              {columnStatus !== 'DONE' && (
                                <button
                                  onClick={() => handleTransition(issue.id, 'DONE')}
                                  className="text-[9px] font-mono font-bold text-emerald-400 hover:bg-emerald-500/10 px-1 py-0.5 rounded cursor-pointer"
                                  title="Transition to DONE"
                                >
                                  DONE
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

        </div>

        {/* RIGHT SIDEBAR - TRANSACTION AUDIT LEDGER (Span 3) */}
        <section className="xl:col-span-3 flex flex-col bg-slate-900 border border-slate-800 rounded-xl shadow-xl overflow-hidden min-h-[550px] max-h-[1050px]">
          
          {/* Sidebar Header */}
          <div className="border-b border-slate-800 bg-slate-900/80 px-4 py-4 flex flex-col gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-400" />
              <h3 className="text-xs font-bold font-mono tracking-wider uppercase text-slate-200">
                Audit Transaction Ledger
              </h3>
            </div>
            <p className="text-[10px] text-slate-500 font-sans leading-relaxed">
              Real-time block audit logging of all scheduler mutations & validation exceptions.
            </p>
          </div>

          {/* Filtering Tools */}
          <div className="p-3 border-b border-slate-800 bg-slate-950/40 space-y-2 shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search Issue Code or text..."
                value={ledgerSearchId}
                onChange={e => setLedgerSearchId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-2.5 py-1 text-[11px] text-slate-300 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <select
              value={ledgerTypeFilter}
              onChange={e => setLedgerTypeFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-[11px] text-slate-300 focus:outline-none font-mono"
            >
              <option value="ALL">ALL TRANSACTION TYPES</option>
              <option value="CREATION">CREATION</option>
              <option value="DISPATCH">DISPATCH</option>
              <option value="STATE_TRANSITION">STATE_TRANSITION</option>
              <option value="SYSTEM_REJECT">REJECTS & EXCEPTIONS</option>
            </select>
          </div>

          {/* Logs Stack */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
            {filteredLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center text-slate-500">
                <FileText className="w-10 h-10 text-slate-850 stroke-[1.5] mb-2" />
                <p className="text-[10px] font-mono uppercase">
                  No Logs Located
                </p>
              </div>
            ) : (
              filteredLogs.map(log => {
                let badgeStyle = 'border-slate-800 bg-slate-950 text-slate-400';
                if (log.eventType === 'CREATION') badgeStyle = 'border-indigo-500/20 bg-indigo-500/5 text-indigo-400';
                else if (log.eventType === 'DISPATCH') badgeStyle = 'border-amber-500/20 bg-amber-500/5 text-amber-400';
                else if (log.eventType === 'STATE_TRANSITION') badgeStyle = 'border-emerald-500/20 bg-emerald-500/5 text-emerald-400';
                else if (log.eventType === 'SYSTEM_REJECT') badgeStyle = 'border-red-500/30 bg-red-500/10 text-red-400 font-bold';

                return (
                  <div 
                    key={log.id} 
                    className="border border-slate-850 bg-slate-950/40 p-3 rounded-lg flex flex-col gap-2 relative hover:border-slate-800 transition-colors"
                  >
                    <div className="flex items-center justify-between text-[9px] font-mono shrink-0">
                      <span className="text-slate-500">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                      <span className={`text-[8px] font-bold px-1.5 py-0.2 border rounded-md uppercase tracking-wider ${badgeStyle}`}>
                        {log.eventType}
                      </span>
                    </div>

                    <div className="text-[11px] leading-relaxed text-slate-300">
                      {log.description}
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-900 pt-1.5 mt-1 text-[9px] font-mono text-slate-500 shrink-0">
                      <span>Actor: {log.actor}</span>
                      <span>ID: {log.issueId}</span>
                    </div>

                    {/* Expandable Traceback button for Exceptions */}
                    {log.eventType === 'SYSTEM_REJECT' && log.traceback && (
                      <button
                        onClick={() => {
                          const mockException = new WorkflowStateViolationException(
                            log.issueId,
                            log.oldState || 'BACKLOG',
                            log.newState || 'BACKLOG'
                          );
                          mockException.traceback = log.traceback!;
                          setActiveException(mockException);
                        }}
                        className="text-[9px] font-mono text-red-400 bg-red-500/5 border border-red-500/20 px-2 py-0.5 rounded hover:bg-red-500/10 transition-colors text-center font-bold mt-1.5 cursor-pointer"
                      >
                        Inspect Stack Traceback
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

      </main>

      {/* Algorithmic exception traceback screen */}
      {activeException && (
        <StateViolationAlert
          exception={activeException}
          onDismiss={() => setActiveException(null)}
        />
      )}

      {/* Bottom informational bar */}
      <footer className="border-t border-slate-900 bg-slate-950 p-4 text-center text-[10px] text-slate-600 font-mono">
        <p>© 2026 Interactive Issue Tracker. Pure-Logic State Machines & Binary Array Heaps in React/Vite/TS.</p>
      </footer>
    </div>
  );
}
