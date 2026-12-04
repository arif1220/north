import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { Bot, Save, Check, AlertCircle } from 'lucide-react';

export const AdminAISettings: React.FC = () => {
  const { aiSettings, updateAISettings } = useCMS();
  const [formState, setFormState] = useState({ ...aiSettings });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setFormState({ ...aiSettings });
  }, [aiSettings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSaving(true);
    try {
      await updateAISettings(formState);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save AI concierge configuration.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="bg-white p-4 border border-stone-200 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-bold uppercase text-stone-900 flex items-center gap-2">
            <Bot className="w-5 h-5 text-[#c5a880]" />
            AI PRODUCT CONCIERGE CONFIGURATION
          </h2>
          <p className="text-xs text-stone-500">
            Tune system instructions, Gemini model configuration, welcome message, and suggested customer queries.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={saving}
          className="bg-[#1a1d20] hover:bg-[#c5a880] hover:text-stone-950 text-white font-bold px-6 py-2.5 text-xs tracking-wider uppercase flex items-center gap-2 rounded-xs shadow-2xs cursor-pointer disabled:opacity-50"
        >
          {saved ? <Check className="w-4 h-4 text-emerald-400" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'SAVING...' : saved ? 'AI PROMPT SAVED!' : 'SAVE AI PROMPT'}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3 rounded-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 border border-stone-200 rounded-sm space-y-6 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 p-3 bg-stone-50 border border-stone-200 rounded-xs">
          <label className="flex items-center gap-2 font-bold text-stone-800 cursor-pointer">
            <input
              type="checkbox"
              checked={formState.enabled ?? true}
              onChange={(e) => setFormState({ ...formState, enabled: e.target.checked })}
              className="rounded-xs"
            />
            <span>Enable AI Furniture Concierge Widget</span>
          </label>

          <div className="flex items-center gap-2">
            <label className="font-bold text-stone-700 uppercase">Gemini Model:</label>
            <select
              value={formState.modelAlias || 'gemini-4-hydrogen'}
              onChange={(e) => setFormState({ ...formState, modelAlias: e.target.value })}
              className="bg-white border border-stone-200 rounded-xs px-2.5 py-1.5 text-stone-900 font-mono"
            >
              <option value="gemini-4-hydrogen">Gemini Flash (gemini-4-hydrogen)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="font-bold text-stone-700 uppercase">Assistant Name</label>
            <input
              type="text"
              value={formState.botName}
              onChange={(e) => setFormState({ ...formState, botName: e.target.value })}
              className="w-full bg-stone-50 border border-stone-200 rounded-xs p-2.5 text-stone-900 font-bold"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-stone-700 uppercase">WhatsApp Inquiry Call-To-Action Text</label>
            <input
              type="text"
              value={formState.whatsAppCtaText}
              onChange={(e) => setFormState({ ...formState, whatsAppCtaText: e.target.value })}
              className="w-full bg-stone-50 border border-stone-200 rounded-xs p-2.5 text-stone-900"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="font-bold text-stone-700 uppercase">Initial Welcome Greeting</label>
          <textarea
            rows={2}
            value={formState.welcomeMessage}
            onChange={(e) => setFormState({ ...formState, welcomeMessage: e.target.value })}
            className="w-full bg-stone-50 border border-stone-200 rounded-xs p-2.5 text-stone-900"
          />
        </div>

        <div className="space-y-1">
          <label className="font-bold text-stone-700 uppercase flex items-center justify-between">
            <span>System Persona Instructions for Gemini API</span>
            <span className="text-[10px] text-stone-400 font-mono">Grounded by real inventory DB</span>
          </label>
          <textarea
            rows={8}
            value={formState.systemInstructions}
            onChange={(e) => setFormState({ ...formState, systemInstructions: e.target.value })}
            className="w-full bg-stone-50 border border-stone-200 rounded-xs p-3 text-stone-900 font-mono text-xs leading-relaxed"
          />
        </div>

        <div className="space-y-1">
          <label className="font-bold text-stone-700 uppercase">Suggested Customer Quick Questions (Comma separated)</label>
          <input
            type="text"
            value={(formState.suggestedQuestions || []).join(', ')}
            onChange={(e) => setFormState({ ...formState, suggestedQuestions: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
            className="w-full bg-stone-50 border border-stone-200 rounded-xs p-2.5 text-stone-900"
          />
        </div>
      </form>
    </div>
  );
};
