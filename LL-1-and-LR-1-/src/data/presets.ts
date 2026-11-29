import type { ParserMode } from '../types/parser';

export interface PresetGrammar {
  id: string;
  name: string;
  mode: ParserMode;
  category: 'LL1' | 'LR1';
  description: string;
  grammar: string;
  defaultInput: string;
  sampleInputs: string[];
}

export const PRESET_GRAMMARS: PresetGrammar[] = [
  // ================= CATEGORY A: LL(1) SIMPLE GRAMMARS (6 PRESETS) =================
  {
    id: 'll1-basic-addition',
    name: 'LL(1) #1: Basic Addition',
    mode: 'LL1',
    category: 'LL1',
    description: 'Minimal non-left-recursive addition grammar for id + id.',
    grammar: `E  -> T E'
E' -> + T E' | ε
T  -> id`,
    defaultInput: 'id + id',
    sampleInputs: ['id + id', 'id + id + id'],
  },
  {
    id: 'll1-arithmetic-precedence',
    name: 'LL(1) #2: Arithmetic Precedence',
    mode: 'LL1',
    category: 'LL1',
    description: 'Classic LL(1) arithmetic grammar respecting operator precedence (+ and *).',
    grammar: `E  -> T E'
E' -> + T E' | ε
T  -> F T'
T' -> * F T' | ε
F  -> ( E ) | id`,
    defaultInput: 'id + id * id',
    sampleInputs: ['id + id * id', '( id + id ) * id'],
  },
  {
    id: 'll1-matched-parentheses',
    name: 'LL(1) #3: Matched Parentheses',
    mode: 'LL1',
    category: 'LL1',
    description: 'Balanced recursive parentheses with nullability (Dyck language).',
    grammar: `S -> ( S ) S | ε`,
    defaultInput: '( ( ) )',
    sampleInputs: ['( )', '( ( ) )'],
  },
  {
    id: 'll1-simple-assignment',
    name: 'LL(1) #4: Simple Assignment',
    mode: 'LL1',
    category: 'LL1',
    description: 'Basic variable assignment with addition expression.',
    grammar: `S -> id = E
E -> id + id | id`,
    defaultInput: 'id = id + id',
    sampleInputs: ['id = id + id', 'id = id'],
  },
  {
    id: 'll1-if-then-else',
    name: 'LL(1) #5: If-Then-Else Statement',
    mode: 'LL1',
    category: 'LL1',
    description: 'Structured conditional statement with explicit terminator "fi".',
    grammar: `S -> if E then S else S fi | id
E -> id == id | id`,
    defaultInput: 'if id then id else id fi',
    sampleInputs: ['if id then id else id fi', 'if id == id then id else id fi'],
  },
  {
    id: 'll1-array-items',
    name: 'LL(1) #6: Array / List Items',
    mode: 'LL1',
    category: 'LL1',
    description: 'Bracketed list of comma-separated identifier items.',
    grammar: `L -> [ I ]
I -> id R
R -> , id R | ε`,
    defaultInput: '[ id , id , id ]',
    sampleInputs: ['[ id , id , id ]', '[ id ]'],
  },

  // ================= CATEGORY B: LR(1) SIMPLE GRAMMARS (6 PRESETS) =================
  {
    id: 'lr1-left-recursive-addition',
    name: 'LR(1) #1: Left-Recursive Addition',
    mode: 'LR1',
    category: 'LR1',
    description: 'Natural left-recursive addition parsed bottom-up by LR(1) shifts and reductions.',
    grammar: `E -> E + T | T
T -> id`,
    defaultInput: 'id + id',
    sampleInputs: ['id + id', 'id + id + id'],
  },
  {
    id: 'lr1-left-recursive-arithmetic',
    name: 'LR(1) #2: Left-Recursive Arithmetic (* and +)',
    mode: 'LR1',
    category: 'LR1',
    description: 'Natural mathematical left-recursive grammar with operator precedence.',
    grammar: `E -> E + T | T
T -> T * F | F
F -> ( E ) | id`,
    defaultInput: 'id + id * id',
    sampleInputs: ['id + id * id', '( id + id ) * id'],
  },
  {
    id: 'lr1-equal-a-b',
    name: 'LR(1) #3: Equal a\'s and b\'s (a^n b^n)',
    mode: 'LR1',
    category: 'LR1',
    description: 'Context-free language generating equal counts of matching terminal tokens.',
    grammar: `S -> a S b | a b`,
    defaultInput: 'a a b b',
    sampleInputs: ['a a b b', 'a b'],
  },
  {
    id: 'lr1-pointer-assignment',
    name: 'LR(1) #4: Pointer Assignment (*id = id)',
    mode: 'LR1',
    category: 'LR1',
    description: 'Canonical LR(1) grammar for C-style pointers, lvalues and rvalues.',
    grammar: `S -> L = R | R
L -> * R | id
R -> L`,
    defaultInput: '* id = id',
    sampleInputs: ['id = * id', '* id = id'],
  },
  {
    id: 'lr1-lookahead-context',
    name: 'LR(1) #5: LR(1) Lookahead Context',
    mode: 'LR1',
    category: 'LR1',
    description: 'Grammar distinguishing identical reductions via 1-symbol lookahead context.',
    grammar: `S -> a A d | b B d | a B c | b A c
A -> e
B -> e`,
    defaultInput: 'a e d',
    sampleInputs: ['a e d', 'b e c'],
  },
  {
    id: 'lr1-variable-declaration',
    name: 'LR(1) #6: Simple Variable Declaration',
    mode: 'LR1',
    category: 'LR1',
    description: 'Typed declaration with comma-delimited identifier list.',
    grammar: `D -> T L
T -> int | float
L -> L , id | id`,
    defaultInput: 'int id , id',
    sampleInputs: ['int id , id', 'float id'],
  },
];
