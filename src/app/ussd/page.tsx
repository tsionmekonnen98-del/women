'use client';

import React, { useState } from 'react';
import { Phone, RotateCcw, MessageSquare } from 'lucide-react';

export default function UssdSimulatorPage() {
  const [sessionId, setSessionId] = useState(() => `sim-${Date.now()}`);
  const [screenText, setScreenText] = useState(
    'Dial *123# to start the SIMULATED USSD session.'
  );
  const [ended, setEnded] = useState(false);
  const [started, setStarted] = useState(false);
  const [inputVal, setInputVal] = useState('');
  const [charCount, setCharCount] = useState(0);
  const [smsReply, setSmsReply] = useState('');

  const sendUssd = async (text: string) => {
    const res = await fetch('/api/ussd', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId,
        phoneNumber: '+251911000000',
        text,
      }),
    });
    const data = await res.json();
    setScreenText(data.message);
    setCharCount(data.charCount ?? data.message.length);
    setEnded(data.action === 'END');
    setStarted(true);
    setInputVal('');
  };

  const resetSession = () => {
    setSessionId(`sim-${Date.now()}`);
    setScreenText('Dial *123# to start the SIMULATED USSD session.');
    setEnded(false);
    setStarted(false);
    setInputVal('');
    setCharCount(0);
  };

  const sendSmsKeyword = async (kw: 'HELP' | 'SAFE') => {
    const res = await fetch('/api/ussd', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ smsKeyword: kw }),
    });
    const data = await res.json();
    setSmsReply(data.reply);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
        <div className="flex items-center justify-between">
          <strong>USSD *123# Phone Simulator</strong>
          <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold">
            SIMULATED
          </span>
        </div>
        <p className="mt-1">
          Works on basic feature phones with zero internet data. Screens stay under 160 characters; phone numbers are HMAC-hashed server-side only.
        </p>
      </div>

      {/* Basic feature-phone frame */}
      <div className="mx-auto max-w-xs rounded-[2rem] border-4 border-warm-900 bg-warm-900 p-4 text-white shadow-lg space-y-3">
        <div className="flex items-center justify-between text-[10px] text-warm-300">
          <span>EthioTel (SIMULATED)</span>
          <span>{charCount}/160 chars</span>
        </div>

        <div
          data-testid="ussd-screen"
          className="min-h-[150px] whitespace-pre-wrap rounded-xl bg-tealcalm-50 p-3 font-mono text-xs leading-relaxed text-warm-900"
        >
          {screenText}
        </div>

        {!started ? (
          <button
            type="button"
            data-testid="ussd-dial-btn"
            onClick={() => void sendUssd('*123#')}
            className="touch-target flex w-full items-center justify-center gap-2 rounded-xl bg-tealcalm-600 px-4 py-2.5 text-sm font-bold text-white"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Dial *123#
          </button>
        ) : !ended ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (inputVal.trim()) void sendUssd(inputVal.trim());
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              aria-label="USSD reply"
              data-testid="ussd-input"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Reply (e.g. 4, 1234)"
              className="w-full rounded-xl bg-white px-3 py-2 text-sm text-warm-900"
            />
            <button
              type="submit"
              data-testid="ussd-send-btn"
              className="touch-target rounded-xl bg-plum-600 px-4 text-xs font-bold text-white"
            >
              Send
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={resetSession}
            className="touch-target flex w-full items-center justify-center gap-1.5 rounded-xl bg-plum-600 px-4 py-2 text-xs font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Dial *123# Again
          </button>
        )}
      </div>

      {/* SMS Fallback Keywords */}
      <section className="rounded-2xl border border-warm-200 bg-white p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-warm-900">
          <MessageSquare className="h-4 w-4 text-plum-700" aria-hidden="true" />
          <span>SMS Fallback Keywords (SIMULATED)</span>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void sendSmsKeyword('HELP')}
            className="touch-target flex-1 rounded-xl border border-warm-300 px-3 py-2 text-xs font-semibold"
          >
            Send “HELP”
          </button>
          <button
            type="button"
            onClick={() => void sendSmsKeyword('SAFE')}
            className="touch-target flex-1 rounded-xl border border-warm-300 px-3 py-2 text-xs font-semibold"
          >
            Send “SAFE”
          </button>
        </div>
        {smsReply && (
          <p className="rounded-xl bg-warm-50 p-2.5 font-mono text-xs text-warm-900">
            {smsReply}
          </p>
        )}
      </section>
    </div>
  );
}
