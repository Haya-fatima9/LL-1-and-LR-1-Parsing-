export const EPSILON = 'ε';
export const EOF_SYMBOL = '$';

export interface Production {
  id: string;
  head: string;
  body: string[]; // List of symbols; empty array or ['ε'] represents epsilon
  raw: string;
  isEpsilon: boolean;
}

export interface Grammar {
  productions: Production[];
  nonTerminals: string[];
  terminals: string[];
  startSymbol: string;
  rawText: string;
}

export interface BuiltinPreset {
  id: string;
  name: string;
  mode: 'LL1' | 'LR1';
  description: string;
  grammar: string;
  defaultInput: string;
  isAmbiguous?: boolean;
}

/**
 * 4 Built-in Presets required by the specification:
 * 1. Arithmetic Expressions (id + id * id)
 * 2. Simple Assignment (id = id + id)
 * 3. Matched Parentheses (( ( ) ))
 * 4. Ambiguous Grammar (to demonstrate conflict detection)
 */
export const BUILTIN_PRESETS: BuiltinPreset[] = [
  {
    id: 'arithmetic-expressions',
    name: 'Arithmetic Expressions',
    mode: 'LL1',
    description: 'Classic LL(1) arithmetic grammar without left-recursion for +, * and parentheses.',
    grammar: `E  -> T E'
E' -> + T E' | ε
T  -> F T'
T' -> * F T' | ε
F  -> ( E ) | id`,
    defaultInput: 'id + id * id',
  },
  {
    id: 'simple-assignment',
    name: 'Simple Assignment',
    mode: 'LL1',
    description: 'Assignment statements with expressions, demonstrating statement-level parsing.',
    grammar: `S  -> id = E
E  -> T E'
E' -> + T E' | ε
T  -> id`,
    defaultInput: 'id = id + id',
  },
  {
    id: 'matched-parentheses',
    name: 'Matched Parentheses',
    mode: 'LL1',
    description: 'Dyck language of balanced parentheses using nullability and recursive brackets.',
    grammar: `S -> ( S ) S | ε`,
    defaultInput: '( ( ) )',
  },
  {
    id: 'ambiguous-grammar',
    name: 'Ambiguous Grammar',
    mode: 'LL1',
    description: 'Classic ambiguous grammar exhibiting immediate Left Recursion and FIRST/FIRST conflicts.',
    grammar: `E -> E + E | id`,
    defaultInput: 'id + id + id',
    isAmbiguous: true,
  },
  {
    id: 'lr1-assignment',
    name: 'LR(1) Pointer & Assignment',
    mode: 'LR1',
    description: 'Canonical LR(1) grammar for C-style pointers, lvalues and expressions.',
    grammar: `S -> L = R | R
L -> * R | id
R -> L`,
    defaultInput: '* id = id',
  },
  {
    id: 'lr1-expressions',
    name: 'LR(1) Left-Recursive Expressions',
    mode: 'LR1',
    description: 'Natural left-recursive grammar handled effortlessly by bottom-up LR(1) shift-reduce.',
    grammar: `E -> E + T | T
T -> T * F | F
F -> ( E ) | id`,
    defaultInput: 'id + id * id',
  },
];

/**
 * Tokenize a production RHS into individual grammar symbols.
 * Handles both space-separated tokens ("+ T E'") and composite symbols.
 */
function tokenizeRhs(rhsStr: string, knownNonTerminals: Set<string>): string[] {
  const trimmed = rhsStr.trim();
  if (!trimmed || trimmed === EPSILON || trimmed.toLowerCase() === 'epsilon' || trimmed === "''" || trimmed === '""') {
    return [EPSILON];
  }

  // If already separated by spaces, split by whitespace
  const spaceTokens = trimmed.split(/\s+/).filter(Boolean);
  if (spaceTokens.length > 1) {
    return spaceTokens.map((t) => (t.toLowerCase() === 'epsilon' ? EPSILON : t));
  }

  // Single token that might be epsilon
  if (spaceTokens.length === 1 && (spaceTokens[0] === EPSILON || spaceTokens[0].toLowerCase() === 'epsilon')) {
    return [EPSILON];
  }

  // If a single word with no spaces, see if it is a single known symbol or needs character-based splitting
  const single = spaceTokens[0];
  if (knownNonTerminals.has(single)) {
    return [single];
  }

  // Return the token as-is if no further decomposition is needed
  return [single];
}

/**
 * Parses user-provided context-free grammar text into structured Grammar object.
 * Format:
 *   E  -> T E'
 *   E' -> + T E' | ε
 * Supports arrows: '->', '→', '::='
 * Supports pipe '|' for alternative rules
 */
export function parseGrammar(grammarText: string): Grammar {
  const lines = grammarText
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('//') && !line.startsWith('#'));

  const rawRules: { head: string; alternatives: string[] }[] = [];
  const nonTerminalSet = new Set<string>();

  // Pass 1: Extract Non-Terminal heads from LHS
  for (const line of lines) {
    const arrowMatch = line.match(/^([A-Za-z0-9_']+)\s*(?:->|→|::=)(.*)$/);
    if (!arrowMatch) continue;

    const head = arrowMatch[1].trim();
    const rhs = arrowMatch[2].trim();
    nonTerminalSet.add(head);

    const alts = rhs
      .split('|')
      .map((alt) => alt.trim())
      .filter((alt, _idx, arr) => alt.length > 0 || arr.length > 1); // allow empty alternative for epsilon

    rawRules.push({ head, alternatives: alts.length === 0 ? ['ε'] : alts });
  }

  const nonTerminals = Array.from(nonTerminalSet);
  const startSymbol = nonTerminals.length > 0 ? nonTerminals[0] : 'S';

  const productions: Production[] = [];
  const terminalSet = new Set<string>();
  let prodIndex = 0;

  // Pass 2: Create Production objects & detect terminals
  for (const rule of rawRules) {
    for (const alt of rule.alternatives) {
      const symbols = tokenizeRhs(alt, nonTerminalSet);
      const isEps = symbols.length === 0 || (symbols.length === 1 && symbols[0] === EPSILON);

      const cleanBody = isEps ? [EPSILON] : symbols;

      for (const sym of cleanBody) {
        if (sym !== EPSILON && !nonTerminalSet.has(sym) && sym !== EOF_SYMBOL) {
          terminalSet.add(sym);
        }
      }

      productions.push({
        id: `p${prodIndex++}`,
        head: rule.head,
        body: cleanBody,
        raw: `${rule.head} -> ${cleanBody.join(' ')}`,
        isEpsilon: isEps,
      });
    }
  }

  // Ensure default terminals if grammar is empty
  const terminals = Array.from(terminalSet);

  return {
    productions,
    nonTerminals,
    terminals,
    startSymbol,
    rawText: grammarText,
  };
}
