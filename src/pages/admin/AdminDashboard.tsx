import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import { AdminProducts } from './AdminProducts';
import { AdminCategories } from './AdminCategories';
import { AdminHomepageEditor } from './AdminHomepageEditor';
import { AdminHeaderFooter } from './AdminHeaderFooter';
import { AdminAISettings } from './AdminAISettings';
import { AdminInquiries } from './AdminInquiries';
import { AdminOrders } from './AdminOrders';
import { AdminUsers } from './AdminUsers';
import { AdminDatabaseBackup } from './AdminDatabaseBackup';
import { AdminVisualBuilder } from './AdminVisualBuilder';
import { AdminThemeCustomizer } from './AdminThemeCustomizer';
import { AdminMediaLibrary } from './AdminMediaLibrary';
import { AdminSecurity } from './AdminSecurity';
import {
  Package,
  Grid,
  Layout,
  Settings,
  Bot,
  Inbox,
  Database,
  LogOut,
  ShieldCheck,
  Home,
  Palette,
  Image as ImageIcon,
  Sparkles,
  KeyRound,
  ShoppingBag,
  Users
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const AdminDashboard: React.FC = () => {
  const { logoutAdmin, products, categories, inquiries, orders, users, mediaItems } = useCMS();
  const [activeTab, setActiveTab] = useState<
    | 'builder'
    | 'homepage'
    | 'theme'
    | 'media'
    | 'header-footer'
    | 'products'
    | 'categories'
    | 'orders'
    | 'users'
    | 'ai'
    | 'inquiries'
    | 'security'
    | 'database'
  >('builder');
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutAdmin();
    navigate('/admin/login');
  };

  const navTabs = [
    { id: 'orders' as const, label: `Orders (${orders.length})`, icon: ShoppingBag },
    { id: 'users' as const, label: `Users (${users.length})`, icon: Users },
    { id: 'products' as const, label: `Products (${products.length})`, icon: Package },
    { id: 'categories' as const, label: `Categories (${categories.length})`, icon: Grid },
    { id: 'homepage' as const, label: 'Homepage', icon: Layout },
    { id: 'builder' as const, label: 'Visual Builder', icon: Sparkles },
    { id: 'theme' as const, label: 'Theme Customizer', icon: Palette },
    { id: 'media' as const, label: `Media Library (${mediaItems.length})`, icon: ImageIcon },
    { id: 'header-footer' as const, label: 'Header & Footer', icon: Settings },
    { id: 'inquiries' as const, label: `Inquiries (${inquiries.length})`, icon: Inbox },
    { id: 'ai' as const, label: 'AI Concierge', icon: Bot },
    { id: 'security' as const, label: 'Password & Security', icon: KeyRound },
    { id: 'database' as const, label: 'Database & Backup', icon: Database }
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#2F2D2A] font-sans pb-16">
      {/* Top Espresso Strip matching storefront announcement bar */}
      <div className="bg-[#2F2D2A] text-[#EAE4DC] border-b border-[#3F3B36] text-[11px] tracking-wide py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span className="font-medium tracking-[0.14em] uppercase text-[#C5A46D]">
            North Haven Atelier · Management Studio
          </span>
          <span className="text-[#C7BEB2] hidden sm:inline tabular-nums">
            {products.length} Products · {categories.length} Categories · {orders.length} Orders · {users.length} Users
          </span>
        </div>
      </div>

      {/* Main Warm Off-White Admin Header Bar */}
      <header className="bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#EAE3D7] sticky top-0 z-30 shadow-[0_1px_10px_rgba(47,45,42,0.05)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 bg-[#2F2D2A] text-[#C5A46D] rounded-lg shadow-xs shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-serif font-bold text-lg tracking-wider uppercase block text-[#2F2D2A] truncate">
                NORTH HAVEN VISUAL CMS
              </span>
              <span className="text-[11px] text-[#7A7165] block truncate">
                Showroom Catalog, Page Builder &amp; Storefront Controls
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs shrink-0">
            <Link
              to="/"
              target="_blank"
              className="text-[#2F2D2A] hover:text-[#B4925A] flex items-center gap-1.5 bg-white hover:bg-[#F3EFE8] px-3.5 py-2 rounded-lg border border-[#E5DDD0] transition-colors font-semibold whitespace-nowrap shrink-0"
            >
              <Home className="w-3.5 h-3.5 text-[#B4925A]" />
              <span>View Live Website</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="text-[#5C554C] hover:text-rose-700 hover:bg-rose-50/70 flex items-center gap-1.5 px-3 py-2 rounded-lg border border-transparent hover:border-rose-200 transition-colors font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-[#F3EFE8]/85 border-t border-[#EAE3D7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs py-2.5 scrollbar-none">
              {navTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-semibold tracking-wide transition-all shrink-0 whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#2F2D2A] text-[#FAF8F4] shadow-xs'
                        : 'text-[#5C554C] hover:text-[#2F2D2A] hover:bg-white/80'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#C5A46D]' : 'text-[#7A7165]'}`} />
                    <span className="tabular-nums">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'builder' && <AdminVisualBuilder />}
        {activeTab === 'homepage' && (
          <div className="bg-white text-[#2F2D2A] border border-[#EAE3D7] rounded-xl p-6 shadow-xs">
            <AdminHomepageEditor />
          </div>
        )}
        {activeTab === 'theme' && <AdminThemeCustomizer />}
        {activeTab === 'media' && <AdminMediaLibrary />}
        {activeTab === 'header-footer' && <AdminHeaderFooter />}
        {activeTab === 'products' && (
          <div className="bg-white text-[#2F2D2A] border border-[#EAE3D7] rounded-xl p-6 shadow-xs">
            <AdminProducts />
          </div>
        )}
        {activeTab === 'orders' && (
          <div className="bg-white text-[#2F2D2A] border border-[#EAE3D7] rounded-xl p-6 shadow-xs">
            <AdminOrders />
          </div>
        )}
        {activeTab === 'users' && (
          <div className="bg-white text-[#2F2D2A] border border-[#EAE3D7] rounded-xl p-6 shadow-xs">
            <AdminUsers />
          </div>
        )}
        {activeTab === 'categories' && (
          <div className="bg-white text-[#2F2D2A] border border-[#EAE3D7] rounded-xl p-6 shadow-xs">
            <AdminCategories />
          </div>
        )}
        {activeTab === 'ai' && (
          <div className="bg-white text-[#2F2D2A] border border-[#EAE3D7] rounded-xl p-6 shadow-xs">
            <AdminAISettings />
          </div>
        )}
        {activeTab === 'inquiries' && (
          <div className="bg-white text-[#2F2D2A] border border-[#EAE3D7] rounded-xl p-6 shadow-xs">
            <AdminInquiries />
          </div>
        )}
        {activeTab === 'security' && (
          <div className="bg-white text-[#2F2D2A] border border-[#EAE3D7] rounded-xl p-6 shadow-xs">
            <AdminSecurity />
          </div>
        )}
        {activeTab === 'database' && (
          <div className="bg-white text-[#2F2D2A] border border-[#EAE3D7] rounded-xl p-6 shadow-xs">
            <AdminDatabaseBackup />
          </div>
        )}
      </main>
    </div>
  );
};
