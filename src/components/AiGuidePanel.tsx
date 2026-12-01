'use client';

import React, { useState } from 'react';
import { Sparkles, PhoneCall, Send } from 'lucide-react';
import { useSafeStore } from '@/lib/store';
import { EMERGENCY_CONFIG } from '@/config/emergency';

export function AiGuidePanel() {
  const language = useSafeStore((s) => s.language);
  const [question, setQuestion] = useState('');
  const [reply, setReply] = useState('');
  const [disclaimer, setDisclaimer] = useState('');
  const [crisis, setCrisis] = useState(false);
  const [loading, setLoading] = useState(false);

  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/ai-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: question.trim(), language }),
      });
      const data = await res.json();
      setReply(data.reply ?? '');
      setDisclaimer(data.disclaimer ?? 'AI-generated, please confirm with a professional.');
      setCrisis(Boolean(data.crisisEscalated));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-2xl border border-plum-200 bg-white p-4 shadow-sm space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-plum-800">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <h2 className="text-sm font-bold">Information Guide (4 Languages)</h2>
        </div>
        <span className="rounded-full bg-plum-50 px-2 py-0.5 text-[10px] font-semibold text-plum-800">
          Synthetic demo only
        </span>
      </div>
      <p className="text-warm-700">
        Ask what happens after reporting or about 72-hour medical care. Never enter real personal names.
      </p>
      <form onSubmit={ask} className="flex gap-2">
        <input
          type="text"
          aria-label="Ask information guide"
          data-testid="ai-guide-input"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. What happens after I make a report?"
          className="touch-target flex-1 rounded-xl border border-warm-300 px-3 py-2"
        />
        <button
          type="submit"
          disabled={loading}
          data-testid="ai-guide-submit"
          className="touch-target inline-flex items-center gap-1 rounded-xl bg-plum-700 px-3 py-2 font-bold text-white"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          Ask
        </button>
      </form>

      {reply && (
        <div
          data-testid="ai-guide-reply"
          className={`rounded-xl border p-3 space-y-2 ${
            crisis
              ? 'border-red-300 bg-red-50 text-red-950'
              : 'border-warm-200 bg-warm-50 text-warm-900'
          }`}
        >
          <p className="leading-relaxed">{reply}</p>
          {crisis && (
            <a
              href={EMERGENCY_CONFIG.helpline.telHref}
              className="touch-target inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3 py-2 font-bold text-white"
            >
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              Call {EMERGENCY_CONFIG.helpline.number} Now
            </a>
          )}
          <p className="text-[11px] font-semibold text-plum-800">{disclaimer}</p>
        </div>
      )}
    </section>
  );
}
