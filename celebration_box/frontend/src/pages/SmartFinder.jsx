import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { recommendationsApi } from '../utils/api';
import GiftCard from '../components/GiftCard';
import { Bot, Send, Sparkles, User, RotateCcw, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const QUICK_PROMPTS = [
  "Gift for mom's birthday under ₹2000",
  "Romantic anniversary hamper for my wife",
  "Corporate gift for a colleague around ₹1500",
  "Diwali surprise box for parents",
];

const AI_QUESTIONS = [
  {
    id: 'occasion',
    text: "What's the celebration? (e.g. birthday, Diwali, wedding)",
    chips: ['Birthday', 'Anniversary', 'Diwali', 'Wedding', 'Corporate'],
    field: 'occasion',
  },
  {
    id: 'relationship',
    text: 'Who are you gifting?',
    chips: ['Mother', 'Father', 'Wife', 'Husband', 'Friend', 'Colleague'],
    field: 'relationship',
  },
  {
    id: 'emotion',
    text: 'What feeling should the gift convey?',
    chips: ['Romantic', 'Luxury', 'Emotional', 'Cute', 'Professional', 'Funny'],
    field: 'emotion',
  },
  {
    id: 'budget',
    text: 'Rough budget in ₹?',
    chips: ['500', '999', '1500', '2500', '5000'],
    field: 'budget',
    isBudget: true,
  },
];

export default function SmartFinder() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "Hi! I'm Celebration Box AI — your gifting assistant. Tell me who it's for and the occasion, or tap a quick idea below. I'll suggest hampers that fit your budget and emotion.",
    },
  ]);
  const [context, setContext] = useState({});
  const [questionIndex, setQuestionIndex] = useState(0);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [products, setProducts] = useState([]);
  const [insights, setInsights] = useState([]);
  const [phase, setPhase] = useState('chat'); // chat | results
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const addMessage = (role, text) => {
    setMessages((prev) => [...prev, { role, text }]);
  };

  const runSmartConsult = async (payload, userEcho) => {
    setTyping(true);
    if (userEcho) addMessage('user', userEcho);
    try {
      const res = await recommendationsApi.smartConsult(payload);
      addMessage('assistant', res.data.assistant_message);
      setProducts(res.data.products || []);
      setInsights(res.data.insight_tags || []);
      setPhase('results');
    } catch (err) {
      console.error(err);
      addMessage('assistant', "I'm having trouble connecting right now. Please try again or use Find a Gift for step-by-step browsing.");
    } finally {
      setTyping(false);
    }
  };

  const handleQuickPrompt = (prompt) => {
    runSmartConsult({ message: prompt }, prompt);
  };

  const handleChipAnswer = (chip, field, isBudget) => {
    const value = isBudget ? parseFloat(chip) : chip;
    const nextContext = { ...context, [field]: value };
    setContext(nextContext);
    addMessage('user', isBudget ? `Budget: ₹${chip}` : chip);

    const nextIndex = questionIndex + 1;
    if (nextIndex < AI_QUESTIONS.length) {
      setQuestionIndex(nextIndex);
      setTimeout(() => addMessage('assistant', AI_QUESTIONS[nextIndex].text), 400);
    } else {
      setTimeout(() => {
        runSmartConsult({
          occasion: nextContext.occasion,
          relationship: nextContext.relationship,
          emotion: nextContext.emotion?.toLowerCase(),
          budget: nextContext.budget,
        });
      }, 600);
    }
  };

  const startGuidedFlow = () => {
    addMessage('user', 'Guide me with a few questions');
    setQuestionIndex(0);
    setTimeout(() => addMessage('assistant', AI_QUESTIONS[0].text), 300);
  };

  const handleSend = () => {
    const text = input.trim();
    if (!text || typing) return;
    setInput('');
    runSmartConsult({ message: text, ...context }, text);
  };

  const reset = () => {
    setMessages([
      {
        role: 'assistant',
        text: "Hi! I'm Celebration Box AI — your gifting assistant. Tell me who it's for and the occasion, or tap a quick idea below.",
      },
    ]);
    setContext({});
    setQuestionIndex(0);
    setProducts([]);
    setInsights([]);
    setPhase('chat');
  };

  const showChips =
    phase === 'chat' &&
    !typing &&
    questionIndex < AI_QUESTIONS.length &&
    messages.length > 1 &&
    messages[messages.length - 1]?.role === 'assistant' &&
    AI_QUESTIONS[questionIndex]?.text === messages[messages.length - 1]?.text;

  return (
    <div className="smart-finder-page min-h-screen bg-[#0a0a12] text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-[#0a0a12]/90 backdrop-blur-xl sticky top-20 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="ai-orb absolute inset-0 rounded-2xl bg-violet-500/30 blur-xl" />
              <div className="relative h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center border border-white/20">
                <Bot className="h-6 w-6 text-white" />
              </div>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-violet-300 font-semibold flex items-center gap-1">
                <Sparkles className="h-3 w-3" /> AI-powered
              </p>
              <h1 className="font-ai-display text-2xl sm:text-3xl font-bold tracking-tight">Smart Finder</h1>
              <p className="text-xs text-white/50 mt-0.5">Intelligent gift suggestions — describe it in your own words</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/find-a-gift"
              className="text-xs text-white/60 hover:text-white border border-white/15 px-4 py-2 rounded-full"
            >
              Prefer step-by-step? Find a Gift →
            </Link>
            <button
              type="button"
              onClick={reset}
              className="text-xs flex items-center gap-1 text-violet-300 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Chat column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-md overflow-hidden flex flex-col h-[min(520px,70vh)]">
              <div className="px-4 py-3 border-b border-white/10 flex items-center gap-2 text-xs text-white/40">
                <Zap className="h-3.5 w-3.5 text-amber-400" />
                Celebration Box AI · live assistant
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <AnimatePresence>
                  {messages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                    >
                      <div
                        className={`shrink-0 h-8 w-8 rounded-xl flex items-center justify-center ${
                          msg.role === 'assistant'
                            ? 'bg-gradient-to-br from-violet-500 to-fuchsia-600'
                            : 'bg-white/10 border border-white/20'
                        }`}
                      >
                        {msg.role === 'assistant' ? (
                          <Bot className="h-4 w-4" />
                        ) : (
                          <User className="h-4 w-4" />
                        )}
                      </div>
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                          msg.role === 'assistant'
                            ? 'bg-white/5 border border-white/10 text-white/90'
                            : 'bg-violet-600/80 text-white'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {typing && (
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 flex gap-1">
                      <span className="typing-dot w-2 h-2 rounded-full bg-violet-400" />
                      <span className="typing-dot w-2 h-2 rounded-full bg-violet-400" />
                      <span className="typing-dot w-2 h-2 rounded-full bg-violet-400" />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {phase === 'chat' && messages.length === 1 && !typing && (
                <div className="px-4 pb-3 space-y-2 border-t border-white/5 pt-3">
                  <p className="text-[10px] uppercase tracking-wider text-white/40">Quick ideas</p>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_PROMPTS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handleQuickPrompt(p)}
                        className="text-left text-[11px] px-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-violet-500/50 hover:bg-violet-500/10 transition-colors"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={startGuidedFlow}
                    className="w-full text-xs py-2.5 rounded-xl border border-dashed border-white/20 text-white/60 hover:text-white hover:border-violet-400/50"
                  >
                    Or answer 4 short questions →
                  </button>
                </div>
              )}

              {showChips && (
                <div className="px-4 pb-4 flex flex-wrap gap-2 border-t border-white/5 pt-3">
                  {AI_QUESTIONS[questionIndex].chips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() =>
                        handleChipAnswer(
                          chip,
                          AI_QUESTIONS[questionIndex].field,
                          AI_QUESTIONS[questionIndex].isBudget
                        )
                      }
                      className="text-xs px-3 py-1.5 rounded-full bg-violet-500/20 border border-violet-400/30 hover:bg-violet-500/40"
                    >
                      {AI_QUESTIONS[questionIndex].isBudget ? `₹${chip}` : chip}
                    </button>
                  ))}
                </div>
              )}

              <div className="p-4 border-t border-white/10 flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Describe your gift need..."
                  disabled={typing}
                  className="flex-1 bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none focus:border-violet-500/60 font-[DM Sans]"
                />
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={typing || !input.trim()}
                  className="h-12 w-12 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-600 flex items-center justify-center disabled:opacity-40 hover:shadow-lg hover:shadow-violet-500/25 transition-shadow"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Results column */}
          <div className="lg:col-span-7 space-y-6">
            {phase === 'results' ? (
              <>
                {insights.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {insights.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] uppercase tracking-wider px-3 py-1 rounded-full bg-violet-500/20 border border-violet-400/30 text-violet-200"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                <h2 className="font-ai-display text-xl font-bold">AI-curated for you</h2>
                {products.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {products.map((p, idx) => (
                      <motion.div
                        key={p.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.08 }}
                        className="relative"
                      >
                        {idx === 0 && (
                          <span className="absolute top-3 left-3 z-20 text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-600">
                            Top pick
                          </span>
                        )}
                        <div className="rounded-2xl overflow-hidden ring-1 ring-white/10">
                          <GiftCard product={p} />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <p className="text-white/50 text-sm">No products matched — try describing your need differently.</p>
                )}
              </>
            ) : (
              <div className="h-full min-h-[320px] rounded-3xl border border-dashed border-white/10 flex flex-col items-center justify-center text-center p-10 space-y-4">
                <div className="ai-orb h-20 w-20 rounded-full bg-violet-500/20 flex items-center justify-center">
                  <Sparkles className="h-10 w-10 text-violet-400" />
                </div>
                <h2 className="font-ai-display text-lg font-semibold text-white/80">Your picks will appear here</h2>
                <p className="text-sm text-white/40 max-w-sm">
                  Chat with AI on the left — we'll analyze occasion, relationship, budget, and emotion to surface the best hampers.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
