'use client';

import React, { useState } from 'react';
import { Calculator, FileText, Plus, Settings, Trash2, Info } from 'lucide-react';
import { useSafeStore } from '@/lib/store';

export function DecoyNotesApp() {
  const decoyNotes = useSafeStore((s) => s.decoyNotes);
  const addDecoyNote = useSafeStore((s) => s.addDecoyNote);
  const deleteDecoyNote = useSafeStore((s) => s.deleteDecoyNote);
  const incrementAboutTap = useSafeStore((s) => s.incrementAboutTap);

  const [activeTab, setActiveTab] = useState<'notes' | 'calc' | 'settings'>('notes');
  const [showAbout, setShowAbout] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [calcExpr, setCalcExpr] = useState('');
  const [calcResult, setCalcResult] = useState<string>('0');

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() && !noteBody.trim()) return;
    addDecoyNote(noteTitle, noteBody);
    setNoteTitle('');
    setNoteBody('');
  };

  const evalCalc = (key: string) => {
    if (key === 'C') {
      setCalcExpr('');
      setCalcResult('0');
      return;
    }
    if (key === '=') {
      try {
        if (/^[0-9+\-*/.() ]+$/.test(calcExpr)) {
          // Safe arithmetic-only evaluator
          const fn = new Function(`return (${calcExpr})`);
          const res = fn();
          setCalcResult(String(Number.isFinite(res) ? res : '0'));
        }
      } catch {
        setCalcResult('Err');
      }
      return;
    }
    setCalcExpr((prev) => prev + key);
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-warm-50">
      <header className="flex items-center justify-between border-b border-warm-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-plum-600" aria-hidden="true" />
          <h1 className="text-lg font-bold text-warm-900">Daily Notes</h1>
        </div>
        <button
          type="button"
          aria-label="Open Settings"
          onClick={() => setActiveTab('settings')}
          className="touch-target inline-flex items-center justify-center rounded-lg px-2 text-warm-700 hover:bg-warm-100"
        >
          <Settings className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      <nav aria-label="Decoy utility tabs" className="grid grid-cols-3 border-b border-warm-200 bg-white text-sm">
        <button
          type="button"
          onClick={() => setActiveTab('notes')}
          className={`touch-target flex items-center justify-center gap-1.5 font-medium ${
            activeTab === 'notes'
              ? 'border-b-2 border-plum-600 text-plum-700'
              : 'text-warm-700'
          }`}
        >
          <FileText className="h-4 w-4" aria-hidden="true" /> Notes
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('calc')}
          className={`touch-target flex items-center justify-center gap-1.5 font-medium ${
            activeTab === 'calc'
              ? 'border-b-2 border-plum-600 text-plum-700'
              : 'text-warm-700'
          }`}
        >
          <Calculator className="h-4 w-4" aria-hidden="true" /> Calculator
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`touch-target flex items-center justify-center gap-1.5 font-medium ${
            activeTab === 'settings'
              ? 'border-b-2 border-plum-600 text-plum-700'
              : 'text-warm-700'
          }`}
        >
          <Settings className="h-4 w-4" aria-hidden="true" /> Settings
        </button>
      </nav>

      <main className="flex-1 p-4 space-y-4">
        {activeTab === 'notes' && (
          <>
            <form onSubmit={handleSaveNote} className="rounded-xl border border-warm-200 bg-white p-3 space-y-2 shadow-sm">
              <label htmlFor="decoy-note-title" className="sr-only">Note title</label>
              <input
                id="decoy-note-title"
                type="text"
                placeholder="Quick note title..."
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                className="w-full rounded-lg border border-warm-200 px-3 py-2 text-sm focus:border-plum-500 focus:outline-none"
              />
              <label htmlFor="decoy-note-body" className="sr-only">Note text</label>
              <textarea
                id="decoy-note-body"
                rows={2}
                placeholder="Write a reminder or grocery item..."
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                className="w-full rounded-lg border border-warm-200 px-3 py-2 text-sm focus:border-plum-500 focus:outline-none"
              />
              <button
                type="submit"
                className="touch-target inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-plum-600 px-4 py-2 text-sm font-semibold text-white hover:bg-plum-700"
              >
                <Plus className="h-4 w-4" aria-hidden="true" /> Save Note
              </button>
            </form>

            <ul className="space-y-2.5" aria-label="Saved notes">
              {decoyNotes.map((note) => (
                <li
                  key={note.id}
                  className="rounded-xl border border-warm-200 bg-white p-3.5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-semibold text-warm-900">{note.title}</h2>
                      <p className="mt-1 text-sm text-warm-700">{note.body}</p>
                      <p className="mt-1.5 text-xs text-warm-700/70">{note.updatedAt}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete ${note.title}`}
                      onClick={() => deleteDecoyNote(note.id)}
                      className="touch-target inline-flex items-center justify-center rounded-lg p-2 text-warm-700 hover:bg-warm-100"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}

        {activeTab === 'calc' && (
          <div className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-3">
            <div className="rounded-xl bg-warm-100 p-3 text-right">
              <div className="min-h-[20px] text-xs text-warm-700">{calcExpr || '0'}</div>
              <div className="text-2xl font-bold text-warm-900">{calcResult}</div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', 'C', '0', '=', '+'].map(
                (key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => evalCalc(key)}
                    className={`touch-target rounded-xl text-base font-semibold ${
                      key === '='
                        ? 'bg-plum-600 text-white'
                        : key === 'C'
                        ? 'bg-warm-200 text-warm-900'
                        : 'bg-warm-100 text-warm-900 hover:bg-warm-200'
                    }`}
                  >
                    {key}
                  </button>
                )
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-3">
            <h2 className="text-base font-bold text-warm-900">Settings</h2>
            <div className="divide-y divide-warm-200 text-sm">
              <div className="py-3 flex items-center justify-between">
                <span>Offline sync</span>
                <span className="text-warm-700">Local only</span>
              </div>
              <div className="py-3 flex items-center justify-between">
                <span>Theme</span>
                <span className="text-warm-700">Warm Paper</span>
              </div>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => setShowAbout((v) => !v)}
                  className="touch-target flex w-full items-center justify-between rounded-lg px-2 py-2 text-left font-medium text-warm-900 hover:bg-warm-100"
                >
                  <span className="flex items-center gap-2">
                    <Info className="h-4 w-4 text-plum-600" aria-hidden="true" />
                    About Daily Notes
                  </span>
                  <span className="text-xs text-warm-700">{showAbout ? 'Hide' : 'View'}</span>
                </button>
                {showAbout && (
                  <div className="mt-2 rounded-xl bg-warm-50 p-3 text-xs text-warm-700 space-y-2">
                    <p>Daily Notes is a lightweight personal notebook & calculator.</p>
                    <button
                      type="button"
                      data-testid="secret-version-btn"
                      onClick={() => {
                        incrementAboutTap();
                      }}
                      className="touch-target w-full rounded-lg border border-warm-200 bg-white px-3 py-2 text-left font-mono text-xs text-warm-900 active:bg-warm-100"
                    >
                      Version 2.4.1 (Build 2026.11)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
