import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Loader2, Bot, User } from 'lucide-react';
import { sendChatMessage } from '../services/api';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hi! I\'m the ClassicDB assistant. Ask me anything about the Classicmodels data — customers, products, revenue, and more!',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    // Add user message
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await sendChatMessage(text);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.data.answer },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Error: ${err.response?.data?.message || err.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          id="btn-chat-toggle"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 rounded-full flex items-center justify-center shadow-2xl z-50 transition-all duration-300 hover:scale-110 cursor-pointer"
          style={{
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            boxShadow: '0 8px 32px rgba(59,130,246,0.4)',
          }}
        >
          <MessageCircle size={24} className="text-white" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[32rem] flex flex-col z-50 rounded-2xl overflow-hidden shadow-2xl animate-slide-up"
          style={{
            background: 'rgba(15,23,42,0.97)',
            border: '1px solid rgba(148,163,184,0.12)',
            boxShadow: '0 24px 48px rgba(0,0,0,0.5)',
          }}
        >
          {/* Header */}
          <div className="px-5 py-4 flex items-center justify-between flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(139,92,246,0.1))',
              borderBottom: '1px solid rgba(148,163,184,0.08)',
            }}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}
              >
                <Bot size={18} className="text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">AI Assistant</p>
                <p className="text-xs text-surface-400">Classicmodels Q&A</p>
              </div>
            </div>
            <button
              id="btn-chat-close"
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-surface-400 hover:text-white hover:bg-surface-700/50 transition-all cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                  msg.role === 'user' ? 'bg-primary-600/20' : 'bg-accent-500/15'
                }`}>
                  {msg.role === 'user'
                    ? <User size={14} className="text-primary-400" />
                    : <Bot size={14} className="text-accent-400" />
                  }
                </div>
                <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-primary-600/20 text-surface-100 rounded-tr-md'
                    : 'bg-surface-800/60 text-surface-200 rounded-tl-md'
                }`}>
                  <pre className="whitespace-pre-wrap font-sans text-sm">{msg.content}</pre>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-accent-500/15">
                  <Bot size={14} className="text-accent-400" />
                </div>
                <div className="bg-surface-800/60 px-4 py-3 rounded-2xl rounded-tl-md">
                  <Loader2 size={16} className="text-surface-400 animate-spin" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="px-4 pb-4 pt-2 flex-shrink-0">
            <div className="flex items-center gap-2 bg-surface-900/80 rounded-xl border border-surface-700/50 px-3 py-1.5 focus-within:border-primary-500/50 transition-all">
              <input
                id="chat-input"
                type="text"
                placeholder="Ask about your data..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                disabled={loading}
                className="flex-1 bg-transparent text-sm text-surface-100 placeholder-surface-500 focus:outline-none py-2"
              />
              <button
                id="btn-chat-send"
                onClick={handleSend}
                disabled={!input.trim() || loading}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-primary-400 hover:bg-primary-600/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
