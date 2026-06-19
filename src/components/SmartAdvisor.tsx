import React, { useState, useMemo, useRef, useEffect } from 'react';
import { LogEntry, ChatMessage } from '../types';
import { generatePersonalizedInsights } from '../utils/insights';
import { Bot, User, Send, Sparkles, MessageCircleCode, ChevronRight } from 'lucide-react';

interface SmartAdvisorProps {
  logs: LogEntry[];
}

export default function SmartAdvisor({ logs }: SmartAdvisorProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init_chat',
      sender: 'assistant',
      text: "Hello! I am your Carbon Compass Advisor. I can analyze your active logged footprints, explain green calculation factors, or provide actionable climate reductions! What can I help you discover today?",
      timestamp: new Date().toISOString()
    }
  ]);

  const [inputText, setInputText] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto scroll to chat bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Pre-configured questions for easy clicking
  const quickPresets = [
    { label: "Evaluate my footprint stats", query: "Please run a diagnostic audit on my recent logged activities and tell me how I am doing." },
    { label: "Give me 3 easy transport hacks", query: "Give me 3 transport hacks to lower commuter emissions immediately." },
    { label: "Is beef really that bad for carbon?", query: "Why does beef have such an incredibly high greenhouse coefficient relative to chicken?" },
    { label: "Explain composting emissions block", query: "How exactly does composting kitchen scraps prevent methane emissions relative to landfills?" }
  ];

  // Helper dictionary for keyword response lookup
  const KEYWORD_RESPONSES = [
    {
      keywords: ['evaluate', 'diagnostic', 'audit', 'stats', 'stat', 'how am i doing'],
      answer: (logsCount: number, adviceSummaries: string) => {
        if (logsCount === 0) {
          return "I currently detect zero logs in your journal portfolio. Please log activities like dietary choices, driving records, or electricity loads in the Transit or Food columns first, so I can run a diagnostic audit!";
        }
        return `I have conducted a rule-based diagnostic audit on your recent activity footprint ledger. Here are the active advisories:\n\n${adviceSummaries}\n\nTo drive these numbers lower, try setting up a weekly Goal target or checking off recommended habits in the Action Workbook!`;
      }
    },
    {
      keywords: ['transport', 'car', 'petrol', 'diesel', 'flight', 'traffic', 'drive', 'train', 'bus'],
      answer: () => "Commuters emit direct greenhouse gases. Carbon saving hacks:\n\n1. **High occupation public transit**: Swapping a single occupant car trip for electric subways, light rail, or municipal bus lines cuts per-km emissions by up to 88%.\n2. **EV adoption**: EVs emit up to 75% less CO₂e depending on the cleanliness of the local charging grid.\n3. **Active transportation**: Zero-carbon alternatives like walking, non-electric cycling, and skateboarding improve cardiovascular health while generating zero emissions!"
    },
    {
      keywords: ['beef', 'meat', 'lamb', 'poultry', 'cow', 'livestock', 'pig', 'chicken', 'vegan', 'vegetarian', 'diet'],
      answer: () => "Red meats like Beef and Lamb have astronomical coefficients (7.2kg CO₂e per portions) for three core reasons:\n\n1. **Enteric Fermentation**: Ruminant species release biogenic methane—a heat-trapping gas 28x more potent than CO₂—through their digestion.\n2. **Feed Upstream Crops**: Cattle require massive grain farming, creating indirect emissions from industrial synthetic nitrites/fertilizers.\n3. **Land Use & Deforestation**: Dense forest reserves are often cut down for animal grazing, releasing stored carbon immediately."
    },
    {
      keywords: ['compost', 'waste', 'trash', 'landfill', 'recycle', 'garbage', 'composting'],
      answer: () => "Landfills bury organic trash tightly under heavy layers of soil. Deprived of oxygen, bacteria undergo anaerobic decomposition, converting organics directly into potent methane gas (CH₄).\n\nWhen we compost aerobically, we introduce oxygen through turning. Organic waste is broke down cleanly into rich humus peat, releasing minimal biogenic CO₂ instead of methane, and restoring nutrition back into local garden soils!"
    },
    {
      keywords: ['water', 'shower', 'heated', 'heaters', 'cold', 'bath', 'ambient'],
      answer: () => "Water delivery requires large water treatment filtering plants, but the real footprint is **water heating**. Boiling water via electric or gas home boilers takes extreme thermal energy. A 10-minute piping hot shower emits up to 50x as much carbon as a refreshing cold shower. Try setting water temperatures to warm and keeping showers under 5 minutes!"
    },
    {
      keywords: ['shop', 'shopping', 'clothing', 'clothes', 'electronics', 'consumer', 'phone', 'furniture'],
      answer: () => "Upstream manufacturing pipelines are highly carbon intensive is why shopping footprints are high. Clothing manufacturing requires chemical synthesis, fiber spinners, dye washes, and long cargo shipping container shipments. Smelting semiconductors for modern laptops/smartphones requires extreme pristine cleanroom temperatures. Buying secondhand or thrifting extends life-cycles and completely avoids raw factory manufacturing emissions!"
    }
  ];

  // Respond logic
  const handleSendMessage = (textToSend: string) => {
    if (!textToSend.trim()) return;

    // A. Add User Message
    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');

    // B. Process response with small simulated thinking delay
    setTimeout(() => {
      const normalizedQuery = textToSend.toLowerCase();
      let triggeredResponse = '';

      // Compile diagnostics info for reference
      const diagnosticAdvice = generatePersonalizedInsights(logs);
      const adviceSummaries = diagnosticAdvice.length > 0 
        ? diagnosticAdvice.map((a, idx) => `${idx + 1}. **${a.title}** (${a.category}): ${a.message}`).join('\n')
        : "No diagnostic warnings active.";

      // Search keyword matches
      const matched = KEYWORD_RESPONSES.find(item => 
        item.keywords.some(kw => normalizedQuery.includes(kw))
      );

      if (matched) {
        if (matched.keywords.includes('evaluate')) {
          triggeredResponse = (matched.answer as any)(logs.length, adviceSummaries);
        } else {
          triggeredResponse = (matched.answer as any)();
        }
      } else {
        // General fallback
        triggeredResponse = "I appreciate that inquiry! Although that custom topic bypasses my rule coefficients, remember that reducing transport driving mileage, adopting plant meals, composting, and conserving hot shower heating are the absolute highest impact action categories a global citizen can practice.\n\nType **evaluate** to get a diagnostic audit based on your journal logs, or ask about **beef**, **car**, **water**, or **compost** reasons!";
      }

      const botMsg: ChatMessage = {
        id: `assistant_${Date.now()}`,
        sender: 'assistant',
        text: triggeredResponse,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, botMsg]);
    }, 450);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 bg-slate-900 border border-slate-800 rounded-3xl p-6" id="advisor-assistant-chat">
      
      {/* Quick Presets sidebar */}
      <div className="lg:col-span-1 space-y-4">
        <div className="flex items-center space-x-2">
          <MessageCircleCode className="w-5 h-5 text-emerald-400" />
          <h4 className="text-sm font-bold text-slate-200">Query Presets</h4>
        </div>
        <p className="text-[11px] text-slate-500">Click a preset query below to instantly pull transparent rules-based advisory reports:</p>

        <div className="flex flex-col gap-2">
          {quickPresets.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(preset.query)}
              className="text-left p-3 rounded-2xl bg-slate-850 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition text-xs text-slate-300 font-medium leading-normal flex justify-between items-center group"
            >
              <span>{preset.label}</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 shrink-0 transition" />
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="lg:col-span-3 flex flex-col h-[420px] bg-slate-950 border border-slate-850 rounded-2xl" id="chat-scroller-box">
        
        {/* Chat top info rib */}
        <div className="px-4 py-3 border-b border-slate-850 flex items-center space-x-2 text-xs font-mono">
          <Bot className="w-4.5 h-4.5 text-emerald-400 block" />
          <span className="font-bold text-white uppercase tracking-wider">Compass AI Advisor</span>
          <span className="text-slate-500">•</span>
          <span className="text-emerald-400 font-medium font-mono animate-pulse">Online & Offline-Capable</span>
        </div>

        {/* Messaging Logs Content scroller panel */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-sans">
          {messages.map((m) => {
            const isBot = m.sender === 'assistant';
            return (
              <div 
                key={m.id}
                className={`flex gap-3 max-w-[85%] ${
                  isBot ? 'self-start' : 'self-end flex-row-reverse ml-auto'
                }`}
              >
                {/* Visual Avatar icons */}
                <div className={`p-2 h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                  isBot ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800 text-slate-300'
                }`}>
                  {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                {/* Message Speech bubble text */}
                <div className={`p-3.5 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                  isBot 
                    ? 'bg-slate-850 text-slate-200 border border-slate-800' 
                    : 'bg-emerald-600 text-white rounded-tr-none'
                }`}>
                  {m.text}
                </div>
              </div>
            );
          })}
          <div ref={chatBottomRef} />
        </div>

        {/* Input Text Form Area */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }}
          className="p-3 border-t border-slate-850 flex gap-2"
        >
          <label htmlFor="user-chat-input" className="sr-only">Type your question here</label>
          <input
            id="user-chat-input"
            type="text"
            placeholder="Ask a custom question (e.g. 'Is petrol worse than diesel?' or 'water shower facts')"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 h-11 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl px-4 outline-none text-xs focus:border-emerald-500 placeholder-slate-500"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className={`w-11 h-11 rounded-xl flex items-center justify-center transition shrink-0 ${
              inputText.trim() 
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer shadow' 
                : 'bg-slate-850 text-slate-650 cursor-not-allowed border border-slate-800/60'
            }`}
            id="btn-send-message"
            title="Send chat message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

    </div>
  );
}
