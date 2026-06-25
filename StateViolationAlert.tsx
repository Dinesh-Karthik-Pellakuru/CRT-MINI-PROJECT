import React from 'react';
import { AlertOctagon, Terminal, X, RefreshCw, HelpCircle } from 'lucide-react';
import { WorkflowStateViolationException } from '../utils/workflow';

interface StateViolationAlertProps {
  exception: WorkflowStateViolationException;
  onDismiss: () => void;
}

export default function StateViolationAlert({ exception, onDismiss }: StateViolationAlertProps) {
  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-slate-900 border-2 border-red-500/40 rounded-xl max-w-2xl w-full shadow-2xl overflow-hidden animate-scale-up">
        {/* Header bar */}
        <div className="bg-red-950/20 border-b border-red-500/20 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-red-400">
            <AlertOctagon className="w-5 h-5 text-red-500 animate-pulse" />
            <span className="font-mono text-sm font-bold tracking-wider uppercase">
              Algorithmic Exception Raised
            </span>
          </div>
          <button
            onClick={onDismiss}
            className="text-slate-400 hover:text-slate-200 transition-colors p-1 hover:bg-slate-800 rounded-md"
            title="Acknowledge & Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content & Stack Trace */}
        <div className="p-6">
          <div className="bg-slate-950 rounded-lg p-4 border border-slate-800 font-mono mb-5 overflow-x-auto text-xs leading-relaxed max-h-[300px] scrollbar-thin">
            <div className="flex items-center gap-2 border-b border-slate-800/60 pb-2 mb-3 text-red-400/80 font-bold">
              <Terminal className="w-4 h-4 text-red-500" />
              <span>STACK_TRACE_DUMP.LOG</span>
            </div>
            <pre className="text-red-400 font-mono select-text whitespace-pre-wrap">
              {exception.traceback}
            </pre>
          </div>

          {/* Visual Topological Diagram explaining the issue */}
          <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
            <h4 className="text-xs font-semibold text-slate-300 uppercase font-mono tracking-wider mb-3 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-indigo-400" />
              Directed Graph Validation Rule Book
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-center text-xs font-mono">
              <div className="p-2 border border-slate-800 bg-slate-900/40 rounded-lg">
                <span className="text-[10px] text-slate-500 block">PHASE 1</span>
                <span className="text-slate-300 font-bold">TODO</span>
                <span className="text-[10px] text-emerald-400 block mt-1">➔ IN_PROGRESS</span>
              </div>
              <div className="p-2 border border-slate-800 bg-slate-900/40 rounded-lg">
                <span className="text-[10px] text-slate-500 block">PHASE 2</span>
                <span className="text-indigo-300 font-bold">IN_PROGRESS</span>
                <span className="text-[10px] text-emerald-400 block mt-1">➔ TODO | IN_QA</span>
              </div>
              <div className="p-2 border border-slate-800 bg-slate-900/40 rounded-lg">
                <span className="text-[10px] text-slate-500 block">PHASE 3</span>
                <span className="text-amber-300 font-bold">IN_QA</span>
                <span className="text-[10px] text-emerald-400 block mt-1">➔ IN_PROG | DONE</span>
              </div>
              <div className="p-2 border border-slate-800 bg-slate-900/40 rounded-lg">
                <span className="text-[10px] text-slate-500 block">PHASE 4</span>
                <span className="text-emerald-400 font-bold">DONE</span>
                <span className="text-[10px] text-slate-500 block mt-1">Terminal State</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 mt-4 leading-relaxed bg-slate-900/40 p-2 rounded border border-slate-800">
              <span className="text-red-400 font-bold">Explanation:</span> You tried to transition Issue ID <span className="text-slate-200 font-mono font-bold bg-slate-950 px-1.5 py-0.2 rounded border border-slate-800">{exception.issueId}</span> from <span className="text-slate-300 font-mono font-bold">'{exception.fromState}'</span> directly to <span className="text-slate-300 font-mono font-bold">'{exception.toState}'</span>. Since this jump bypasses mandatory interim review or violates standard terminal policies, the engine threw a safety lock exception.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-950/40 border-t border-slate-800 px-6 py-4 flex items-center justify-end gap-3">
          <button
            onClick={onDismiss}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs font-bold rounded-lg transition-colors border border-slate-700 flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Clear Exception & Resume
          </button>
        </div>
      </div>
    </div>
  );
}
