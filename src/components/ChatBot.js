import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useTheme } from '../context/ThemeContext';
import { Activity, AlertTriangle, Bot, Brain, Check, ChevronLeft, Clock, History, Hospital, MessageSquare, Mic, MicOff, Plus, Send, Square, Stethoscope, Trash2, Volume2, VolumeX, X, Zap } from 'lucide-react';


/* ─────────── Constants ─────────── */
const STORAGE_KEY = 'medibot_chat_history';
const ACTIVE_KEY  = 'medibot_active_chat';

const WELCOME_MSG = {
  role: 'assistant',
  content: "Hello! I'm MediBot 👋\n\nI'm your AI medical assistant for MediCare HMS. I can help you with:\n- Doctor recommendations & specializations\n- Health questions & symptoms\n- Hospital appointments & departments\n- General medical advice\n\nHow can I assist you today?",
  time: Date.now(),
};

const SUGGESTION_CARDS = [
  { icon: <Stethoscope />,    category: 'Doctors',       title: 'Find the right doctor', subtitle: 'for heart issues',      prompt: 'Which doctor should I see for heart issues?',                   color: '#06b6d4', bg: 'rgba(6,182,212,0.1)'   },
  { icon: <Activity />, category: 'Health',         title: 'Learn about diabetes',  subtitle: 'symptoms & causes',     prompt: 'What are the symptoms and causes of diabetes?',                 color: '#ef4444', bg: 'rgba(239,68,68,0.1)'   },
  { icon: <Hospital />,  category: 'Appointments',   title: 'Book an appointment',   subtitle: 'step-by-step guide',    prompt: 'How do I book a hospital appointment?',                         color: '#10b981', bg: 'rgba(16,185,129,0.1)'  },
  { icon: <Brain />,     category: 'Wellness',       title: 'Mental health tips',    subtitle: 'daily habits & advice', prompt: 'What are some practical tips for better mental health?',         color: '#a855f7', bg: 'rgba(168,85,247,0.1)'  },
];

/* ─────────── Helpers ─────────── */
function loadHistory() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; } }
function saveHistory(h) { localStorage.setItem(STORAGE_KEY, JSON.stringify(h)); }
function loadActive()  { try { return JSON.parse(localStorage.getItem(ACTIVE_KEY) || 'null'); } catch { return null; } }
function saveActive(m) { localStorage.setItem(ACTIVE_KEY, JSON.stringify(m)); }
function chatTitle(messages) {
  const first = messages.find(m => m.role === 'user');
  if (!first) return 'New Conversation';
  return first.content.length > 40 ? first.content.slice(0, 40) + '…' : first.content;
}
function formatDate(ts) {
  const d = new Date(ts), now = new Date(), diff = now - d;
  if (diff < 60000)     return 'Just now';
  if (diff < 3600000)   return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000)  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (diff < 172800000) return 'Yesterday';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

/* ─────────── Typewriter hook ─────────── */
function useTypewriter(text, speed = 14) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);
  useEffect(() => {
    setDisplayed(''); setDone(false);
    if (!text) return;
    let i = 0;
    const id = setInterval(() => { i++; setDisplayed(text.slice(0, i)); if (i >= text.length) { clearInterval(id); setDone(true); } }, speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return { displayed, done };
}

/* ─────────── Animated SVG Orb (welcome screen hero) ─────────── */
function AnimatedOrb({ dark, isListening, isSpeaking }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: 120, height: 120 }}>
      {/* Outer pulse rings */}
      {(isListening || isSpeaking) && (
        <>
          <div className="absolute rounded-full" style={{
            width: 120, height: 120,
            background: isListening ? 'rgba(99,102,241,0.15)' : 'rgba(168,85,247,0.15)',
            animation: 'orbRing1 1.8s ease-out infinite',
          }} />
          <div className="absolute rounded-full" style={{
            width: 100, height: 100,
            background: isListening ? 'rgba(99,102,241,0.2)' : 'rgba(168,85,247,0.2)',
            animation: 'orbRing2 1.8s ease-out infinite 0.3s',
          }} />
        </>
      )}
      {/* Idle glow ring */}
      {!isListening && !isSpeaking && (
        <div className="absolute rounded-full" style={{
          width: 90, height: 90,
          background: 'rgba(99,102,241,0.1)',
          animation: 'orbIdle 3s ease-in-out infinite',
        }} />
      )}

      {/* Main SVG orb */}
      <svg width="76" height="76" viewBox="0 0 76 76" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ position: 'relative', zIndex: 1 }}>
        <defs>
          <radialGradient id="orbGrad" cx="35%" cy="30%" r="65%">
            <stop offset="0%"   stopColor={isListening ? '#f59e0b' : isSpeaking ? '#10b981' : '#818cf8'} />
            <stop offset="50%"  stopColor={isListening ? '#ef4444' : isSpeaking ? '#6366f1' : '#6366f1'} />
            <stop offset="100%" stopColor={isListening ? '#dc2626' : isSpeaking ? '#a855f7' : '#a855f7'} />
          </radialGradient>
          <radialGradient id="shineGrad" cx="30%" cy="25%" r="40%">
            <stop offset="0%"  stopColor="rgba(255,255,255,0.45)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Shadow */}
        <ellipse cx="38" cy="68" rx="22" ry="5" fill="rgba(99,102,241,0.25)" style={{ animation: 'orbShadow 3s ease-in-out infinite' }} />

        {/* Main sphere */}
        <circle cx="38" cy="36" r="30" fill="url(#orbGrad)" filter="url(#glow)"
          style={{ animation: isListening ? 'orbPulseRed 0.6s ease-in-out infinite alternate' : isSpeaking ? 'orbPulseGreen 0.8s ease-in-out infinite alternate' : 'orbFloat 3s ease-in-out infinite' }} />

        {/* Shine highlight */}
        <circle cx="38" cy="36" r="30" fill="url(#shineGrad)" />

        {/* Waveform bars (shown when listening or speaking) */}
        {(isListening || isSpeaking) && (
          <g transform="translate(20, 28)">
            {[0,1,2,3,4,5,6].map(i => (
              <rect key={i} x={i * 5.5} y={0} width="3.5" height="20" rx="2"
                fill="rgba(255,255,255,0.85)"
                style={{ animation: `wave 0.8s ease-in-out infinite`, animationDelay: `${i * 0.1}s`, transformOrigin: `${i * 5.5 + 1.75}px 10px` }} />
            ))}
          </g>
        )}

        {/* Robot face (shown when idle) */}
        {!isListening && !isSpeaking && (
          <g>
            {/* Eyes */}
            <circle cx="30" cy="32" r="4" fill="rgba(255,255,255,0.9)" style={{ animation: 'eyeBlink 4s ease-in-out infinite' }} />
            <circle cx="46" cy="32" r="4" fill="rgba(255,255,255,0.9)" style={{ animation: 'eyeBlink 4s ease-in-out infinite 0.1s' }} />
            <circle cx="31" cy="31" r="1.5" fill="rgba(99,102,241,0.8)" />
            <circle cx="47" cy="31" r="1.5" fill="rgba(99,102,241,0.8)" />
            {/* Smile */}
            <path d="M 28 42 Q 38 50 48 42" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5" strokeLinecap="round" fill="none" style={{ animation: 'smile 3s ease-in-out infinite' }} />
          </g>
        )}
      </svg>
    </div>
  );
}

/* ─────────── Voice Waveform Bar (mic active indicator) ─────────── */
function VoiceWaveform({ active, color = '#6366f1' }) {
  if (!active) return null;
  return (
    <div className="flex items-center gap-0.5" style={{ height: 20 }}>
      {[0,1,2,3,4,5,6,7].map(i => (
        <div key={i} style={{
          width: 3, borderRadius: 2,
          background: color,
          animation: `wave 0.8s ease-in-out infinite`,
          animationDelay: `${i * 0.09}s`,
          minHeight: 3,
        }} />
      ))}
    </div>
  );
}

/* ─────────── Analyzing indicator ─────────── */
function AnalyzingIndicator({ dark, startTime }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setElapsed(((Date.now() - startTime) / 1000).toFixed(1)), 100);
    return () => clearInterval(id);
  }, [startTime]);
  const border = dark ? 'rgba(99,102,241,0.25)' : 'rgba(99,102,241,0.2)';
  const bg     = dark ? 'rgba(99,102,241,0.12)' : 'rgba(99,102,241,0.08)';
  return (
    <div className="flex gap-2.5 mb-4">
      <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
        style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)' }}>
        <Bot className="text-white text-xs" style={{ animation: 'spin 1.5s linear infinite' }} />
      </div>
      <div className="px-4 py-3 rounded-2xl rounded-tl-sm"
        style={{ background: bg, border: `1px solid ${border}`, minWidth: '180px' }}>
        <div className="flex items-center gap-2 mb-2">
          <Brain style={{ color: '#a5b4fc', fontSize: '11px' }} />
          <span className="text-xs font-semibold" style={{ color: '#a5b4fc' }}>Analyzing your question...</span>
        </div>
        <div className="flex items-end gap-1 mb-2" style={{ height: '20px' }}>
          {[0,1,2,3,4,5,6].map(i => (
            <div key={i} className="rounded-full"
              style={{ width: '3px', background: 'linear-gradient(180deg,#6366f1,#a855f7)', animation: `barPulse 1s ease-in-out infinite`, animationDelay: `${i * 0.1}s`, minHeight: '4px' }} />
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <Clock style={{ color: '#475569', fontSize: '9px' }} />
          <span className="text-xs font-mono" style={{ color: '#64748b' }}>{elapsed}s</span>
          <span className="text-xs" style={{ color: '#334155' }}>elapsed</span>
        </div>
      </div>
    </div>
  );
}

/* ─────────── Message bubble ─────────── */
function Message({ msg, dark, isLatestBot, onSpeak, isSpeaking }) {
  const isBot = msg.role === 'assistant';
  const { displayed, done } = useTypewriter(isBot && isLatestBot ? msg.content : null, 12);
  const content = (isBot && isLatestBot) ? displayed : msg.content;
  const border  = dark ? 'rgba(99,102,241,0.25)' : 'rgba(99,102,241,0.2)';

  const renderContent = (text) =>
    text.split('\n').map((line, i) => {
      if (!line.trim()) return <br key={i} />;
      if (/^\*\*(.+)\*\*$/.test(line)) return <p key={i} className="font-bold mb-1">{line.replace(/\*\*/g, '')}</p>;
      if (line.startsWith('- ') || line.startsWith('• '))
        return <p key={i} className="flex gap-1.5 mb-0.5"><span style={{ color: '#a5b4fc', flexShrink: 0 }}>•</span><span>{line.slice(2).replace(/\*\*(.*?)\*\*/g, '$1')}</span></p>;
      return <p key={i} className="mb-0.5">{line.replace(/\*\*(.*?)\*\*/g, '$1')}</p>;
    });

  return (
    <div className={`flex gap-2.5 ${isBot ? '' : 'flex-row-reverse'} mb-4`}>
      {isBot && (
        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)' }}>
          <Bot className="text-white text-xs" />
        </div>
      )}
      <div className="max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed"
        style={{
          borderRadius: isBot ? '18px 18px 18px 4px' : '18px 18px 4px 18px',
          background: isBot ? (dark ? 'rgba(99,102,241,0.12)' : 'rgba(99,102,241,0.08)') : 'linear-gradient(135deg,#6366f1,#8b5cf6)',
          border: isBot ? `1px solid ${border}` : 'none',
          color: isBot ? (dark ? '#e2e8f0' : '#1e293b') : '#fff',
          boxShadow: isBot ? 'none' : '0 4px 15px rgba(99,102,241,0.35)',
        }}>
        {renderContent(content)}
        {isBot && isLatestBot && !done && (
          <span className="inline-block w-0.5 h-3.5 ml-0.5 align-middle rounded-full"
            style={{ background: '#a5b4fc', animation: 'cursorBlink 0.7s step-end infinite' }} />
        )}
        <div className="flex items-center gap-2 mt-2 opacity-60">
          <Clock style={{ fontSize: '9px' }} />
          <span className="text-xs">{new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          {isBot && msg.duration && (
            <><span className="text-xs">•</span><Zap style={{ fontSize: '9px', color: '#fbbf24' }} /><span className="text-xs">{msg.duration}s</span></>
          )}
          {/* Speaker button for bot messages */}
          {isBot && done !== false && (
            <button onClick={() => onSpeak(msg.content)}
              className="ml-1 flex items-center justify-center rounded-full transition-all"
              style={{ width: 18, height: 18, background: isSpeaking ? 'rgba(16,185,129,0.2)' : 'rgba(99,102,241,0.15)', color: isSpeaking ? '#10b981' : '#a5b4fc' }}
              title="Read aloud">
              {isSpeaking ? <Volume2 style={{ fontSize: '8px' }} /> : <Volume2 style={{ fontSize: '8px' }} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────── Confirm Dialog ─────────── */
function ConfirmDialog({ dark, message, onConfirm, onCancel }) {
  const bg = dark ? '#0d1225' : '#ffffff', border = dark ? 'rgba(99,102,241,0.3)' : 'rgba(99,102,241,0.2)';
  const text = dark ? '#e2e8f0' : '#1e293b', sub = dark ? '#64748b' : '#94a3b8';
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)', borderRadius: '16px' }}>
      <div className="rounded-2xl p-5 w-full max-w-[260px]"
        style={{ background: bg, border: `1px solid ${border}`, boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle style={{ color: '#f59e0b', fontSize: '16px' }} />
          <p className="font-bold text-sm" style={{ color: text }}>Confirm Action</p>
        </div>
        <p className="text-xs mb-4 leading-relaxed" style={{ color: sub }}>{message}</p>
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 py-2 rounded-xl text-xs font-semibold"
            style={{ background: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)', color: sub }}>Cancel</button>
          <button onClick={onConfirm} className="flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
            style={{ background: 'linear-gradient(135deg,#ef4444,#dc2626)', color: '#fff', boxShadow: '0 4px 15px rgba(239,68,68,0.3)' }}>
            <Check style={{ fontSize: '10px' }} /> Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────── History Panel ─────────── */
function HistoryPanel({ dark, history, onLoad, onDelete, onClose, onClearAll }) {
  const bg = dark ? '#0d1225' : '#ffffff', border = dark ? 'rgba(99,102,241,0.2)' : 'rgba(99,102,241,0.15)';
  const text = dark ? '#e2e8f0' : '#1e293b', sub = dark ? '#64748b' : '#94a3b8';
  const itemBg = dark ? 'rgba(255,255,255,0.04)' : 'rgba(99,102,241,0.04)';
  const itemHover = dark ? 'rgba(99,102,241,0.12)' : 'rgba(99,102,241,0.08)';
  const [hoveredIdx, setHoveredIdx] = useState(null);
  return (
    <div className="absolute inset-0 z-10 flex flex-col rounded-2xl overflow-hidden" style={{ background: bg }}>
      <div className="flex items-center justify-between px-4 py-3.5 flex-shrink-0"
        style={{ borderBottom: `1px solid ${border}`, background: dark ? 'rgba(99,102,241,0.08)' : 'rgba(99,102,241,0.04)' }}>
        <div className="flex items-center gap-2.5">
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)', color: sub }}>
            <ChevronLeft className="text-xs" />
          </button>
          <div>
            <p className="font-bold text-sm" style={{ color: text }}>Chat History</p>
            <p className="text-xs" style={{ color: sub }}>{history.length} conversation{history.length !== 1 ? 's' : ''} saved</p>
          </div>
        </div>
        {history.length > 0 && (
          <button onClick={onClearAll} className="px-2.5 py-1 rounded-lg text-xs font-semibold"
            style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>Clear All</button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 py-12">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: dark ? 'rgba(99,102,241,0.1)' : 'rgba(99,102,241,0.06)' }}>
              <History style={{ color: '#6366f1', fontSize: '22px' }} />
            </div>
            <p className="text-sm font-semibold" style={{ color: text }}>No history yet</p>
            <p className="text-xs text-center px-4" style={{ color: sub }}>Start a new chat and it will be saved here automatically.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {[...history].reverse().map((chat, idx) => {
              const realIdx = history.length - 1 - idx;
              return (
                <div key={chat.id} className="rounded-xl p-3 cursor-pointer transition-all group"
                  style={{ background: hoveredIdx === idx ? itemHover : itemBg, border: `1px solid ${hoveredIdx === idx ? 'rgba(99,102,241,0.3)' : 'transparent'}` }}
                  onMouseEnter={() => setHoveredIdx(idx)} onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => onLoad(chat)}>
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)' }}>
                      <MessageSquare style={{ color: '#fff', fontSize: '10px' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate mb-0.5" style={{ color: text }}>{chat.title}</p>
                      <div className="flex items-center gap-1.5">
                        <Clock style={{ color: sub, fontSize: '8px' }} />
                        <span className="text-xs" style={{ color: sub }}>{formatDate(chat.savedAt)}</span>
                        <span className="text-xs" style={{ color: sub }}>•</span>
                        <span className="text-xs" style={{ color: sub }}>{chat.messages.length} msg{chat.messages.length !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                    <button onClick={e => { e.stopPropagation(); onDelete(realIdx); }}
                      className="w-6 h-6 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
                      style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171' }}>
                      <Trash2 style={{ fontSize: '9px' }} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────── Main ChatBot ─────────── */
export default function ChatBot() {
  const { dark } = useTheme();

  /* ── State ── */
  const [open,       setOpen]       = useState(false);
  const [view,       setView]       = useState('chat');
  const [messages,   setMessages]   = useState(() => loadActive() || [WELCOME_MSG]);
  const [history,    setHistory]    = useState(loadHistory);
  const [input,      setInput]      = useState('');
  const [loading,    setLoading]    = useState(false);
  const [startTime,  setStartTime]  = useState(null);
  const [confirm,    setConfirm]    = useState(null);
  const [listening,  setListening]  = useState(false);      // mic is on
  const [voiceOn,    setVoiceOn]    = useState(true);       // TTS enabled
  const [speaking,   setSpeaking]   = useState(false);      // TTS playing
  const [transcript, setTranscript] = useState('');         // live mic text

  const bottomRef  = useRef(null);
  const inputRef   = useRef(null);
  const recognRef  = useRef(null);   // SpeechRecognition instance
  const synthRef   = useRef(window.speechSynthesis);

  /* ── Persist active chat ── */
  useEffect(() => { saveActive(messages); }, [messages]);

  /* ── Auto-scroll ── */
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  /* ── Focus ── */
  useEffect(() => { if (open && view === 'chat') setTimeout(() => inputRef.current?.focus(), 300); }, [open, view]);

  /* ── Cleanup speech on close ── */
  useEffect(() => {
    if (!open) {
      stopListening();
      synthRef.current?.cancel();
      setSpeaking(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  /* ─── Voice Input (Speech-to-Text) ─── */
  const startListening = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert('Your browser does not support voice input. Please use Chrome.'); return; }

    synthRef.current?.cancel(); // stop TTS if playing
    setSpeaking(false);

    const recognition = new SR();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart  = () => { setListening(true); setTranscript(''); };
    recognition.onend    = () => { setListening(false); setTranscript(''); };
    recognition.onerror  = () => { setListening(false); setTranscript(''); };

    recognition.onresult = (e) => {
      let interim = '';
      let final   = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += t;
        else interim += t;
      }
      setTranscript(interim || final);
      if (final) {
        setInput(final.trim());
        setTranscript('');
        setListening(false);
      }
    };

    recognRef.current = recognition;
    recognition.start();
  }, []);

  const stopListening = useCallback(() => {
    recognRef.current?.stop();
    recognRef.current = null;
    setListening(false);
    setTranscript('');
  }, []);

  const toggleMic = () => { if (listening) stopListening(); else startListening(); };

  /* ─── Voice Output (Text-to-Speech) ─── */
  const speak = useCallback((text) => {
    if (!voiceOn || !window.speechSynthesis) return;
    synthRef.current.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate  = 0.95;
    utt.pitch = 1.05;
    utt.volume = 1;

    // Pick a good voice (Alexa-like US Female)
    const voices = synthRef.current.getVoices();
    const preferred = voices.find(v => v.name.includes('Samantha') && v.lang.includes('en-US'))
      || voices.find(v => v.name.includes('Google US English'))
      || voices.find(v => v.name.includes('Zira')) // Windows built-in US female
      || voices.find(v => v.name.includes('Natural') && v.lang.includes('en-US'))
      || voices.find(v => v.lang === 'en-US' && v.name.includes('Female'))
      || voices.find(v => v.lang.startsWith('en'))
      || voices[0];
    if (preferred) utt.voice = preferred;

    utt.onstart = () => setSpeaking(true);
    utt.onend   = () => setSpeaking(false);
    utt.onerror = () => setSpeaking(false);
    synthRef.current.speak(utt);
  }, [voiceOn]);

  const stopSpeaking = () => { synthRef.current?.cancel(); setSpeaking(false); };

  /* ── Save to history ── */
  const saveCurrentToHistory = useCallback((msgs) => {
    if (!msgs.some(m => m.role === 'user')) return;
    const entry = { id: Date.now(), title: chatTitle(msgs), savedAt: Date.now(), messages: msgs };
    const updated = [...history, entry];
    setHistory(updated); saveHistory(updated);
  }, [history]);

  /* ── New Chat ── */
  const handleNewChat = () => {
    const hasUser = messages.some(m => m.role === 'user');
    if (hasUser) {
      setConfirm({
        message: 'Save current conversation to history and start a new chat?',
        onConfirm: () => {
          saveCurrentToHistory(messages);
          const fresh = [{ ...WELCOME_MSG, time: Date.now() }];
          setMessages(fresh); saveActive(fresh); setConfirm(null); setView('chat');
        },
      });
    } else {
      const fresh = [{ ...WELCOME_MSG, time: Date.now() }];
      setMessages(fresh); saveActive(fresh); setView('chat');
    }
  };

  /* ── Clear Chat ── */
  const handleClearChat = () => {
    setConfirm({
      message: 'This will permanently delete the current conversation. Are you sure?',
      onConfirm: () => {
        const fresh = [{ role: 'assistant', content: 'Chat cleared! How can I help you today?', time: Date.now() }];
        setMessages(fresh); setConfirm(null);
      },
    });
  };

  /* ── Load history ── */
  const handleLoadHistory = (chat) => {
    const hasUser = messages.some(m => m.role === 'user');
    const load = () => { setMessages(chat.messages); saveActive(chat.messages); setView('chat'); setConfirm(null); };
    if (hasUser) { setConfirm({ message: 'Save current chat and load this one?', onConfirm: () => { saveCurrentToHistory(messages); load(); } }); setView('chat'); }
    else load();
  };

  const handleDeleteHistory = (idx) => {
    const updated = history.filter((_, i) => i !== idx);
    setHistory(updated); saveHistory(updated);
  };

  const handleClearAllHistory = () => {
    setConfirm({
      message: 'Delete all saved chat history? This cannot be undone.',
      onConfirm: () => { setHistory([]); saveHistory([]); setConfirm(null); },
    });
  };

  /* ── Send message ── */
  const sendMessage = useCallback(async (text) => {
    const userText = (text || input).trim();
    if (!userText || loading) return;
    setInput('');
    stopListening();
    synthRef.current?.cancel(); setSpeaking(false);

    const userMsg = { role: 'user', content: userText, time: Date.now() };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setLoading(true);
    const t0 = Date.now(); setStartTime(t0);

    try {
      const res  = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updated.map(m => ({ role: m.role, content: m.content })) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Server error');
      const duration = ((Date.now() - t0) / 1000).toFixed(1);
      const reply = data.reply || 'Sorry, no response received.';
      setMessages(prev => [...prev, { role: 'assistant', content: reply, time: Date.now(), duration }]);
      // Auto-speak the response if voice is on
      if (voiceOn) setTimeout(() => speak(reply), 400);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: `⚠️ ${err.message || 'Connection error.'}`, time: Date.now() }]);
    } finally {
      setLoading(false); setStartTime(null);
    }
  }, [input, loading, messages, voiceOn, speak, stopListening]);

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  /* ── Theme ── */
  const bg          = dark ? '#0d1225' : '#ffffff';
  const border      = dark ? 'rgba(99,102,241,0.25)' : 'rgba(99,102,241,0.2)';
  const headerBg    = dark ? 'rgba(99,102,241,0.1)'  : 'rgba(99,102,241,0.06)';
  const inputBg     = dark ? 'rgba(255,255,255,0.05)': 'rgba(0,0,0,0.04)';
  const inputBorder = dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  const inputColor  = dark ? '#e2e8f0' : '#1e293b';
  const subText     = dark ? '#64748b' : '#94a3b8';
  const chatBg      = dark ? '#0a0e1a' : '#f8fafc';
  const nameColor   = dark ? '#f1f5f9' : '#1e293b';

  const latestBotIdx = messages.reduce((acc, m, i) => m.role === 'assistant' ? i : acc, -1);
  const isWelcome = messages.length <= 1;

  return (
    <>
      <style>{`
        @keyframes barPulse  { 0%,100%{height:4px;opacity:.4} 50%{height:20px;opacity:1} }
        @keyframes cursorBlink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes spin      { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes wave      { 0%,100%{transform:scaleY(.3)} 50%{transform:scaleY(1)} }
        @keyframes orbFloat  { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes orbIdle   { 0%,100%{transform:scale(1);opacity:.4} 50%{transform:scale(1.12);opacity:.7} }
        @keyframes orbRing1  { 0%{transform:scale(.6);opacity:.8} 100%{transform:scale(1.4);opacity:0} }
        @keyframes orbRing2  { 0%{transform:scale(.5);opacity:.6} 100%{transform:scale(1.3);opacity:0} }
        @keyframes orbPulseRed   { 0%{r:28} 100%{r:31} }
        @keyframes orbPulseGreen { 0%{r:28} 100%{r:30} }
        @keyframes orbShadow { 0%,100%{rx:22;opacity:.25} 50%{rx:18;opacity:.15} }
        @keyframes eyeBlink  { 0%,90%,100%{ry:4} 95%{ry:1} }
        @keyframes smile     { 0%,100%{d:path("M 28 42 Q 38 50 48 42")} 50%{d:path("M 28 44 Q 38 52 48 44")} }
        @keyframes historySlide { from{opacity:0;transform:translateX(14px)} to{opacity:1;transform:translateX(0)} }
        @keyframes floatIn   { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        .history-panel { animation: historySlide .22s ease; }
        .card-float     { animation: floatIn .3s ease forwards; }
      `}</style>

      {/* ── Floating Button ── */}
      <button onClick={() => setOpen(o => !o)} id="medibot-toggle"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300"
        style={{
          background: listening ? 'linear-gradient(135deg,#ef4444,#dc2626)' : 'linear-gradient(135deg,#6366f1,#a855f7)',
          boxShadow: listening ? '0 8px 30px rgba(239,68,68,0.6)' : '0 8px 30px rgba(99,102,241,0.5)',
          transform: open ? 'scale(0.9) rotate(10deg)' : 'scale(1)',
        }}>
        {open ? <X className="text-white text-lg" /> : listening ? <Mic className="text-white text-xl" style={{ animation: 'orbPulseRed 0.6s ease-in-out infinite alternate' }} /> : <Bot className="text-white text-xl" />}
        {!open && history.length > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-white font-bold flex items-center justify-center"
            style={{ fontSize: '9px', background: 'linear-gradient(135deg,#f59e0b,#ef4444)', boxShadow: '0 2px 8px rgba(239,68,68,0.5)' }}>
            {history.length > 9 ? '9+' : history.length}
          </span>
        )}
      </button>

      {/* ── Chat Window ── */}
      {open && (
        <div id="medibot-window"
          className="fixed bottom-24 right-6 z-50 w-[360px] sm:w-[420px] rounded-2xl overflow-hidden animate-scale-in"
          style={{
            background: bg, border: `1px solid ${border}`,
            boxShadow: '0 25px 80px rgba(0,0,0,0.4)',
            height: 'min(640px, calc(100vh - 120px))',
            display: 'flex', flexDirection: 'column', position: 'fixed',
          }}>

          {confirm && <ConfirmDialog dark={dark} message={confirm.message} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />}

          {view === 'history' && (
            <div className="absolute inset-0 z-10 history-panel">
              <HistoryPanel dark={dark} history={history} onLoad={handleLoadHistory} onDelete={handleDeleteHistory} onClose={() => setView('chat')} onClearAll={handleClearAllHistory} />
            </div>
          )}

          {/* ── Header ── */}
          <div className="flex items-center justify-between px-4 py-3 flex-shrink-0"
            style={{ background: headerBg, borderBottom: `1px solid ${border}` }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center relative"
                style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)' }}>
                <Bot className="text-white text-sm" />
                {speaking && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 flex items-center justify-center"
                    style={{ background: '#10b981', borderColor: bg }}>
                    <Volume2 style={{ fontSize: '5px', color: '#fff' }} />
                  </span>
                )}
              </div>
              <div>
                <p className="font-bold text-sm" style={{ color: nameColor }}>MediBot AI</p>
                <div className="flex items-center gap-1.5">
                  {listening ? (
                    <><span className="w-1.5 h-1.5 rounded-full" style={{ background: '#ef4444', animation: 'orbPulseRed .5s ease-in-out infinite alternate' }} /><VoiceWaveform active={true} color="#ef4444" /><span className="text-xs font-medium" style={{ color: '#ef4444' }}>Listening…</span></>
                  ) : speaking ? (
                    <><span className="w-1.5 h-1.5 rounded-full" style={{ background: '#10b981', animation: 'wave .8s ease-in-out infinite' }} /><VoiceWaveform active={true} color="#10b981" /><span className="text-xs font-medium" style={{ color: '#10b981' }}>Speaking…</span></>
                  ) : loading ? (
                    <><span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#f59e0b' }} /><span className="text-xs font-medium" style={{ color: '#f59e0b' }}>Analyzing…</span></>
                  ) : (
                    <><span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /><span className="text-xs" style={{ color: subText }}>Online • Groq AI</span></>
                  )}
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-1.5">
              {/* Voice on/off */}
              <button onClick={() => { if (voiceOn) { stopSpeaking(); } setVoiceOn(v => !v); }}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                style={{ background: voiceOn ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.1)', color: voiceOn ? '#10b981' : '#f87171' }}
                title={voiceOn ? 'Disable AI voice' : 'Enable AI voice'}>
                {voiceOn ? <Volume2 className="text-xs" /> : <VolumeX className="text-xs" />}
              </button>

              {/* History */}
              <button onClick={() => setView(v => v === 'history' ? 'chat' : 'history')}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-all relative"
                style={{ background: view === 'history' ? 'rgba(99,102,241,0.22)' : 'rgba(99,102,241,0.1)', color: '#a5b4fc', boxShadow: view === 'history' ? '0 0 0 1.5px rgba(99,102,241,0.4)' : 'none' }}
                title="Chat History">
                <History className="text-xs" />
                {history.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full text-white font-bold flex items-center justify-center"
                    style={{ fontSize: '7px', background: '#6366f1' }}>{history.length > 9 ? '9+' : history.length}</span>
                )}
              </button>

              {/* New Chat */}
              <button onClick={handleNewChat} className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981' }} title="New Chat">
                <Plus className="text-xs" />
              </button>

              {/* Clear */}
              <button onClick={handleClearChat} className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171' }} title="Clear chat">
                <Trash2 className="text-xs" />
              </button>

              {/* Close */}
              <button onClick={() => setOpen(false)} className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                style={{ background: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)', color: subText }}>
                <X className="text-xs" />
              </button>
            </div>
          </div>

          {/* ── Messages / Welcome ── */}
          <div className="flex-1 overflow-y-auto" style={{ background: chatBg, minHeight: 0 }}>

            {/* ── Welcome Screen ── */}
            {isWelcome && (
              <div className="flex flex-col items-center justify-between h-full px-4 pt-5 pb-3">

                {/* Animated orb + headline */}
                <div className="flex flex-col items-center gap-3">
                  <AnimatedOrb dark={dark} isListening={listening} isSpeaking={speaking} />
                  <div className="text-center">
                    <p className="font-extrabold text-lg leading-tight" style={{ color: nameColor }}>
                      How can I help you?
                    </p>
                    <p className="text-xs mt-1" style={{ color: subText }}>
                      {listening ? '🎙 Listening — speak now…' : speaking ? '🔊 Speaking — MediBot is talking' : 'Your AI medical assistant is ready'}
                    </p>
                    {/* Live transcript */}
                    {transcript && (
                      <div className="mt-2 px-3 py-1.5 rounded-xl text-xs italic"
                        style={{ background: 'rgba(99,102,241,0.12)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)', maxWidth: 280 }}>
                        "{transcript}"
                      </div>
                    )}
                  </div>

                  {/* Voice mode big button */}
                  <button onClick={toggleMic}
                    className="flex items-center gap-2.5 px-5 py-2.5 rounded-2xl font-semibold text-sm transition-all duration-300"
                    style={{
                      background: listening ? 'linear-gradient(135deg,#ef4444,#dc2626)' : 'linear-gradient(135deg,#6366f1,#a855f7)',
                      color: '#fff',
                      boxShadow: listening ? '0 8px 30px rgba(239,68,68,0.45)' : '0 8px 30px rgba(99,102,241,0.4)',
                      transform: listening ? 'scale(1.04)' : 'scale(1)',
                    }}>
                    {listening
                      ? <><Square style={{ fontSize: '11px' }} /> Stop Listening</>
                      : <><Mic style={{ fontSize: '13px' }} /> Tap to Speak</>}
                  </button>
                </div>

                {/* Suggestion cards grid */}
                <div className="w-full">
                  <p className="text-xs font-semibold mb-2 text-center" style={{ color: subText }}>Or choose a suggestion</p>
                  <div className="grid grid-cols-2 gap-2">
                    {SUGGESTION_CARDS.map((card, i) => (
                      <button key={i} onClick={() => sendMessage(card.prompt)}
                        className="text-left p-3 rounded-xl transition-all duration-200 card-float"
                        style={{
                          background: dark ? 'rgba(255,255,255,0.04)' : '#ffffff',
                          border: `1px solid ${dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)'}`,
                          boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)',
                          animationDelay: `${i * 0.07}s`,
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = card.bg; e.currentTarget.style.borderColor = card.color + '55'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = dark ? 'rgba(255,255,255,0.04)' : '#ffffff'; e.currentTarget.style.borderColor = dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)'; }}>
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center mb-2"
                          style={{ background: card.bg, color: card.color, fontSize: '13px' }}>{card.icon}</div>
                        <p className="text-xs font-bold leading-tight mb-0.5" style={{ color: nameColor }}>{card.title}</p>
                        <p className="text-xs" style={{ color: subText }}>{card.subtitle}</p>
                      </button>
                    ))}
                  </div>
                </div>
                <div ref={bottomRef} />
              </div>
            )}

            {/* ── Conversation messages ── */}
            {!isWelcome && (
              <div className="p-4">
                {messages.map((msg, i) => (
                  <Message key={i} msg={msg} dark={dark} isLatestBot={i === latestBotIdx}
                    onSpeak={speak} isSpeaking={speaking} />
                ))}
                {loading && startTime && <AnalyzingIndicator dark={dark} startTime={startTime} />}
                <div ref={bottomRef} />
              </div>
            )}
          </div>

          {/* ── Voice status bar (when listening) ── */}
          {listening && (
            <div className="flex items-center justify-between px-4 py-2 flex-shrink-0"
              style={{ background: 'rgba(239,68,68,0.08)', borderTop: '1px solid rgba(239,68,68,0.2)' }}>
              <div className="flex items-center gap-2">
                <VoiceWaveform active={true} color="#ef4444" />
                <span className="text-xs font-medium" style={{ color: '#ef4444' }}>
                  {transcript || 'Listening — speak now…'}
                </span>
              </div>
              <button onClick={stopListening} className="px-2 py-0.5 rounded-lg text-xs font-semibold"
                style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171' }}>Stop</button>
            </div>
          )}

          {/* ── Speaking status bar ── */}
          {speaking && (
            <div className="flex items-center justify-between px-4 py-2 flex-shrink-0"
              style={{ background: 'rgba(16,185,129,0.08)', borderTop: '1px solid rgba(16,185,129,0.2)' }}>
              <div className="flex items-center gap-2">
                <VoiceWaveform active={true} color="#10b981" />
                <span className="text-xs font-medium" style={{ color: '#10b981' }}>MediBot is speaking…</span>
              </div>
              <button onClick={stopSpeaking} className="px-2 py-0.5 rounded-lg text-xs font-semibold"
                style={{ background: 'rgba(16,185,129,0.15)', color: '#10b981' }}>
                <Square style={{ display: 'inline', marginRight: 3, fontSize: '8px' }} />Stop
              </button>
            </div>
          )}

          {/* ── Input area ── */}
          <div className="px-3 pb-3 pt-2.5 flex-shrink-0" style={{ borderTop: `1px solid ${border}` }}>
            <div className="flex items-end gap-0 rounded-2xl overflow-hidden transition-all"
              style={{
                background: inputBg,
                border: `1.5px solid ${listening ? 'rgba(239,68,68,0.5)' : input.trim() ? 'rgba(99,102,241,0.5)' : (loading ? 'rgba(99,102,241,0.3)' : inputBorder)}`,
                boxShadow: listening ? '0 0 0 3px rgba(239,68,68,0.08)' : input.trim() ? '0 0 0 3px rgba(99,102,241,0.08)' : 'none',
              }}>
              <textarea
                ref={inputRef}
                rows={1}
                value={listening ? transcript || '' : input}
                onChange={e => { if (!listening) { setInput(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'; } }}
                onKeyDown={handleKey}
                disabled={loading || listening}
                placeholder={listening ? '🎙 Listening…' : loading ? 'MediBot is thinking…' : 'Message MediBot…'}
                className="flex-1 px-4 py-3 text-sm resize-none outline-none transition-all"
                style={{ background: 'transparent', color: listening ? '#ef4444' : inputColor, lineHeight: '1.5', minHeight: '44px', maxHeight: '120px', opacity: 1 }}
              />
              {/* Mic button inside pill */}
              <div className="px-1 pb-2 flex items-end gap-1">
                <button onClick={toggleMic}
                  className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200"
                  style={{
                    background: listening ? 'linear-gradient(135deg,#ef4444,#dc2626)' : dark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)',
                    boxShadow: listening ? '0 4px 12px rgba(239,68,68,0.4)' : 'none',
                    color: listening ? '#fff' : subText,
                    transform: listening ? 'scale(1.05)' : 'scale(1)',
                  }} title={listening ? 'Stop listening' : 'Voice input'}>
                  {listening ? <MicOff style={{ fontSize: '11px' }} /> : <Mic style={{ fontSize: '11px' }} />}
                </button>
                {/* Send button */}
                <button onClick={() => sendMessage()} disabled={(!input.trim() && !transcript) || loading}
                  className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200"
                  style={{
                    background: (input.trim() || transcript) && !loading ? 'linear-gradient(135deg,#6366f1,#a855f7)' : dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)',
                    boxShadow: (input.trim() || transcript) && !loading ? '0 4px 12px rgba(99,102,241,0.4)' : 'none',
                    color: (input.trim() || transcript) && !loading ? '#fff' : subText,
                  }}>
                  {loading ? <Bot style={{ fontSize: '11px', animation: 'spin 1.5s linear infinite' }} /> : <Send style={{ fontSize: '11px' }} />}
                </button>
              </div>
            </div>
            <p className="text-center text-xs mt-2" style={{ color: dark ? '#1e2a3d' : '#cbd5e1' }}>
              MediBot can make mistakes. Always consult a real doctor.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
