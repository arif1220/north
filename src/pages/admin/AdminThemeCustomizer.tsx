import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { ThemeSettings } from '../../types';
import { DEFAULT_THEME_SETTINGS } from '../../data/defaultData';
import { Palette, Type, Save, RefreshCw } from 'lucide-react';

export const AdminThemeCustomizer: React.FC = () => {
  const { themeSettings, updateThemeSettings } = useCMS();
  const [theme, setTheme] = useState<ThemeSettings>(themeSettings || DEFAULT_THEME_SETTINGS);
  const [saveStatus, setSaveStatus] = useState<{ text: string; isError?: boolean } | null>(null);

  useEffect(() => {
    if (themeSettings) {
      setTheme({ ...DEFAULT_THEME_SETTINGS, ...themeSettings });
    }
  }, [themeSettings]);

  const handleColorChange = (key: keyof ThemeSettings, val: string) => {
    setTheme(prev => ({ ...prev, [key]: val }));
  };

  const handleSave = async () => {
    try {
      setSaveStatus({ text: 'Saving Theme Settings...' });
      await updateThemeSettings(theme);
      setSaveStatus({ text: 'Theme saved live to database!' });
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err: any) {
      setSaveStatus({ text: err?.message || 'Failed to save theme settings', isError: true });
    }
  };

  const handleResetDefaults = () => {
    setTheme({ ...DEFAULT_THEME_SETTINGS });
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900 text-white p-6 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-600 text-white rounded-xl shadow-md">
            <Palette size={22} />
          </div>
          <div>
            <h2 className="font-serif font-bold text-xl text-amber-100">Visual Theme Customizer</h2>
            <p className="text-xs text-slate-400">Customize global brand colors, typography, buttons, and layout rhythm</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {saveStatus && (
            <span className={`text-xs font-mono ${saveStatus.isError ? 'text-rose-400' : 'text-amber-400'}`}>
              {saveStatus.text}
            </span>
          )}
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
          >
            <RefreshCw size={14} /> Reset Defaults
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 rounded-lg flex items-center gap-2 shadow-md transition-colors cursor-pointer"
          >
            <Save size={14} /> Save & Apply Live
          </button>
        </div>
      </div>

      <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Color Palette Controls */}
        <div className="space-y-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
            <Palette size={16} className="text-amber-600" /> Color Palette
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Primary Color */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <label className="text-xs font-semibold text-slate-700 block mb-2">Primary Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={theme.primaryColor || DEFAULT_THEME_SETTINGS.primaryColor}
                  onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border-0 p-0"
                />
                <input
                  type="text"
                  value={theme.primaryColor || DEFAULT_THEME_SETTINGS.primaryColor}
                  onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                  className="flex-1 text-xs font-mono px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
            </div>

            {/* Accent Color */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <label className="text-xs font-semibold text-slate-700 block mb-2">Accent Color (Champagne Gold)</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={theme.accentColor || DEFAULT_THEME_SETTINGS.accentColor}
                  onChange={(e) => handleColorChange('accentColor', e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border-0 p-0"
                />
                <input
                  type="text"
                  value={theme.accentColor || DEFAULT_THEME_SETTINGS.accentColor}
                  onChange={(e) => handleColorChange('accentColor', e.target.value)}
                  className="flex-1 text-xs font-mono px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
            </div>

            {/* Background Color */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <label className="text-xs font-semibold text-slate-700 block mb-2">Page Background</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={theme.bgColor || DEFAULT_THEME_SETTINGS.bgColor}
                  onChange={(e) => handleColorChange('bgColor', e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border-0 p-0"
                />
                <input
                  type="text"
                  value={theme.bgColor || DEFAULT_THEME_SETTINGS.bgColor}
                  onChange={(e) => handleColorChange('bgColor', e.target.value)}
                  className="flex-1 text-xs font-mono px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
            </div>

            {/* Surface Color */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <label className="text-xs font-semibold text-slate-700 block mb-2">Card Surface</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={theme.surfaceColor || DEFAULT_THEME_SETTINGS.surfaceColor}
                  onChange={(e) => handleColorChange('surfaceColor', e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border-0 p-0"
                />
                <input
                  type="text"
                  value={theme.surfaceColor || DEFAULT_THEME_SETTINGS.surfaceColor}
                  onChange={(e) => handleColorChange('surfaceColor', e.target.value)}
                  className="flex-1 text-xs font-mono px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
            </div>

            {/* Button Background */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <label className="text-xs font-semibold text-slate-700 block mb-2">Button Background</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={theme.buttonBg || DEFAULT_THEME_SETTINGS.buttonBg}
                  onChange={(e) => handleColorChange('buttonBg', e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border-0 p-0"
                />
                <input
                  type="text"
                  value={theme.buttonBg || DEFAULT_THEME_SETTINGS.buttonBg}
                  onChange={(e) => handleColorChange('buttonBg', e.target.value)}
                  className="flex-1 text-xs font-mono px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
            </div>

            {/* Button Text */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <label className="text-xs font-semibold text-slate-700 block mb-2">Button Text</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={theme.buttonText || DEFAULT_THEME_SETTINGS.buttonText}
                  onChange={(e) => handleColorChange('buttonText', e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border-0 p-0"
                />
                <input
                  type="text"
                  value={theme.buttonText || DEFAULT_THEME_SETTINGS.buttonText}
                  onChange={(e) => handleColorChange('buttonText', e.target.value)}
                  className="flex-1 text-xs font-mono px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Typography & Spacing Controls */}
        <div className="space-y-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
            <Type size={16} className="text-amber-600" /> Typography & Layout Controls
          </h3>

          <div className="space-y-4">
            {/* Heading Font */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">Heading Font Family</label>
              <select
                value={theme.fontHeading || 'Playfair Display'}
                onChange={(e) => handleColorChange('fontHeading', e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="Playfair Display">Playfair Display (Luxury Serif)</option>
                <option value="Cormorant Garamond">Cormorant Garamond (Fine Elegance)</option>
                <option value="Cinzel">Cinzel (Classic Architectural)</option>
                <option value="Plus Jakarta Sans">Plus Jakarta Sans (Modern Clean)</option>
              </select>
            </div>

            {/* Body Font */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">Body Font Family</label>
              <select
                value={theme.fontBody || 'Plus Jakarta Sans'}
                onChange={(e) => handleColorChange('fontBody', e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                <option value="Inter">Inter</option>
                <option value="Lato">Lato</option>
              </select>
            </div>

            {/* Global Corner Radius */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-700">
                <span>Card Border Radius</span>
                <span className="font-mono text-amber-700">{theme.borderRadius || '2px'}</span>
              </div>
              <input
                type="range"
                min="0"
                max="24"
                step="2"
                value={parseInt(theme.borderRadius || '2', 10)}
                onChange={(e) => handleColorChange('borderRadius', `${e.target.value}px`)}
                className="w-full accent-amber-600"
              />
            </div>

            {/* Live Theme Preview Box */}
            <div className="p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4" style={{ backgroundColor: theme.bgColor || '#fafaf9' }}>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Live Preview Sample</p>
              <div className="p-5 rounded-xl shadow-sm border border-slate-100 space-y-3" style={{ backgroundColor: theme.surfaceColor || '#ffffff', borderRadius: theme.borderRadius || '2px' }}>
                <h4 className="text-lg font-bold" style={{ color: theme.primaryColor || '#1a1d20', fontFamily: theme.fontHeading }}>
                  Kensington Custom Velvet Sectional
                </h4>
                <p className="text-xs" style={{ color: theme.mutedTextColor || '#57534e', fontFamily: theme.fontBody }}>
                  Tailored for Toronto & North York living spaces using kiln-dried hardwood frames and Italian performance velvet.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="px-4 py-2 text-xs font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: theme.buttonBg || '#1a1d20',
                      color: theme.buttonText || '#ffffff',
                      borderRadius: theme.buttonRadius || '2px'
                    }}
                  >
                    View Product
                  </button>
                  <button
                    type="button"
                    className="px-4 py-2 text-xs font-bold uppercase tracking-wider border"
                    style={{
                      borderColor: theme.accentColor || '#c5a880',
                      color: theme.accentColor || '#c5a880',
                      borderRadius: theme.buttonRadius || '2px'
                    }}
                  >
                    Book Showroom
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
