import React, { useState, useRef, useEffect } from 'react';
import { useCMS } from '../context/CMSContext';
import { useCart } from '../context/CartContext';
import { AIMessage } from '../types';
import { Bot, Send, X, MessageSquare, Sparkles, ArrowRight, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';

interface AIChatWidgetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AIChatWidget: React.FC<AIChatWidgetProps> = ({ isOpen, onClose }) => {
  const { aiSettings, askAIConcierge, products, settings } = useCMS();
  const { addToCart } = useCart();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      role: 'model',
      content: aiSettings.welcomeMessage
    }
  ]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const supportWhatsappUrl = `https://wa.me/${settings.whatsAppNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    'Hello North Haven Customer Support, I need assistance with your furniture or delivery.'
  )}`;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (!isOpen) return null;

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    const userMsg: AIMessage = { role: 'user', content: query };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput('');
    setLoading(true);

    const historyForApi = newHistory.map(m => ({
      role: m.role,
      content: m.content
    }));

    const result = await askAIConcierge(query, historyForApi);

    setMessages([
      ...newHistory,
      {
        role: 'model',
        content: result.reply,
        recommendedProductIds: result.recommendedProductIds
      }
    ]);
    setLoading(false);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 w-full max-w-md bg-white border border-stone-300 rounded-lg shadow-2xl overflow-hidden flex flex-col h-[580px] font-sans animate-fadeIn">
      {/* Header */}
      <div className="bg-[#2F2D2A] text-white px-4 py-3 flex items-center justify-between border-b border-[#B4925A]">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-[#B4925A] text-white rounded-full">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif font-semibold text-sm tracking-wide text-[#FAF8F4]">
              {aiSettings.botName}
            </h3>
            <span className="text-[10px] text-[#C5A46D] block">
              North York Showroom Concierge
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {settings.header.enableWhatsApp !== false && (
            <a
              href={supportWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="WhatsApp Customer Support"
              className="inline-flex items-center gap-1 text-[10px] font-semibold bg-[#25D366]/20 hover:bg-[#25D366] text-[#FAF8F4] border border-[#25D366]/50 px-2 py-1 rounded-sm transition-colors"
            >
              <MessageSquare className="w-3 h-3" />
              <span>Support</span>
            </a>
          )}
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-white p-1 rounded-sm cursor-pointer"
            aria-label="Close Assistant"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50/50 text-xs leading-relaxed">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-lg p-3 ${
                msg.role === 'user'
                  ? 'bg-[#1a1d20] text-white rounded-br-none'
                  : 'bg-white border border-stone-200 text-stone-800 rounded-bl-none shadow-2xs'
              }`}
            >
              <div className="whitespace-pre-line">{msg.content}</div>

              {/* Recommended Product Cards */}
              {msg.recommendedProductIds && msg.recommendedProductIds.length > 0 && (
                <div className="mt-3 pt-3 border-t border-stone-100 space-y-2">
                  <div className="flex items-center gap-1 font-bold text-[10px] text-[#c5a880] uppercase tracking-wider">
                    <Sparkles className="w-3 h-3" /> Recommended Showroom Pieces:
                  </div>
                  {msg.recommendedProductIds.map(id => {
                    const prod = products.find(p => p.id === id);
                    if (!prod) return null;

                    return (
                      <div
                        key={prod.id}
                        className="flex items-center gap-2 bg-stone-50 border border-stone-200 p-2 rounded-sm text-[11px]"
                      >
                        <img
                          src={prod.image}
                          alt={prod.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 object-cover rounded-xs shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="font-bold text-stone-900 block truncate">{prod.name}</span>
                          <span className="text-[10px] text-stone-500 block truncate">{prod.material}</span>
                          <div className="flex items-center gap-3 mt-1">
                            <Link
                              to={`/product/${prod.slug}`}
                              onClick={onClose}
                              className="text-[10px] font-bold text-stone-900 underline flex items-center gap-0.5"
                            >
                              Details <ArrowRight className="w-2.5 h-2.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                addToCart(prod, 1);
                                onClose();
                              }}
                              className="text-[10px] font-bold text-[#9C7F52] hover:text-[#2F2D2A] flex items-center gap-0.5 cursor-pointer"
                            >
                              <ShoppingCart className="w-2.5 h-2.5" /> Add to Cart
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <span className="text-[9px] text-stone-400 mt-1 px-1">
              {msg.role === 'user' ? 'You' : aiSettings.botName}
            </span>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-stone-500 text-xs italic bg-white border border-stone-200 p-2.5 rounded-lg max-w-[70%]">
            <Bot className="w-4 h-4 text-[#c5a880] animate-spin" />
            <span>Consulting North Haven catalog...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggested Quick Questions */}
      {messages.length < 3 && aiSettings.suggestedQuestions.length > 0 && (
        <div className="px-3 py-2 bg-stone-100/70 border-t border-stone-200 flex gap-1.5 overflow-x-auto text-[10px] whitespace-nowrap">
          {aiSettings.suggestedQuestions.map((q, i) => (
            <button
              key={i}
              onClick={() => handleSend(q)}
              className="bg-white border border-stone-300 text-stone-700 px-2.5 py-1 rounded-full hover:border-stone-900 hover:text-stone-950 transition-colors shrink-0"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 bg-white border-t border-stone-200 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about sofas, dimensions, custom velvet..."
          className="flex-1 bg-stone-100 border border-stone-200 rounded-md px-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#c5a880]"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="bg-[#1a1d20] hover:bg-[#c5a880] hover:text-stone-950 text-white p-2 rounded-md transition-colors disabled:opacity-50"
          aria-label="Send Message"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
