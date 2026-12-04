import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import { AdminProducts } from './AdminProducts';
import { AdminCategories } from './AdminCategories';
import { AdminHomepageEditor } from './AdminHomepageEditor';
import { AdminHeaderFooter } from './AdminHeaderFooter';
import { AdminAISettings } from './AdminAISettings';
import { AdminInquiries } from './AdminInquiries';
import { AdminHostingerExport } from './AdminHostingerExport';
import { AdminVisualBuilder } from './AdminVisualBuilder';
import { AdminThemeCustomizer } from './AdminThemeCustomizer';
import { AdminMediaLibrary } from './AdminMediaLibrary';
import { AdminSecurity } from './AdminSecurity';
import { Package, Grid, Layout, Settings, Bot, Inbox, Server, LogOut, ShieldCheck, Home, Palette, Image as ImageIcon, Sparkles, KeyRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const AdminDashboard: React.FC = () => {
  const { logoutAdmin, products, categories, inquiries, mediaItems } = useCMS();
  const [activeTab, setActiveTab] = useState<'builder' | 'homepage' | 'theme' | 'media' | 'header-footer' | 'products' | 'categories' | 'ai' | 'inquiries' | 'security' | 'hostinger'>('builder');
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutAdmin();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans pb-16">
      {/* Admin Header Bar */}
      <header className="bg-slate-950 text-white border-b border-slate-800 sticky top-0 z-30 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-600 text-white rounded-lg shadow-md">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-serif font-bold text-lg tracking-wider uppercase block text-amber-100">
                NORTH HAVEN VISUAL CMS
              </span>
              <span className="text-[10px] text-amber-400/80 font-mono block">
                Visual Builder & Management Console
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4 text-xs">
            <Link
              to="/"
              target="_blank"
              className="text-slate-300 hover:text-white flex items-center gap-1.5 bg-slate-800/80 hover:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
            >
              <Home className="w-3.5 h-3.5 text-amber-500" />
              <span>View Live Website</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="text-slate-400 hover:text-rose-400 flex items-center gap-1 px-2 py-1 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-slate-950/60 border-t border-slate-800/80">
          <div className="flex items-center space-x-1 overflow-x-auto text-xs py-2 scrollbar-none">
            {/* Visual Builder Tab */}
            <button
              type="button"
              onClick={() => setActiveTab('builder')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold uppercase transition-all shrink-0 cursor-pointer ${
                activeTab === 'builder' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Visual Builder</span>
            </button>

            {/* Homepage Sections Tab */}
            <button
              type="button"
              onClick={() => setActiveTab('homepage')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold uppercase transition-all shrink-0 cursor-pointer ${
                activeTab === 'homepage' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Layout className="w-4 h-4" />
              <span>Homepage</span>
            </button>

            {/* Theme Customizer Tab */}
            <button
              type="button"
              onClick={() => setActiveTab('theme')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold uppercase transition-all shrink-0 cursor-pointer ${
                activeTab === 'theme' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Palette className="w-4 h-4" />
              <span>Theme Customizer</span>
            </button>

            {/* Media Library Tab */}
            <button
              type="button"
              onClick={() => setActiveTab('media')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold uppercase transition-all shrink-0 cursor-pointer ${
                activeTab === 'media' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Media Library ({mediaItems.length})</span>
            </button>

            {/* Header & Footer Tab */}
            <button
              type="button"
              onClick={() => setActiveTab('header-footer')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold uppercase transition-all shrink-0 cursor-pointer ${
                activeTab === 'header-footer' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Header & Footer</span>
            </button>

            {/* Products Tab */}
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold uppercase transition-all shrink-0 cursor-pointer ${
                activeTab === 'products' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Products ({products.length})</span>
            </button>

            {/* Categories Tab */}
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold uppercase transition-all shrink-0 cursor-pointer ${
                activeTab === 'categories' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Grid className="w-4 h-4" />
              <span>Categories ({categories.length})</span>
            </button>

            {/* AI Concierge Tab */}
            <button
              type="button"
              onClick={() => setActiveTab('ai')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold uppercase transition-all shrink-0 cursor-pointer ${
                activeTab === 'ai' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Bot className="w-4 h-4" />
              <span>AI Concierge</span>
            </button>

            {/* Inquiries Tab */}
            <button
              type="button"
              onClick={() => setActiveTab('inquiries')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold uppercase transition-all shrink-0 cursor-pointer ${
                activeTab === 'inquiries' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Inbox className="w-4 h-4" />
              <span>Inquiries ({inquiries.length})</span>
            </button>

            {/* Security & Password Tab */}
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold uppercase transition-all shrink-0 cursor-pointer ${
                activeTab === 'security' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <KeyRound className="w-4 h-4" />
              <span>Password &amp; Security</span>
            </button>

            {/* Hostinger Export Tab */}
            <button
              type="button"
              onClick={() => setActiveTab('hostinger')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold uppercase transition-all shrink-0 cursor-pointer ${
                activeTab === 'hostinger' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Server className="w-4 h-4" />
              <span>Hostinger Export</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'builder' && <AdminVisualBuilder />}
        {activeTab === 'homepage' && <div className="bg-white text-slate-900 rounded-2xl p-6"><AdminHomepageEditor /></div>}
        {activeTab === 'theme' && <AdminThemeCustomizer />}
        {activeTab === 'media' && <AdminMediaLibrary />}
        {activeTab === 'header-footer' && <AdminHeaderFooter />}
        {activeTab === 'products' && <div className="bg-white text-slate-900 rounded-2xl p-6"><AdminProducts /></div>}
        {activeTab === 'categories' && <div className="bg-white text-slate-900 rounded-2xl p-6"><AdminCategories /></div>}
        {activeTab === 'ai' && <div className="bg-white text-slate-900 rounded-2xl p-6"><AdminAISettings /></div>}
        {activeTab === 'inquiries' && <div className="bg-white text-slate-900 rounded-2xl p-6"><AdminInquiries /></div>}
        {activeTab === 'security' && <div className="bg-white text-slate-900 rounded-2xl p-6"><AdminSecurity /></div>}
        {activeTab === 'hostinger' && <div className="bg-white text-slate-900 rounded-2xl p-6"><AdminHostingerExport /></div>}
      </main>
    </div>
  );
};
