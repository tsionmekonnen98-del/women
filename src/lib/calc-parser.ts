/**
 * Safe Arithmetic Parser (NO eval, NO new Function) & Formula Hasher
 */

export function evaluateCalculatorExpression(expr: string): string {
  const cleaned = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
  if (!cleaned) return '0';
  if (!/^[0-9+\-*/%.()]+$/.test(cleaned)) return 'Error';

  let pos = 0;

  function parseExpression(): number {
    let left = parseTerm();
    while (pos < cleaned.length && (cleaned[pos] === '+' || cleaned[pos] === '-')) {
      const op = cleaned[pos++];
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseFactor();
    while (
      pos < cleaned.length &&
      (cleaned[pos] === '*' || cleaned[pos] === '/' || cleaned[pos] === '%')
    ) {
      const op = cleaned[pos++];
      const right = parseFactor();
      if (op === '*') left *= right;
      else if (op === '/') {
        if (right === 0) throw new Error('Div0');
        left /= right;
      } else {
        left %= right;
      }
    }
    return left;
  }

  function parseFactor(): number {
    if (cleaned[pos] === '-') {
      pos++;
      return -parseFactor();
    }
    if (cleaned[pos] === '+') {
      pos++;
      return parseFactor();
    }
    if (cleaned[pos] === '(') {
      pos++;
      const val = parseExpression();
      if (cleaned[pos] === ')') pos++;
      return val;
    }
    const start = pos;
    while (pos < cleaned.length && /[0-9.]/.test(cleaned[pos])) {
      pos++;
    }
    if (start === pos) throw new Error('NaN');
    const num = Number(cleaned.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error('NaN');
    return num;
  }

  try {
    const res = parseExpression();
    if (pos !== cleaned.length || !Number.isFinite(res)) return 'Error';
    return Number.isInteger(res) ? String(res) : String(Number(res.toFixed(8)));
  } catch {
    return 'Error';
  }
}

export function validateCustomFormula(formula: string): string | null {
  const trimmed = formula.replace(/\s+/g, '');
  if (trimmed.length < 4) {
    return 'Formula must be at least 4 characters (e.g. 12+3=).';
  }
  if (!trimmed.endsWith('=')) {
    return 'Formula must end with "=".';
  }
  if (!/[+\-*/%]/.test(trimmed)) {
    return 'Formula must include an operator (+, -, *, /, or %).';
  }
  return null;
}

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input.replace(/\s+/g, ''));
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
