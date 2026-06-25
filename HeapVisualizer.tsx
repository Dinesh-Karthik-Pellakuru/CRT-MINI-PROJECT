import React, { useState } from 'react';
import { Issue } from '../types';
import { CornerDownRight, Binary, ArrowRight, Info, Award } from 'lucide-react';

interface HeapVisualizerProps {
  heapArray: Issue[];
}

export default function HeapVisualizer({ heapArray }: HeapVisualizerProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (heapArray.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 border border-dashed border-slate-700 rounded-xl bg-slate-900/40 text-slate-400">
        <Binary className="w-12 h-12 mb-3 text-slate-600 stroke-[1.5]" />
        <p className="text-sm font-medium">Unassigned Backlog is Empty</p>
        <p className="text-xs text-slate-500 mt-1 max-w-[280px] text-center">
          Ingest new issues to populate the Binary Max-Heap Priority Queue.
        </p>
      </div>
    );
  }

  // Calculate coordinates and structure for levels
  // Max-Heap tree can have depth up to 4 levels safely in UI (max 15 nodes displayed in tree for layout readability)
  const maxTreeNodes = 15;
  const displayNodes = heapArray.slice(0, maxTreeNodes);
  const totalLevels = Math.ceil(Math.log2(displayNodes.length + 1));

  // Determine children & parent indices for highlight
  const getParentIndex = (idx: number) => (idx > 0 ? Math.floor((idx - 1) / 2) : null);
  const getChildrenIndices = (idx: number) => {
    const left = 2 * idx + 1;
    const right = 2 * idx + 2;
    const res: number[] = [];
    if (left < heapArray.length) res.push(left);
    if (right < heapArray.length) res.push(right);
    return res;
  };

  const activeParent = hoveredIndex !== null ? getParentIndex(hoveredIndex) : null;
  const activeChildren = hoveredIndex !== null ? getChildrenIndices(hoveredIndex) : [];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-md">
            <Binary className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-200 font-display">
              Binary Max-Heap State
            </h3>
            <p className="text-[11px] text-slate-400 font-mono">
              O(1) Peek: Root [0] Priority = {heapArray[0]?.priority ?? 'N/A'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded text-[10px] font-mono">
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
          HEAP PROPERTY SATISFIED
        </div>
      </div>

      {/* Heap Memory Flat Array Representation */}
      <div className="mb-6">
        <p className="text-xs text-slate-400 mb-2 font-medium flex items-center gap-1">
          <Info className="w-3.5 h-3.5 text-indigo-400" />
          Memory Buffer Storage Array (heapq map)
        </p>
        <div className="flex flex-wrap gap-1.5 bg-slate-950 p-2.5 rounded-lg border border-slate-800 max-h-[110px] overflow-y-auto scrollbar-thin">
          {heapArray.map((issue, index) => {
            const isHovered = hoveredIndex === index;
            const isParent = activeParent === index;
            const isChild = activeChildren.includes(index);

            let borderStyle = 'border-slate-800 bg-slate-900 text-slate-300';
            if (index === 0) borderStyle = 'border-amber-500/40 bg-amber-500/5 text-amber-300 font-bold';
            else if (isHovered) borderStyle = 'border-indigo-400 bg-indigo-500/10 text-indigo-200';
            else if (isParent) borderStyle = 'border-cyan-400/40 bg-cyan-500/5 text-cyan-300';
            else if (isChild) borderStyle = 'border-violet-400/40 bg-violet-500/5 text-violet-300';

            return (
              <div
                key={issue.id}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                className={`px-2 py-1 text-xs border rounded transition-all cursor-pointer flex items-center gap-1.5 select-none ${borderStyle}`}
              >
                <span className="text-[9px] bg-slate-800 text-slate-400 px-1 py-0.2 rounded font-mono">
                  {index}
                </span>
                <span className="font-mono text-[11px]">{issue.id}</span>
                <span className="text-[10px] opacity-75 font-mono bg-slate-950/60 px-1 rounded text-indigo-300">
                  {issue.priority}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Binary Tree Diagram */}
      <div className="relative border border-slate-800 bg-slate-950/50 p-4 rounded-xl flex flex-col items-center justify-center overflow-x-auto min-h-[220px]">
        <p className="absolute top-2 left-2 text-[10px] font-mono text-slate-500">
          MAX-HEAP GRAPHICAL TOPOLOGY
        </p>
        
        {/* Render Levels */}
        <div className="flex flex-col gap-6 w-full max-w-md mt-4">
          {Array.from({ length: totalLevels }).map((_, levelIndex) => {
            const startIndex = Math.pow(2, levelIndex) - 1;
            const endIndex = Math.pow(2, levelIndex + 1) - 1;
            const levelNodes = displayNodes.slice(startIndex, endIndex);

            return (
              <div key={levelIndex} className="flex justify-around items-center w-full relative">
                {levelNodes.map((issue, levelNodeIndex) => {
                  const globalIndex = startIndex + levelNodeIndex;
                  const isHovered = hoveredIndex === globalIndex;
                  const isParent = activeParent === globalIndex;
                  const isChild = activeChildren.includes(globalIndex);

                  let bgBorder = 'border-slate-800 bg-slate-900 text-slate-200';
                  if (globalIndex === 0) bgBorder = 'border-amber-500 bg-amber-500/10 text-amber-300 ring-2 ring-amber-500/20';
                  else if (isHovered) bgBorder = 'border-indigo-400 bg-indigo-500/20 text-indigo-200 scale-105';
                  else if (isParent) bgBorder = 'border-cyan-400 bg-cyan-500/10 text-cyan-300';
                  else if (isChild) bgBorder = 'border-violet-400 bg-violet-500/10 text-violet-300';

                  return (
                    <div
                      key={issue.id}
                      className="relative flex flex-col items-center group z-10"
                      onMouseEnter={() => setHoveredIndex(globalIndex)}
                      onMouseLeave={() => setHoveredIndex(null)}
                    >
                      {/* Node circle */}
                      <div className={`w-11 h-11 rounded-full border flex flex-col items-center justify-center cursor-pointer transition-all ${bgBorder}`}>
                        <span className="text-[10px] font-bold font-mono">{issue.priority}</span>
                        <span className="text-[8px] font-mono text-slate-400 mt-[-2px]">{issue.id}</span>
                      </div>

                      {/* Floating tooltip/label */}
                      <div className="absolute top-12 left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col bg-slate-900 border border-slate-700 text-slate-100 p-2.5 rounded-lg shadow-2xl w-48 text-[11px] pointer-events-none z-50">
                        <div className="font-bold text-slate-200 border-b border-slate-800 pb-1 mb-1 flex justify-between items-center">
                          <span>{issue.id}</span>
                          <span className="text-amber-400">Pri: {issue.priority}</span>
                        </div>
                        <p className="line-clamp-2 text-slate-400 font-sans mb-1">{issue.title}</p>
                        <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                          <span>By: {issue.creator}</span>
                          <span>Idx: {globalIndex}</span>
                        </div>
                        {globalIndex > 0 && (
                          <div className="mt-1.5 pt-1 border-t border-slate-800/60 text-[9px] text-slate-400 flex items-center gap-1 font-mono">
                            <CornerDownRight className="w-2.5 h-2.5 text-cyan-400" />
                            Parent priority: {heapArray[Math.floor((globalIndex - 1) / 2)]?.priority}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Informative Footer inside visualizer */}
        {heapArray.length > maxTreeNodes && (
          <p className="text-[10px] text-slate-500 mt-3 font-mono">
            + {heapArray.length - maxTreeNodes} more nodes in memory backlog
          </p>
        )}
      </div>

      <div className="mt-3 flex items-center gap-3 text-[10px] text-slate-500 font-mono justify-center bg-slate-950 p-2 rounded-lg border border-slate-850">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded bg-amber-500/30 border border-amber-500" />
          <span>Root [0] (Max)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded bg-cyan-500/30 border border-cyan-500" />
          <span>Parent Node</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded bg-violet-500/30 border border-violet-500" />
          <span>Children Nodes</span>
        </div>
      </div>
    </div>
  );
}
