import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useTheme } from '../context/ThemeContext';
import {
  FaRobot, FaTimes, FaPaperPlane, FaTrash,
  FaHospital, FaUserMd, FaHeartbeat, FaBrain,
  FaClock, FaBolt
} from 'react-icons/fa';

const QUICK_PROMPTS = [
  { icon: <FaUserMd />,   text: 'Which doctor for heart issues?' },
  { icon: <FaHeartbeat />,text: 'Symptoms of diabetes?' },
  { icon: <FaHospital />, text: 'How to book an appointment?' },
  { icon: <FaBrain />,    text: 'Tips for mental health?' },
];

/* ── Typewriter hook ── */
function useTypewriter(text, speed = 18) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed('');
    setDone(false);
    if (!text) return;
    let i = 0;
    const id = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) { clearInterval(id); setDone(true); }
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);

  return { displayed, done };
}

/* ── Analyzing indicator with live elapsed time ── */
function AnalyzingIndicator({ dark, startTime }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setElapsed(((Date.now() - startTime) / 1000).toFixed(1));
    }, 100);
    return () => clearInterval(id);
  }, [startTime]);

  const border = dark ? 'rgba(99,102,241,0.25)' : 'rgba(99,102,241,0.2)';
  const bg     = dark ? 'rgba(99,102,241,0.12)' : 'rgba(99,102,241,0.08)';

  return (
    <div className="flex gap-2.5 mb-4">
      {/* Bot avatar — spinning */}
      <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
        style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)' }}>
        <FaRobot className="text-white text-xs animate-spin" style={{ animationDuration: '1.5s' }} />
      </div>

      <div className="px-4 py-3 rounded-2xl rounded-tl-sm"
        style={{ background: bg, border: `1px solid ${border}`, minWidth: '180px' }}>

        {/* Status label */}
        <div className="flex items-center gap-2 mb-2">
          <FaBrain style={{ color: '#a5b4fc', fontSize: '11px' }} />
          <span className="text-xs font-semibold" style={{ color: '#a5b4fc' }}>
            Analyzing your question...
          </span>
        </div>

        {/* Animated bars */}
        <div className="flex items-end gap-1 mb-2" style={{ height: '20px' }}>
          {[0,1,2,3,4,5,6].map(i => (
            <div key={i} className="rounded-full"
              style={{
                width: '3px',
                background: 'linear-gradient(180deg,#6366f1,#a855f7)',
                animation: `barPulse 1s ease-in-out infinite`,
                animationDelay: `${i * 0.1}s`,
                minHeight: '4px',
              }} />
          ))}
        </div>

        {/* Elapsed time */}
        <div className="flex items-center gap-1.5">
          <FaClock style={{ color: '#475569', fontSize: '9px' }} />
          <span className="text-xs font-mono" style={{ color: '#64748b' }}>
            {elapsed}s
          </span>
          <span className="text-xs" style={{ color: '#334155' }}>elapsed</span>
        </div>
      </div>
    </div>
  );
}

/* ── Single message bubble ── */
function Message({ msg, dark, isLatestBot }) {
  const isBot = msg.role === 'assistant';
  const { displayed, done } = useTypewriter(
    isBot && isLatestBot ? msg.content : null,
    12
  );
  const content = (isBot && isLatestBot) ? displayed : msg.content;
  const border  = dark ? 'rgba(99,102,241,0.25)' : 'rgba(99,102,241,0.2)';

  const renderContent = (text) =>
    text.split('\n').map((line, i) => {
      if (!line.trim()) return <br key={i} />;
      if (/^\*\*(.+)\*\*$/.test(line))
        return <p key={i} className="font-bold mb-1">{line.replace(/\*\*/g, '')}</p>;
      if (line.startsWith('- ') || line.startsWith('• '))
        return (
          <p key={i} className="flex gap-1.5 mb-0.5">
            <span style={{ color: '#a5b4fc', flexShrink: 0 }}>•</span>
            <span>{line.slice(2).replace(/\*\*(.*?)\*\*/g, '$1')}</span>
          </p>
        );
      return <p key={i} className="mb-0.5">{line.replace(/\*\*(.*?)\*\*/g, '$1')}</p>;
    });

  return (
    <div className={`flex gap-2.5 ${isBot ? '' : 'flex-row-reverse'} mb-4`}>
      {isBot && (
        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)' }}>
          <FaRobot className="text-white text-xs" />
        </div>
      )}

      <div className="max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed"
        style={{
          borderRadius: isBot ? '18px 18px 18px 4px' : '18px 18px 4px 18px',
          background: isBot
            ? (dark ? 'rgba(99,102,241,0.12)' : 'rgba(99,102,241,0.08)')
            : 'linear-gradient(135deg,#6366f1,#8b5cf6)',
          border: isBot ? `1px solid ${border}` : 'none',
          color: isBot ? (dark ? '#e2e8f0' : '#1e293b') : '#fff',
          boxShadow: isBot ? 'none' : '0 4px 15px rgba(99,102,241,0.35)',
        }}>

        {renderContent(content)}

        {/* Cursor blink while typing */}
        {isBot && isLatestBot && !done && (
          <span className="inline-block w-0.5 h-3.5 ml-0.5 align-middle rounded-full"
            style={{ background: '#a5b4fc', animation: 'cursorBlink 0.7s step-end infinite' }} />
        )}

        {/* Footer: time + response duration */}
        <div className="flex items-center gap-2 mt-2 opacity-50">
          <FaClock style={{ fontSize: '9px' }} />
          <span className="text-xs">
            {new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          {isBot && msg.duration && (
            <>
              <span className="text-xs">•</span>
              <FaBolt style={{ fontSize: '9px', color: '#fbbf24' }} />
              <span className="text-xs">{msg.duration}s</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Main ChatBot ── */
export default function ChatBot() {
  const { dark } = useTheme();
  const [open, setOpen]       = useState(false);
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Hello! I'm MediBot 👋\n\nI'm your AI medical assistant for MediCare HMS. I can help you with:\n- Doctor recommendations & specializations\n- Health questions & symptoms\n- Hospital appointments & departments\n- General medical advice\n\nHow can I assist you today?",
    time: Date.now(),
  }]);
  const [input,   setInput]   = useState('');
  const [loading, setLoading] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 300);
  }, [open]);

  const sendMessage = useCallback(async (text) => {
    const userText = (text || input).trim();
    if (!userText || loading) return;
    setInput('');

    const userMsg = { role: 'user', content: userText, time: Date.now() };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setLoading(true);
    const t0 = Date.now();
    setStartTime(t0);

    try {
      const res  = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updated.map(m => ({ role: m.role, content: m.content })) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Server error');

      const duration = ((Date.now() - t0) / 1000).toFixed(1);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.reply || 'Sorry, no response received.',
        time: Date.now(),
        duration,
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ ${err.message || 'Connection error. Please try again.'}`,
        time: Date.now(),
      }]);
    } finally {
      setLoading(false);
      setStartTime(null);
    }
  }, [input, loading, messages]);

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const clearChat = () => setMessages([{
    role: 'assistant',
    content: 'Chat cleared! How can I help you today?',
    time: Date.now(),
  }]);

  /* theme tokens */
  const bg          = dark ? '#0d1225' : '#ffffff';
  const border      = dark ? 'rgba(99,102,241,0.25)' : 'rgba(99,102,241,0.2)';
  const headerBg    = dark ? 'rgba(99,102,241,0.1)'  : 'rgba(99,102,241,0.06)';
  const inputBg     = dark ? 'rgba(255,255,255,0.05)': 'rgba(0,0,0,0.04)';
  const inputBorder = dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  const inputColor  = dark ? '#e2e8f0' : '#1e293b';
  const subText     = dark ? '#64748b' : '#94a3b8';
  const chatBg      = dark ? '#0a0e1a' : '#f8fafc';
  const nameColor   = dark ? '#f1f5f9' : '#1e293b';

  /* index of latest bot message */
  const latestBotIdx = messages.reduce((acc, m, i) => m.role === 'assistant' ? i : acc, -1);

  return (
    <>
      <style>{`
        @keyframes barPulse {
          0%,100% { height: 4px;  opacity: 0.4; }
          50%      { height: 20px; opacity: 1;   }
        }
        @keyframes cursorBlink {
          0%,100% { opacity: 1; }
          50%     { opacity: 0; }
        }
      `}</style>

      {/* Floating Button */}
      <button onClick={() => setOpen(o => !o)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 animate-pulse-glow"
        style={{
          background: 'linear-gradient(135deg,#6366f1,#a855f7)',
          boxShadow: '0 8px 30px rgba(99,102,241,0.5)',
          transform: open ? 'scale(0.9) rotate(10deg)' : 'scale(1)',
        }}>
        {open
          ? <FaTimes className="text-white text-lg" />
          : <FaRobot className="text-white text-xl" />}
      </button>

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-[360px] sm:w-[400px] rounded-2xl overflow-hidden animate-scale-in"
          style={{ background: bg, border: `1px solid ${border}`, boxShadow: '0 25px 80px rgba(0,0,0,0.4)', maxHeight: '580px', display: 'flex', flexDirection: 'column' }}>

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3.5 flex-shrink-0"
            style={{ background: headerBg, borderBottom: `1px solid ${border}` }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)' }}>
                <FaRobot className="text-white text-sm" />
              </div>
              <div>
                <p className="font-bold text-sm" style={{ color: nameColor }}>MediBot AI</p>
                <div className="flex items-center gap-1.5">
                  {loading ? (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#f59e0b' }} />
                      <span className="text-xs font-medium" style={{ color: '#f59e0b' }}>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                      <span className="text-xs" style={{ color: subText }}>Online • Groq AI</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={clearChat}
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171' }}
                title="Clear chat">
                <FaTrash className="text-xs" />
              </button>
              <button onClick={() => setOpen(false)}
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)', color: subText }}>
                <FaTimes className="text-xs" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4" style={{ background: chatBg, minHeight: 0 }}>
            {messages.map((msg, i) => (
              <Message key={i} msg={msg} dark={dark} isLatestBot={i === latestBotIdx} />
            ))}
            {loading && startTime && (
              <AnalyzingIndicator dark={dark} startTime={startTime} />
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Prompts */}
          {messages.length <= 1 && (
            <div className="px-3 py-2 flex gap-2 overflow-x-auto flex-shrink-0"
              style={{ borderTop: `1px solid ${border}` }}>
              {QUICK_PROMPTS.map((q, i) => (
                <button key={i} onClick={() => sendMessage(q.text)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex-shrink-0"
                  style={{
                    background: dark ? 'rgba(99,102,241,0.12)' : 'rgba(99,102,241,0.08)',
                    border: `1px solid ${border}`,
                    color: dark ? '#a5b4fc' : '#6366f1',
                  }}>
                  <span style={{ fontSize: '10px' }}>{q.icon}</span>
                  {q.text}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="px-3 py-3 flex-shrink-0" style={{ borderTop: `1px solid ${border}` }}>
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                disabled={loading}
                placeholder={loading ? 'MediBot is thinking...' : 'Ask about doctors, health, appointments...'}
                className="flex-1 px-3.5 py-2.5 rounded-xl text-sm resize-none outline-none transition-all"
                style={{
                  background: inputBg,
                  border: `1px solid ${loading ? 'rgba(99,102,241,0.3)' : inputBorder}`,
                  color: inputColor,
                  maxHeight: '100px',
                  lineHeight: '1.5',
                  opacity: loading ? 0.6 : 1,
                }}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200"
                style={{
                  background: input.trim() && !loading
                    ? 'linear-gradient(135deg,#6366f1,#a855f7)'
                    : dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
                  boxShadow: input.trim() && !loading ? '0 4px 15px rgba(99,102,241,0.4)' : 'none',
                  color: input.trim() && !loading ? '#fff' : subText,
                }}>
                {loading
                  ? <FaRobot className="text-xs animate-spin" style={{ animationDuration: '1.5s' }} />
                  : <FaPaperPlane className="text-sm" />}
              </button>
            </div>
            <p className="text-center text-xs mt-2" style={{ color: dark ? '#334155' : '#cbd5e1' }}>
              MediBot may make mistakes. Always consult a real doctor.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
