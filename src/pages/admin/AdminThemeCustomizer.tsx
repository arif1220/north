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
    <div className="bg-white rounded-xl shadow-xs border border-[#EAE3D7] overflow-hidden max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-[#F3EFE8] text-[#2F2D2A] p-6 border-b border-[#EAE3D7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#2F2D2A] text-[#C5A46D] rounded-lg shadow-xs">
            <Palette size={22} />
          </div>
          <div>
            <h2 className="font-serif font-bold text-xl text-[#2F2D2A]">Visual Theme Customizer</h2>
            <p className="text-xs text-[#7A7165]">Customize global brand colors, typography, buttons, and layout rhythm</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {saveStatus && (
            <span className={`text-xs font-mono ${saveStatus.isError ? 'text-rose-700' : 'text-[#8C6D3F]'}`}>
              {saveStatus.text}
            </span>
          )}
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3.5 py-2 text-xs font-semibold text-[#5C554C] hover:text-[#2F2D2A] bg-white hover:bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw size={14} /> Reset Defaults
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 text-xs font-bold text-white bg-[#B4925A] hover:bg-[#9E7F4B] rounded-lg flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <Save size={14} /> Save &amp; Apply Live
          </button>
        </div>
      </div>

      <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Color Palette Controls */}
        <div className="space-y-6">
          <h3 className="text-sm font-bold text-[#2F2D2A] uppercase tracking-wider flex items-center gap-2 border-b border-[#EAE3D7] pb-2">
            <Palette size={16} className="text-[#B4925A]" /> Color Palette
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Primary Color */}
            <div className="p-3 bg-[#FAF8F4] rounded-xl border border-[#EAE3D7]">
              <label className="text-xs font-semibold text-[#5C554C] block mb-2">Primary Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={theme.primaryColor || DEFAULT_THEME_SETTINGS.primaryColor}
                  onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border border-[#E5DDD0] p-0"
                />
                <input
                  type="text"
                  value={theme.primaryColor || DEFAULT_THEME_SETTINGS.primaryColor}
                  onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                  className="flex-1 text-xs font-mono px-3 py-2 border border-[#E5DDD0] rounded-lg bg-white text-[#2F2D2A]"
                />
              </div>
            </div>

            {/* Accent Color */}
            <div className="p-3 bg-[#FAF8F4] rounded-xl border border-[#EAE3D7]">
              <label className="text-xs font-semibold text-[#5C554C] block mb-2">Accent Color (Champagne Gold)</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={theme.accentColor || DEFAULT_THEME_SETTINGS.accentColor}
                  onChange={(e) => handleColorChange('accentColor', e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border border-[#E5DDD0] p-0"
                />
                <input
                  type="text"
                  value={theme.accentColor || DEFAULT_THEME_SETTINGS.accentColor}
                  onChange={(e) => handleColorChange('accentColor', e.target.value)}
                  className="flex-1 text-xs font-mono px-3 py-2 border border-[#E5DDD0] rounded-lg bg-white text-[#2F2D2A]"
                />
              </div>
            </div>

            {/* Background Color */}
            <div className="p-3 bg-[#FAF8F4] rounded-xl border border-[#EAE3D7]">
              <label className="text-xs font-semibold text-[#5C554C] block mb-2">Page Background</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={theme.bgColor || DEFAULT_THEME_SETTINGS.bgColor}
                  onChange={(e) => handleColorChange('bgColor', e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border border-[#E5DDD0] p-0"
                />
                <input
                  type="text"
                  value={theme.bgColor || DEFAULT_THEME_SETTINGS.bgColor}
                  onChange={(e) => handleColorChange('bgColor', e.target.value)}
                  className="flex-1 text-xs font-mono px-3 py-2 border border-[#E5DDD0] rounded-lg bg-white text-[#2F2D2A]"
                />
              </div>
            </div>

            {/* Surface Color */}
            <div className="p-3 bg-[#FAF8F4] rounded-xl border border-[#EAE3D7]">
              <label className="text-xs font-semibold text-[#5C554C] block mb-2">Card Surface</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={theme.surfaceColor || DEFAULT_THEME_SETTINGS.surfaceColor}
                  onChange={(e) => handleColorChange('surfaceColor', e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border border-[#E5DDD0] p-0"
                />
                <input
                  type="text"
                  value={theme.surfaceColor || DEFAULT_THEME_SETTINGS.surfaceColor}
                  onChange={(e) => handleColorChange('surfaceColor', e.target.value)}
                  className="flex-1 text-xs font-mono px-3 py-2 border border-[#E5DDD0] rounded-lg bg-white text-[#2F2D2A]"
                />
              </div>
            </div>

            {/* Button Background */}
            <div className="p-3 bg-[#FAF8F4] rounded-xl border border-[#EAE3D7]">
              <label className="text-xs font-semibold text-[#5C554C] block mb-2">Button Background</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={theme.buttonBg || DEFAULT_THEME_SETTINGS.buttonBg}
                  onChange={(e) => handleColorChange('buttonBg', e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border border-[#E5DDD0] p-0"
                />
                <input
                  type="text"
                  value={theme.buttonBg || DEFAULT_THEME_SETTINGS.buttonBg}
                  onChange={(e) => handleColorChange('buttonBg', e.target.value)}
                  className="flex-1 text-xs font-mono px-3 py-2 border border-[#E5DDD0] rounded-lg bg-white text-[#2F2D2A]"
                />
              </div>
            </div>

            {/* Button Text */}
            <div className="p-3 bg-[#FAF8F4] rounded-xl border border-[#EAE3D7]">
              <label className="text-xs font-semibold text-[#5C554C] block mb-2">Button Text</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={theme.buttonText || DEFAULT_THEME_SETTINGS.buttonText}
                  onChange={(e) => handleColorChange('buttonText', e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border border-[#E5DDD0] p-0"
                />
                <input
                  type="text"
                  value={theme.buttonText || DEFAULT_THEME_SETTINGS.buttonText}
                  onChange={(e) => handleColorChange('buttonText', e.target.value)}
                  className="flex-1 text-xs font-mono px-3 py-2 border border-[#E5DDD0] rounded-lg bg-white text-[#2F2D2A]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Typography & Spacing Controls */}
        <div className="space-y-6">
          <h3 className="text-sm font-bold text-[#2F2D2A] uppercase tracking-wider flex items-center gap-2 border-b border-[#EAE3D7] pb-2">
            <Type size={16} className="text-[#B4925A]" /> Typography &amp; Layout Controls
          </h3>

          <div className="space-y-4">
            {/* Heading Font */}
            <div className="p-4 bg-[#FAF8F4] rounded-xl border border-[#EAE3D7] space-y-2">
              <label className="text-xs font-semibold text-[#5C554C] block">Heading Font Family</label>
              <select
                value={theme.fontHeading || 'Playfair Display'}
                onChange={(e) => handleColorChange('fontHeading', e.target.value)}
                className="w-full text-xs px-3 py-2 border border-[#E5DDD0] rounded-lg bg-white text-[#2F2D2A] focus:outline-none focus:ring-2 focus:ring-[#B4925A]/30"
              >
                <option value="Playfair Display">Playfair Display (Luxury Serif)</option>
                <option value="Cormorant Garamond">Cormorant Garamond (Fine Elegance)</option>
                <option value="Cinzel">Cinzel (Classic Architectural)</option>
                <option value="Plus Jakarta Sans">Plus Jakarta Sans (Modern Clean)</option>
              </select>
            </div>

            {/* Body Font */}
            <div className="p-4 bg-[#FAF8F4] rounded-xl border border-[#EAE3D7] space-y-2">
              <label className="text-xs font-semibold text-[#5C554C] block">Body Font Family</label>
              <select
                value={theme.fontBody || 'Plus Jakarta Sans'}
                onChange={(e) => handleColorChange('fontBody', e.target.value)}
                className="w-full text-xs px-3 py-2 border border-[#E5DDD0] rounded-lg bg-white text-[#2F2D2A] focus:outline-none focus:ring-2 focus:ring-[#B4925A]/30"
              >
                <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                <option value="DM Sans">DM Sans</option>
                <option value="Lato">Lato</option>
              </select>
            </div>

            {/* Global Corner Radius */}
            <div className="p-4 bg-[#FAF8F4] rounded-xl border border-[#EAE3D7] space-y-2">
              <div className="flex justify-between items-center text-xs font-semibold text-[#5C554C]">
                <span>Card Border Radius</span>
                <span className="font-mono text-[#B4925A] tabular-nums">{theme.borderRadius || '6px'}</span>
              </div>
              <input
                type="range"
                min="0"
                max="24"
                step="2"
                value={parseInt(theme.borderRadius || '6', 10)}
                onChange={(e) => handleColorChange('borderRadius', `${e.target.value}px`)}
                className="w-full accent-[#B4925A]"
              />
            </div>

            {/* Live Theme Preview Box */}
            <div className="p-6 rounded-xl border border-[#EAE3D7] shadow-xs space-y-4" style={{ backgroundColor: theme.bgColor || '#FAF8F4' }}>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#7A7165]">Live Preview Sample</p>
              <div className="p-5 rounded-xl shadow-xs border border-[#EAE3D7] space-y-3" style={{ backgroundColor: theme.surfaceColor || '#ffffff', borderRadius: theme.borderRadius || '6px' }}>
                <h4 className="text-lg font-bold" style={{ color: theme.primaryColor || '#2F2D2A', fontFamily: theme.fontHeading }}>
                  Kensington Custom Velvet Sectional
                </h4>
                <p className="text-xs" style={{ color: theme.mutedTextColor || '#5C554C', fontFamily: theme.fontBody }}>
                  Tailored for Toronto &amp; North York living spaces using kiln-dried hardwood frames and Italian performance velvet.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="px-4 py-2 text-xs font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: theme.buttonBg || '#B4925A',
                      color: theme.buttonText || '#ffffff',
                      borderRadius: theme.buttonRadius || '6px'
                    }}
                  >
                    View Product
                  </button>
                  <button
                    type="button"
                    className="px-4 py-2 text-xs font-bold uppercase tracking-wider border"
                    style={{
                      borderColor: theme.accentColor || '#B4925A',
                      color: theme.accentColor || '#B4925A',
                      borderRadius: theme.buttonRadius || '6px'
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
