import React, { useState } from 'react';
import { Boxes, ArrowRight, Search } from 'lucide-react';
import type { LR1State, LR1Item } from '../../engine/lr1';

interface LR1CanonicalItemsViewProps {
  states: LR1State[];
  augStartSymbol: string;
}

export const LR1CanonicalItemsView: React.FC<LR1CanonicalItemsViewProps> = ({
  states,
  augStartSymbol,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter states by search query
  const filteredStates = states.filter((st) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = st.name.toLowerCase().includes(q);
      const matchItem = st.items.some((it) => 
        it.production.head.toLowerCase().includes(q) ||
        it.production.body.some((b) => b.toLowerCase().includes(q)) ||
        it.lookahead.toLowerCase().includes(q)
      );
      if (!matchName && !matchItem) return false;
    }
    return true;
  });

  // Render LR(1) item with dot marker
  const renderItem = (item: LR1Item) => {
    const head = item.production.head;
    const body = item.production.body;
    const isEps = item.production.isEpsilon;

    if (isEps) {
      return (
        <span className="font-mono text-xs text-slate-300">
          <span className="text-cyan-300 font-bold">{head}</span> →{' '}
          <span className="text-amber-400 font-bold">•</span>
          <span className="text-slate-500"> ε</span>
          <span className="text-slate-500"> , </span>
          <span className="text-indigo-400 font-bold">[{item.lookahead}]</span>
        </span>
      );
    }

    const beforeDot = body.slice(0, item.dot);
    const afterDot = body.slice(item.dot);

    return (
      <span className="font-mono text-xs text-slate-300">
        <span className="text-cyan-300 font-bold">{head}</span> →{' '}
        {beforeDot.length > 0 && <span>{beforeDot.join(' ')} </span>}
        <span className="text-cyan-400 font-bold text-sm bg-cyan-950/80 px-1 py-0.2 rounded border border-cyan-800/80 shadow-xs">•</span>
        {afterDot.length > 0 && <span> {afterDot.join(' ')}</span>}
        <span className="text-slate-500"> , </span>
        <span className="text-indigo-400 font-bold">[{item.lookahead}]</span>
      </span>
    );
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0B0F19]">
      {/* Top Banner & Search Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-gradient-to-r from-slate-900 to-[#111827] border border-[#1E293B] shadow-md">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Boxes className="w-4 h-4 text-indigo-400" />
            LR(1) Canonical Collection of Items (DFA States)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Total {states.length} DFA states generated via closure() and goto() with augmented start symbol <span className="font-mono text-cyan-300 font-bold">{augStartSymbol}</span>
          </p>
        </div>

        {/* Search input */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search states or items..."
              className="pl-8 pr-3 py-1.5 bg-[#0B0F19] border border-[#1E293B] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-indigo-500 w-52"
            />
          </div>
        </div>
      </div>

      {/* Grid of Canonical States */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredStates.map((st) => {
          const transitions = Array.from(st.transitions.entries());

          return (
            <div
              key={st.id}
              className="rounded-xl bg-[#111827] border border-[#1E293B] overflow-hidden shadow-sm hover:border-slate-700 transition-all flex flex-col"
            >
              {/* State Header Card */}
              <div className="p-3 bg-[#0E1526] border-b border-[#1E293B] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-indigo-300 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-700/60 shadow-xs">
                    State {st.name}
                  </span>
                  <span className="text-[11px] text-slate-400 font-sans">
                    {st.items.length} item{st.items.length > 1 ? 's' : ''}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-500">
                  {transitions.length} transition{transitions.length !== 1 ? 's' : ''}
                </span>
              </div>

              {/* State Items */}
              <div className="p-3 flex-1 space-y-1.5 overflow-y-auto max-h-56 bg-[#0B0F19]/60">
                {st.items.map((it, idx) => (
                  <div
                    key={idx}
                    className="p-1.5 rounded-lg bg-[#0E1424] border border-[#1E293B]/60 hover:border-slate-700 transition-colors"
                  >
                    {renderItem(it)}
                  </div>
                ))}
              </div>

              {/* Transitions Footer */}
              {transitions.length > 0 && (
                <div className="p-2.5 bg-[#0A0E18] border-t border-[#1E293B] flex flex-wrap gap-1.5">
                  {transitions.map(([sym, targetId]) => (
                    <span
                      key={sym}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#111827] border border-[#1E293B] text-slate-300"
                    >
                      <span className="text-cyan-300 font-bold">{sym}</span>
                      <ArrowRight className="w-2.5 h-2.5 text-slate-500" />
                      <span className="text-indigo-400 font-bold">I{targetId}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
