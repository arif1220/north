import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCMS } from '../context/CMSContext';
import { useCart } from '../context/CartContext';
import { BrandLogo } from './BrandLogo';
import {
  Search,
  User,
  ShoppingCart,
  Menu,
  X,
  ChevronDown,
  Truck,
  Moon,
  ShieldCheck,
  Phone,
  Bot,
  MessageSquare
} from 'lucide-react';

interface HeaderProps {
  onOpenAIChat?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAIChat }) => {
  const { settings, categories, isAdminLoggedIn } = useCMS();
  const { totalCount, setIsCartOpen } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const handleNavClick = (url: string) => {
    setMobileMenuOpen(false);
    setActiveDropdown(null);
    if (url === '/#reviews') {
      if (location.pathname === '/') {
        document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate('/');
        setTimeout(() => {
          document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
      return;
    }
    navigate(url);
  };

  const formattedWhatsAppUrl = `https://wa.me/${settings.whatsAppNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    'Hello North Haven, I am inquiring about your luxury furniture and mattresses.'
  )}`;

  const announcementParts = (settings.header.announcementText || '')
    .split('|')
    .map(p => p.trim())
    .filter(Boolean);

  const navItems =
    settings.header.navItems && settings.header.navItems.length > 0
      ? settings.header.navItems
      : [
          { label: 'SHOP', url: '/shop' },
          { label: 'MATTRESSES', url: '/category/mattresses' },
          { label: 'BEDDING', url: '/category/bedding' },
          { label: 'ABOUT US', url: '/page/our-story' },
          { label: 'REVIEWS', url: '/#reviews' },
          { label: 'CONTACT', url: '/contact' }
        ];

  return (
    <header className="w-full sticky top-0 z-40 font-sans shadow-[0_1px_8px_rgba(47,45,42,0.04)]">
      {/* Top Dark Espresso Utility Bar */}
      {settings.header.showAnnouncement && (
        <div className="bg-[#2F2D2A] text-[#EAE4DC] text-[11px] tracking-wide py-2 px-4">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="hidden md:block w-32" />
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 mx-auto">
              {announcementParts.length >= 3 ? (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#C5A46D]" />
                    <span>{announcementParts[0]}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Moon className="w-3.5 h-3.5 text-[#C5A46D]" />
                    <span>{announcementParts[1]}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#C5A46D]" />
                    <span>{announcementParts[2]}</span>
                  </span>
                </>
              ) : (
                <span>{settings.header.announcementText}</span>
              )}
            </div>
            <a
              href={`tel:${settings.header.phoneNumber || settings.phone}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-[#EAE4DC] hover:text-[#C5A46D] transition-colors text-[11px]"
            >
              <Phone className="w-3 h-3 text-[#C5A46D]" />
              <span>Need Help? {settings.header.phoneNumber || settings.phone}</span>
            </a>
          </div>
        </div>
      )}

      {/* Main Warm Off-White Header Bar */}
      <div className="bg-[#FAF8F4] border-b border-[#EAE3D7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] sm:h-[82px] flex items-center justify-between gap-4">
          {/* Left: Mobile Menu Trigger + Brand Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden text-[#2F2D2A] p-2 hover:bg-[#EFEAE0] rounded-md cursor-pointer"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to="/" className="flex items-center py-1">
              <BrandLogo
                brandName={settings.header.logoText || settings.brandName}
                tagline={settings.header.logoSubtext}
                logoImageUrl={settings.header.logoImageUrl}
                compact
              />
            </Link>
          </div>

          {/* Center: Clean Desktop Navigation */}
          <nav className="hidden lg:flex items-center justify-center flex-1">
            <ul className="flex items-center gap-7 xl:gap-9 text-[12px] font-medium tracking-[0.08em] text-[#2F2D2A] uppercase">
              {navItems.map((item, idx) => {
                const matchedCat = categories.find(
                  c =>
                    `/category/${c.slug}` === item.url ||
                    c.name.toLowerCase() === item.label.toLowerCase()
                );
                const subItems =
                  item.subItems && item.subItems.length > 0
                    ? item.subItems
                    : matchedCat?.subcategories?.length
                      ? [
                          { label: `All ${matchedCat.name}`, url: `/category/${matchedCat.slug}` },
                          ...matchedCat.subcategories.map(sub => ({
                            label: sub,
                            url: `/category/${matchedCat.slug}?sub=${encodeURIComponent(sub)}`
                          }))
                        ]
                      : undefined;
                const dropKey = item.id || `nav-${idx}`;

                return (
                  <li
                    key={dropKey}
                    className="relative py-2"
                    onMouseEnter={() => subItems && setActiveDropdown(dropKey)}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    <button
                      type="button"
                      onClick={() => handleNavClick(item.url)}
                      className="flex items-center gap-1 hover:text-[#B4925A] transition-colors py-1 cursor-pointer uppercase tracking-[0.08em]"
                    >
                      <span>{item.label}</span>
                      {subItems && subItems.length > 0 && (
                        <ChevronDown className="w-3.5 h-3.5 text-[#7A7165]" />
                      )}
                    </button>

                    {subItems && subItems.length > 0 && activeDropdown === dropKey && (
                      <div className="absolute top-full left-0 w-56 bg-[#FAF8F4] border border-[#E5DDD0] shadow-xl rounded-b-md py-2 z-50">
                        {subItems.map((sub, sIdx) => (
                          <Link
                            key={sIdx}
                            to={sub.url}
                            onClick={() => setActiveDropdown(null)}
                            className={`block px-4 py-2 text-xs normal-case tracking-normal transition-colors ${
                              sIdx === 0
                                ? 'font-semibold text-[#2F2D2A] hover:bg-[#EFEAE0] border-b border-[#E9E2D6] mb-1'
                                : 'text-[#5C554C] hover:bg-[#EFEAE0] hover:text-[#2F2D2A]'
                            }`}
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right: Search, Admin/Account, Cart */}
          <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
            {settings.header.enableSearch !== false && (
              <button
                type="button"
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 text-[#2F2D2A] hover:text-[#B4925A] hover:bg-[#EFEAE0] rounded-full transition-colors cursor-pointer"
                aria-label="Search Catalog"
                title="Search furniture & mattresses"
              >
                <Search className="w-[19px] h-[19px]" strokeWidth={1.6} />
              </button>
            )}

            <Link
              to={isAdminLoggedIn ? '/admin' : '/admin/login'}
              className="p-2 text-[#2F2D2A] hover:text-[#B4925A] hover:bg-[#EFEAE0] rounded-full transition-colors"
              aria-label="Admin Account"
              title={isAdminLoggedIn ? 'Open Admin CMS Panel' : 'Admin Login'}
            >
              <User className="w-[19px] h-[19px]" strokeWidth={1.6} />
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-[#2F2D2A] hover:text-[#B4925A] hover:bg-[#EFEAE0] rounded-full transition-colors cursor-pointer"
              aria-label="Open Cart"
              title="View Shopping Cart"
            >
              <ShoppingCart className="w-[19px] h-[19px]" strokeWidth={1.6} />
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#2F2D2A] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {totalCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="bg-[#2F2D2A] text-white py-3.5 px-4 border-b border-[#46423D]">
          <div className="max-w-3xl mx-auto">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-3">
              <Search className="w-4 h-4 text-[#C5A46D] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sofas, mattresses, bedding, dining sets..."
                className="w-full bg-transparent text-white placeholder-[#B8B0A4] text-sm focus:outline-hidden py-1"
                autoFocus
              />
              <button
                type="submit"
                className="bg-[#B4925A] hover:bg-[#C5A46D] text-white px-4 py-1.5 rounded-sm text-xs font-semibold tracking-wider uppercase cursor-pointer"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-[#B8B0A4] hover:text-white p-1 cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#FAF8F4] border-b border-[#E5DDD0] px-5 py-5 space-y-3 shadow-lg max-h-[80vh] overflow-y-auto">
          <div className="space-y-1 text-sm font-medium text-[#2F2D2A]">
            {navItems.map((item, idx) => (
              <button
                key={item.id || idx}
                type="button"
                onClick={() => handleNavClick(item.url)}
                className="w-full text-left py-2.5 border-b border-[#EAE3D7] hover:text-[#B4925A] flex items-center justify-between cursor-pointer"
              >
                <span>{item.label}</span>
              </button>
            ))}

            <div className="pt-2 pb-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7A7165] block mb-2">
                Categories
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="bg-white border border-[#E6DFD3] px-3 py-2 rounded-sm text-[#2F2D2A] hover:border-[#B4925A]"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            <Link
              to="/showroom"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 border-b border-[#EAE3D7] hover:text-[#B4925A]"
            >
              Showroom (120 Norfinch Dr)
            </Link>
            <Link
              to={isAdminLoggedIn ? '/admin' : '/admin/login'}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 border-b border-[#EAE3D7] text-[#8F6F3D] font-semibold"
            >
              {isAdminLoggedIn ? 'Admin CMS Dashboard' : 'Admin Login'}
            </Link>
          </div>

          <div className="pt-2 grid grid-cols-2 gap-2.5">
            {settings.header.enableAIChat && onOpenAIChat && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAIChat();
                }}
                className="flex items-center justify-center gap-1.5 bg-[#2F2D2A] text-white py-2.5 rounded-sm text-xs font-semibold"
              >
                <Bot className="w-4 h-4 text-[#C5A46D]" />
                <span>Concierge</span>
              </button>
            )}
            {settings.header.enableWhatsApp && (
              <a
                href={formattedWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 bg-[#25D366] text-white py-2.5 rounded-sm text-xs font-semibold"
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
