'use client';

import React, { useState } from 'react';
import { Delete } from 'lucide-react';
import { evaluateCalculatorExpression, sha256Hex } from '@/lib/calc-parser';
import {
  DEFAULT_SECRET_FORMULA_HASH,
  useSafeStore,
} from '@/lib/store';

const KEYS = [
  ['C', '%', '⌫', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['0', '.', '='],
];

/**
 * Screen 1 Disguise: Neutral grey working Calculator.
 * - Typing secret formula (demo default: "1+1=") unlocks Safe Mode.
 * - Typing duress formula (demo default: "2+2=") opens harmless shopping-list Notes.
 * - Every other expression computes normally using our safe parser (no eval).
 */
export function CalculatorDisguise() {
  const secretFormulaHash = useSafeStore((s) => s.secretFormulaHash);
  const duressFormulaHash = useSafeStore((s) => s.duressFormulaHash);
  const pinHash = useSafeStore((s) => s.pinHash);
  const setMode = useSafeStore((s) => s.setMode);
  const enterDuressDecoy = useSafeStore((s) => s.enterDuressDecoy);

  const [expr, setExpr] = useState('');
  const [display, setDisplay] = useState('0');

  const handlePress = async (key: string) => {
    if (key === 'C') {
      setExpr('');
      setDisplay('0');
      return;
    }
    if (key === '⌫') {
      const next = expr.slice(0, -1);
      setExpr(next);
      setDisplay(next || '0');
      return;
    }
    if (key === '=') {
      const normalized = `${expr.replace(/×/g, '*').replace(/÷/g, '/')}=`;
      const hash = await sha256Hex(normalized);
      const effectiveSecret = secretFormulaHash || DEFAULT_SECRET_FORMULA_HASH;
      const effectiveDuress = duressFormulaHash || (await sha256Hex('2+2='));

      if (hash === effectiveSecret) {
        setExpr('');
        setDisplay('0');
        setMode(pinHash ? 'pin_lock' : 'safe');
        return;
      }
      if (hash === effectiveDuress) {
        setExpr('');
        setDisplay('0');
        enterDuressDecoy();
        return;
      }

      const result = evaluateCalculatorExpression(expr);
      setDisplay(result);
      setExpr(result === 'Error' ? '' : result);
      return;
    }

    const next = expr + key;
    setExpr(next);
    setDisplay(next);
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-between bg-neutral-100 p-4 text-neutral-900">
      <header className="flex items-center justify-between pt-1">
        <h1 className="text-base font-semibold text-neutral-700">Calculator</h1>
        <span className="text-[11px] text-neutral-500">Standard</span>
      </header>

      {/* Display */}
      <div className="my-4 rounded-2xl border border-neutral-300 bg-white p-5 text-right shadow-sm">
        <div
          data-testid="calc-expr"
          className="min-h-[20px] truncate font-mono text-xs text-neutral-500"
        >
          {expr || ' '}
        </div>
        <div
          data-testid="calc-display"
          aria-live="polite"
          className="mt-1 truncate font-mono text-4xl font-bold text-neutral-900"
        >
          {display}
        </div>
      </div>

      {/* Keypad (56px+ targets) */}
      <div className="space-y-2.5 pb-4" role="group" aria-label="Calculator keypad">
        {KEYS.map((row, rIdx) => (
          <div
            key={rIdx}
            className={`grid gap-2.5 ${row.length === 3 ? 'grid-cols-4' : 'grid-cols-4'}`}
          >
            {row.map((key) => {
              const isEquals = key === '=';
              const isOp = ['÷', '×', '-', '+', '%'].includes(key);
              const isClear = key === 'C' || key === '⌫';
              return (
                <button
                  key={key}
                  type="button"
                  data-testid={`calc-key-${key === '=' ? 'eq' : key === '+' ? 'plus' : key === '⌫' ? 'back' : key}`}
                  aria-label={
                    key === '⌫'
                      ? 'Backspace'
                      : key === '='
                      ? 'Equals'
                      : key === 'C'
                      ? 'Clear'
                      : key
                  }
                  onClick={() => void handlePress(key)}
                  className={`touch-target flex items-center justify-center rounded-2xl text-xl font-semibold shadow-sm transition active:scale-[0.98] ${
                    isEquals
                      ? 'col-span-2 bg-neutral-800 text-white hover:bg-neutral-900'
                      : isOp
                      ? 'bg-neutral-300 text-neutral-900 hover:bg-neutral-400'
                      : isClear
                      ? 'bg-neutral-200 text-neutral-800 hover:bg-neutral-300'
                      : 'border border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-50'
                  }`}
                >
                  {key === '⌫' ? <Delete className="h-5 w-5" aria-hidden="true" /> : key}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
