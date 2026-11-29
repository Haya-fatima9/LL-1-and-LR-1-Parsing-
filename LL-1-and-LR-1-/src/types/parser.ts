import type { Production } from '../engine/grammar';
import type { LR1State, LR1Conflict } from '../engine/lr1';
import type { LL1Conflict } from '../engine/ll1';

export type ParserMode = 'LL1' | 'LR1';

export type DashboardView =
  | 'll1-grammar'
  | 'll1-table'
  | 'll1-stack'
  | 'll1-tree'
  | 'll1-overview'
  | 'lr1-grammar'
  | 'lr1-items'
  | 'lr1-table'
  | 'lr1-stack'
  | 'lr1-tree'
  | 'lr1-overview';

export interface GrammarPreset {
  id: string;
  name: string;
  mode: ParserMode;
  category: 'LL1' | 'LR1';
  description: string;
  grammar: string;
  defaultInput: string;
  sampleInputs: string[];
  isAmbiguous?: boolean;
}

export interface FirstFollowSet {
  symbol: string;
  first: string[];
  follow: string[];
  isNullable?: boolean;
}

export interface LL1Table {
  terminals: string[];
  nonTerminals: string[];
  table: Record<string, Record<string, string | null>>;
  rawTable?: Record<string, Record<string, Production[]>>;
}

export interface LR1ActionCell {
  type: 'shift' | 'reduce' | 'accept' | 'error' | 'conflict';
  target?: number;
  text: string;
}

export interface LR1Table {
  actionHeaders: string[]; // Terminals + $
  gotoHeaders: string[];   // Non-Terminals
  states: number[];
  action: Record<number, Record<string, LR1ActionCell | null>>;
  goto: Record<number, Record<string, number | null>>;
}

export interface ParseTreeNode {
  id: string;
  name: string;
  isTerminal?: boolean;
  status?: 'active' | 'completed' | 'reduced' | 'pending';
  children?: ParseTreeNode[];
}

export interface ParseStep {
  stepNumber: number;
  actionType: 'PREDICT' | 'MATCH' | 'SHIFT' | 'REDUCE' | 'ACCEPT' | 'ERROR';
  actionDescription: string;
  ruleApplied?: string;
  stack: string[];
  inputRemaining: string;
  lookahead: string;
  inputIndex: number;
  highlightedCell?: {
    row: string | number;
    col: string;
  };
  tree: ParseTreeNode;
}

export interface SimulationState {
  mode: ParserMode;
  selectedPresetId: string;
  grammarText: string;
  inputString: string;
  currentStepIndex: number;
  isPlaying: boolean;
  playbackSpeed: number;
  firstFollowSets: FirstFollowSet[];
  ll1Table: LL1Table;
  lr1Table: LR1Table;
  lr1States?: LR1State[];
  ll1Conflicts?: LL1Conflict[];
  lr1Conflicts?: LR1Conflict[];
  steps: ParseStep[];
  activeSidebarTab: 'first' | 'follow' | 'sets' | 'states';
}
