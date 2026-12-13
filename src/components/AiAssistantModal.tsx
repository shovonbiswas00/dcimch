import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import { DatabaseSnapshot, Language } from '../types';
import { buildHospitalAssistantContext } from '../utils/assistantContext';

interface AiAssistantModalProps {
  open: boolean;
  onClose: () => void;
  snapshot: DatabaseSnapshot;
  lang: Language;
  isOnline: boolean;
}

interface GroundingSource {
  title: string;
  uri: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  sources?: GroundingSource[];
  isError?: boolean;
  retryText?: string;
}

function formatReadableClientError(raw: string, lang: Language): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return lang === 'bn'
      ? 'দুঃখিত, উত্তর পাওয়া যায়নি। আবার চেষ্টা করুন।'
      : 'Sorry, could not reach the assistant. Please try again.';
  }
  const upper = trimmed.toUpperCase();
  if (upper.includes('RESOURCE_EXHAUSTED') || upper.includes('"CODE":429') || upper.includes('QUOTA')) {
    return lang === 'bn'
      ? 'AI সার্ভিসের ফ্রি কোটা বা রেট লিমিট শেষ হয়েছে। একটু পর আবার চেষ্টা করুন অথবা Settings > Secrets থেকে বিলিং-সক্রিয় API কী ব্যবহার করুন।'
      : 'AI service quota or rate limit exceeded. Please wait a moment and retry, or select a billing-enabled API key in Settings > Secrets.';
  }
  if (trimmed.startsWith('{') && trimmed.includes('"error"')) {
    try {
      const parsed = JSON.parse(trimmed) as { error?: { message?: string } | string };
      const inner = typeof parsed?.error === 'string' ? parsed.error : parsed?.error?.message;
      if (inner) return formatReadableClientError(inner, lang);
    } catch {
      // fall through
    }
  }
  return trimmed;
}

const STARTER_PROMPTS = [
  {
    id: 'bn-doc',
    label: 'আজ মেডিসিনের কোন ডাক্তার আছেন?',
  },
  {
    id: 'banglish-sym',
    label: 'Amar buk betha korche, kon doctor dekhabo?',
  },
  {
    id: 'banglish-usg',
    label: 'USG korate ki ki niyom o kon doctor thaken?',
  },
  {
    id: 'en-med',
    label: 'Normal fasting blood sugar & HbA1c range?',
  },
];

function renderFormattedInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#0B2545] dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderSafeMarkdown(text: string): React.ReactNode {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={idx} className="h-1" />;
        }
        if (line.startsWith('### ')) {
          return (
            <h4 key={idx} className="font-bold text-[#0B2545] dark:text-teal-300 pt-1">
              {renderFormattedInline(line.slice(4))}
            </h4>
          );
        }
        if (line.startsWith('## ')) {
          return (
            <h3 key={idx} className="font-bold text-base text-[#0B2545] dark:text-teal-300 pt-1">
              {renderFormattedInline(line.slice(3))}
            </h3>
          );
        }
        if (line.startsWith('- ') || line.startsWith('* ') || line.startsWith('• ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-teal-700 dark:text-teal-400 font-bold mt-0.5">•</span>
              <span className="flex-1">{renderFormattedInline(line.slice(2))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderFormattedInline(rawLine)}</p>;
      })}
    </div>
  );
}

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({
  open,
  onClose,
  snapshot,
  lang,
  isOnline,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (!open) return null;

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    const modelMsgId = `m-${Date.now() + 1}`;
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const apiMessages = nextHistory
        .filter((m) => !m.isError)
        .map((m) => ({ role: m.role, text: m.text }));

      const hospitalContext = buildHospitalAssistantContext(snapshot, trimmed);

      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          hospitalContext,
          lang,
          stream: true,
        }),
      });

      const contentType = res.headers.get('content-type') || '';

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const errMessage =
          typeof data?.error === 'string' && data.error
            ? data.error
            : `Request failed (${res.status})`;
        throw new Error(errMessage);
      }

      if (contentType.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulatedText = '';
        let finalSources: GroundingSource[] | undefined;
        let insertedPlaceholder = false;

        const appendOrUpdateModelMsg = (text: string, sources?: GroundingSource[]) => {
          if (!insertedPlaceholder) {
            insertedPlaceholder = true;
            setMessages((prev) => [
              ...prev,
              { id: modelMsgId, role: 'model', text, sources },
            ]);
          } else {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === modelMsgId
                  ? { ...m, text, ...(sources ? { sources } : {}) }
                  : m
              )
            );
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() || '';

          for (const evt of events) {
            const dataLine = evt
              .split('\n')
              .find((line) => line.startsWith('data: '));
            if (!dataLine) continue;
            try {
              const payload = JSON.parse(dataLine.slice(6)) as {
                delta?: string;
                done?: boolean;
                sources?: GroundingSource[];
                error?: string;
              };
              if (payload.error) {
                throw new Error(payload.error);
              }
              if (payload.delta) {
                accumulatedText += payload.delta;
                appendOrUpdateModelMsg(accumulatedText);
              }
              if (payload.done) {
                finalSources = Array.isArray(payload.sources) ? payload.sources : undefined;
                if (accumulatedText.trim()) {
                  appendOrUpdateModelMsg(accumulatedText.trim(), finalSources);
                }
              }
            } catch (parseOrStreamErr) {
              if (
                parseOrStreamErr instanceof Error &&
                !parseOrStreamErr.message.toLowerCase().includes('json')
              ) {
                throw parseOrStreamErr;
              }
            }
          }
        }

        if (!accumulatedText.trim()) {
          throw new Error(
            lang === 'bn'
              ? 'দুঃখিত, উত্তর তৈরি করা যায়নি। আবার চেষ্টা করুন।'
              : 'Sorry, could not generate a response. Please try again.'
          );
        }
      } else {
        const data = await res.json().catch(() => ({}));
        const replyText =
          typeof data?.reply === 'string' && data.reply.trim()
            ? data.reply.trim()
            : lang === 'bn'
            ? 'দুঃখিত, উত্তর তৈরি করা যায়নি। আবার চেষ্টা করুন।'
            : 'Sorry, could not generate a response. Please try again.';

        setMessages((prev) => [
          ...prev,
          {
            id: modelMsgId,
            role: 'model',
            text: replyText,
            sources: Array.isArray(data?.sources) ? data.sources : undefined,
          },
        ]);
      }
    } catch (err: unknown) {
      const offlineFallback =
        !isOnline || (typeof navigator !== 'undefined' && navigator.onLine === false)
          ? lang === 'bn'
            ? 'বর্তমানে ইন্টারনেট সংযোগ নেই। AI অ্যাসিস্ট্যান্ট ব্যবহার করতে ইন্টারনেট চালু করুন (অ্যাপের ডাক্তার ও হাসপাতালের সকল তথ্য অফলাইনেই দেখতে পারবেন)।'
            : 'You are offline. Connect to the internet to use the AI Assistant (all hospital directory records remain available offline).'
          : '';
      const rawMsg =
        err instanceof Error ? err.message : 'Unable to reach AI assistant.';
      const readable =
        rawMsg.toLowerCase().includes('failed to fetch') && offlineFallback
          ? offlineFallback
          : formatReadableClientError(rawMsg, lang);

      setMessages((prev) => {
        const cleaned = prev.filter((m) => m.id !== modelMsgId || m.text.trim().length > 0);
        return [
          ...cleaned,
          {
            id: `err-${Date.now()}`,
            role: 'model',
            isError: true,
            retryText: trimmed,
            text: readable,
          },
        ];
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'bn' ? 'স্মার্ট AI অ্যাসিস্ট্যান্ট' : 'Smart AI Assistant'}
    >
      <div className="w-full sm:max-w-2xl h-[90vh] sm:h-[82vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#0B2545] dark:bg-slate-950 text-white flex items-center justify-between gap-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-teal-600/30 border border-teal-400/40 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-teal-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold truncate">
                {lang === 'bn' ? 'স্মার্ট AI অ্যাসিস্ট্যান্ট' : 'Smart AI Assistant'}
              </h2>
              <p className="text-[11px] text-teal-200 truncate">
                {lang === 'bn'
                  ? 'বাংলা, English ও Banglish — যেকোনো প্রশ্নের সঠিক উত্তর'
                  : 'Ask in Bangla, English, or Banglish'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => setMessages([])}
                title={lang === 'bn' ? 'নতুন চ্যাট' : 'Clear chat'}
                className="min-h-[38px] px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{lang === 'bn' ? 'নতুন চ্যাট' : 'Clear'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
              className="min-h-[38px] min-w-[38px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Offline Notice if disconnected */}
        {!isOnline && (
          <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2 shrink-0">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>
              {lang === 'bn'
                ? 'অফলাইন মোড — AI উত্তরের জন্য ইন্টারনেট সংযোগ প্রয়োজন।'
                : 'Offline — Internet connection is required for AI answers.'}
            </span>
          </div>
        )}

        {/* Chat Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-[#F6F8FA] dark:bg-slate-950/60">
          {messages.length === 0 ? (
            <div className="space-y-4 py-2">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-400">
                  <MessageSquareText className="w-4 h-4" />
                  <span>
                    {lang === 'bn'
                      ? 'যেকোনো প্রশ্ন করুন'
                      : 'Ask any question'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {lang === 'bn'
                    ? 'ডাক্তার, চেম্বার, ছুটির তথ্য, টেস্টের নিয়ম, কেবিন/ICU ছাড়াও স্বাস্থ্য, রোগ বা যেকোনো সাধারণ বিষয়ে বাংলা, English বা Banglish-এ প্রশ্ন করতে পারেন।'
                    : 'Ask about doctors, chambers, leaves, test rules, ICU/Cabin, or any medical or general topic outside the app in Bangla, English, or Banglish.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {STARTER_PROMPTS.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => sendQuestion(sp.label)}
                    className="text-left p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-600 dark:hover:border-teal-500 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[90%] sm:max-w-[82%] rounded-xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-[#0B2545] dark:bg-teal-700 text-white text-sm'
                      : msg.isError
                      ? 'bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-800 dark:text-red-200 text-xs sm:text-sm'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {msg.isError && (
                    <div className="flex items-center gap-1.5 font-bold mb-1">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{lang === 'bn' ? 'সমস্যা হয়েছে' : 'Error'}</span>
                    </div>
                  )}

                  {msg.role === 'user' ? (
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                  ) : (
                    renderSafeMarkdown(msg.text)
                  )}

                  {msg.isError && msg.retryText && (
                    <div className="mt-2.5 pt-2 border-t border-red-200 dark:border-red-800/60">
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => sendQuestion(msg.retryText!)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Retry'}</span>
                      </button>
                    </div>
                  )}

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-1">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {lang === 'bn' ? 'তথ্যসূত্র:' : 'Sources:'}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.sources.map((src, i) => (
                          <a
                            key={i}
                            href={src.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] text-teal-700 dark:text-teal-300 max-w-[240px] truncate"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate">{src.title}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {msg.role === 'model' && !msg.isError && (
                    <div className="mt-2 pt-1.5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span>{lang === 'bn' ? 'কপি হয়েছে' : 'Copied'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>{lang === 'bn' ? 'কপি' : 'Copy'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-teal-600 animate-pulse" />
                <span>{lang === 'bn' ? 'উত্তর খুঁজছি...' : 'Thinking...'}</span>
              </div>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="p-3 sm:p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-end gap-2 shrink-0"
        >
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendQuestion(input);
              }
            }}
            placeholder={
              lang === 'bn'
                ? 'বাংলা, English বা Banglish-এ আপনার প্রশ্ন লিখুন...'
                : 'Type your question in Bangla, English, or Banglish...'
            }
            className="flex-1 min-h-[44px] max-h-32 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white resize-none focus:outline-none focus:ring-2 focus:ring-[#0B2545] dark:focus:ring-teal-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label={lang === 'bn' ? 'পাঠান' : 'Send'}
            className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-[#0B2545] hover:bg-[#153660] dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{lang === 'bn' ? 'জিজ্ঞাসা করুন' : 'Ask'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
