import React, { useState } from 'react';
import { HelpCircle, MessageSquare, X, Send, Sparkles, ChevronRight } from 'lucide-react';

const FAQ_PAIRS = [
  {
    q: 'How does TSEC Sentinel compute dropout risk scores?',
    a: 'We use a transparent Hybrid Engine: 60% Rule-Based (attendance penalty below cutoff, active backlogs, overdue fee days, and declining test marks) combined with 40% Machine Learning (calibrated multivariate logistic regression) to calculate an explainable 0–100 score.'
  },
  {
    q: 'What triggers automated notifications to mentors and parents?',
    a: 'Whenever a student crosses into High (Score > 55) or Critical (Score > 75) risk tiers, Sentinel automatically queues and dispatches email/SMS alerts to the assigned academic mentor and student guardian in English and Hindi.'
  },
  {
    q: 'Can college admins adjust the risk weights and thresholds?',
    a: 'Yes! Admins can visit the "Rule Configuration" page to adjust attendance thresholds, backlog weights, fee overdue limits, and test decline penalties with a Live Impact Preview before saving.'
  },
  {
    q: 'What is the "What-If Simulator"?',
    a: 'On every Student Detail page, the What-If Simulator allows mentors to adjust attendance %, backlogs, or fee payments via real-time sliders to forecast how academic interventions will improve the student\'s risk tier.'
  }
];

export function ChatBotFAQ() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hello! I am the TSEC Sentinel AI Assistant. Ask me anything about how risk scores are computed, data fusion, or counselling workflows.'
    }
  ]);
  const [input, setInput] = useState('');

  const handleSend = (textToSend) => {
    const queryText = textToSend || input;
    if (!queryText.trim()) return;

    const userMsg = { sender: 'user', text: queryText };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Match FAQ or generic AI response
    setTimeout(() => {
      const qLower = queryText.toLowerCase();
      let reply = "TSEC Sentinel calculates risk by fusing 4 independent institutional data streams: Attendance, Test Marks progression, Backlog attempt history, and Fee payments. You can simulate student interventions on the student detail page.";

      if (qLower.includes('how') && (qLower.includes('calculate') || qLower.includes('score') || qLower.includes('risk') || qLower.includes('formula'))) {
        reply = FAQ_PAIRS[0].a;
      } else if (qLower.includes('notification') || qLower.includes('alert') || qLower.includes('parent') || qLower.includes('sms')) {
        reply = FAQ_PAIRS[1].a;
      } else if (qLower.includes('rule') || qLower.includes('weight') || qLower.includes('admin') || qLower.includes('threshold')) {
        reply = FAQ_PAIRS[2].a;
      } else if (qLower.includes('what-if') || qLower.includes('simulator') || qLower.includes('simulation')) {
        reply = FAQ_PAIRS[3].a;
      }

      setMessages(prev => [...prev, { sender: 'bot', text: reply }]);
    }, 400);
  };

  return (
    <>
      {/* Floating Chat Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 flex items-center space-x-2 bg-tsec-teal hover:bg-tsec-tealHover text-white px-4 py-3 rounded-full shadow-lg shadow-teal-500/25 transition-all transform hover:scale-105"
        title="Ask Sentinel AI FAQ"
      >
        <Sparkles className="w-5 h-5 animate-pulse" />
        <span className="font-medium text-sm hidden sm:inline">Ask AI Guide</span>
      </button>

      {/* Floating Chat Window */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 z-50 w-96 max-w-[calc(100vw-2rem)] h-[520px] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="p-4 bg-tsec-navy text-white flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <h4 className="font-bold text-sm">Sentinel AI Advisor</h4>
                <p className="text-[11px] text-teal-200">Explainable AI & FAQ Assistant</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick FAQ Chips */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-col gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Suggested Questions
            </span>
            <div className="flex flex-col gap-1 max-h-24 overflow-y-auto pr-1">
              {FAQ_PAIRS.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(item.q)}
                  className="text-left text-xs bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-tsec-teal p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between transition-colors"
                >
                  <span className="truncate">{item.q}</span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-50 flex-shrink-0 ml-1" />
                </button>
              ))}
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50 dark:bg-slate-900/50">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-tsec-navy text-white rounded-br-none'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-bl-none shadow-sm'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          {/* Input Bar */}
          <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about risk calculations..."
              className="flex-1 px-3 py-2 text-xs bg-slate-100 dark:bg-slate-800 rounded-xl border border-transparent focus:border-teal-500 focus:outline-none dark:text-white"
            />
            <button
              onClick={() => handleSend()}
              className="p-2 bg-tsec-teal hover:bg-tsec-tealHover text-white rounded-xl transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
