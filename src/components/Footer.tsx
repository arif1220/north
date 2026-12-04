import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCMS } from '../context/CMSContext';
import { BrandLogo } from './BrandLogo';
import { ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const Footer: React.FC = () => {
  const { settings, isAdminLoggedIn, submitInquiry } = useCMS();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const columns = settings.footer.footerColumns || [];

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmitting(true);
    const ok = await submitInquiry({
      name: 'Newsletter Subscriber',
      email: newsletterEmail.trim(),
      phone: '',
      productInterest: 'Newsletter Signup',
      message: `Subscribed via footer newsletter input (${newsletterEmail.trim()})`
    });
    setSubmitting(false);
    if (ok) {
      setSubscribed(true);
      setNewsletterEmail('');
    }
  };

  const socialItems = [
    {
      label: 'Facebook',
      href: settings.footer.socialLinks?.facebook || 'https://facebook.com',
      svg: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
          <path d="M13.5 9H16l-.5 3h-2v9h-3v-9H8.5V9h2V7.2C10.5 4.8 11.9 3.5 14.3 3.5c1 0 1.8.1 2.2.1v2.6h-1.4c-1.1 0-1.6.5-1.6 1.5V9z" />
        </svg>
      )
    },
    {
      label: 'Instagram',
      href: settings.footer.socialLinks?.instagram || 'https://instagram.com',
      svg: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
          <path d="M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3zm0 2A2.5 2.5 0 0 0 5 7.5v9A2.5 2.5 0 0 0 7.5 19h9a2.5 2.5 0 0 0 2.5-2.5v-9A2.5 2.5 0 0 0 16.5 5h-9zm4.5 2.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 0 1 12 7.5zm0 2A2.5 2.5 0 1 0 14.5 12 2.5 2.5 0 0 0 12 9.5zm5.25-3.1a1.1 1.1 0 1 1-1.1 1.1 1.1 1.1 0 0 1 1.1-1.1z" />
        </svg>
      )
    },
    {
      label: 'Pinterest',
      href: settings.footer.socialLinks?.pinterest || 'https://pinterest.com',
      svg: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
          <path d="M12.2 3C7.2 3 4.5 6.4 4.5 9.8c0 1.8.9 3.4 2.4 4 .2.1.4 0 .4-.2l.4-1.4c.1-.2 0-.4-.1-.5-.5-.6-.8-1.4-.8-2.3 0-2.8 2.2-5 5.4-5 2.9 0 4.6 1.7 4.6 4.2 0 3.1-1.6 5.4-3.7 5.4-1.2 0-2-1-1.7-2.2.3-1.4 1-2.8 1-3.8 0-.9-.5-1.6-1.5-1.6-1.2 0-2.1 1.2-2.1 2.8 0 1 .3 1.7.3 1.7l-1.3 5.5c-.3 1.4 0 3.1.1 3.3 0 .1.2.1.3 0 .1-.2 1.6-2 2-3.8l.7-2.7c.4.7 1.5 1.3 2.7 1.3 3.6 0 6-3.2 6-7.4C19.5 5.5 16.4 3 12.2 3z" />
        </svg>
      )
    },
    {
      label: 'YouTube',
      href: settings.footer.socialLinks?.linkedin || 'https://youtube.com',
      svg: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
          <path d="M21.2 7.2a2.7 2.7 0 0 0-1.9-1.9C17.6 4.8 12 4.8 12 4.8s-5.6 0-7.3.5a2.7 2.7 0 0 0-1.9 1.9C2.3 8.9 2.3 12 2.3 12s0 3.1.5 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.3.5 7.3.5s5.6 0 7.3-.5a2.7 2.7 0 0 0 1.9-1.9c.5-1.7.5-4.8.5-4.8s0-3.1-.5-4.8zM10 15.2V8.8l5.5 3.2-5.5 3.2z" />
        </svg>
      )
    }
  ];

  return (
    <footer className="bg-[#F5F2EB] text-[#2F2D2A] font-sans border-t border-[#E6DFD3] pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#E5DDD0]">
          {/* Brand Column */}
          <div className="lg:col-span-3 flex flex-col items-center lg:items-start text-center lg:text-left space-y-4">
            <Link to="/" className="inline-block">
              <BrandLogo
                brandName={settings.footer.logoText || settings.brandName}
                tagline={settings.header.logoSubtext}
                logoImageUrl={settings.footer.logoImageUrl || settings.header.logoImageUrl}
                compact
              />
            </Link>
            <p className="text-xs text-[#6D655C] leading-relaxed max-w-[230px]">
              {settings.footer.aboutText}
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {socialItems.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="w-7 h-7 rounded-full bg-[#4A4640] hover:bg-[#B4925A] text-white flex items-center justify-center transition-colors"
                >
                  {s.svg}
                </a>
              ))}
            </div>
          </div>

          {/* 3 Middle Link Columns (SHOP, CUSTOMER SERVICE, ABOUT US) */}
          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {columns.slice(0, 3).map((col, idx) => (
              <div key={col.id || idx} className="space-y-3">
                <h3 className="text-[11px] font-semibold text-[#2F2D2A] tracking-[0.08em] uppercase">
                  {col.title}
                </h3>
                <ul className="space-y-2 text-xs text-[#6D655C]">
                  {(col.links || []).map((lnk, lIdx) => {
                    const isExternal =
                      lnk.url.startsWith('http://') || lnk.url.startsWith('https://');
                    return (
                      <li key={lnk.id || lIdx}>
                        {isExternal ? (
                          <a
                            href={lnk.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-[#B4925A] transition-colors"
                          >
                            {lnk.label}
                          </a>
                        ) : (
                          <Link to={lnk.url} className="hover:text-[#B4925A] transition-colors">
                            {lnk.label}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          {/* Newsletter Column ("STAY IN THE LOOP") */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-[11px] font-semibold text-[#2F2D2A] tracking-[0.08em] uppercase">
              STAY IN THE LOOP
            </h3>
            <p className="text-xs text-[#6D655C] leading-relaxed">
              Subscribe for exclusive offers, new arrivals, and sleep tips.
            </p>

            {subscribed ? (
              <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2.5 rounded-[4px]">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>You&apos;re subscribed! Welcome to North Haven.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex items-stretch pt-1">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 bg-white border border-[#DCD4C8] border-r-0 rounded-l-[4px] px-3 py-2.5 text-xs text-[#2F2D2A] placeholder-[#9B9286] focus:outline-hidden focus:border-[#B4925A]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  aria-label="Subscribe"
                  className="bg-[#B4925A] hover:bg-[#9D7D49] text-white px-3.5 rounded-r-[4px] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#7A7165] gap-4">
          <p>{settings.footer.copyright}</p>
          <div className="flex items-center flex-wrap gap-6">
            <Link to="/account" className="hover:text-[#B4925A] transition-colors font-medium text-[#2F2D2A]">
              Customer Account
            </Link>
            <Link to="/page/privacy-policy" className="hover:text-[#2F2D2A] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/page/terms-of-service" className="hover:text-[#2F2D2A] transition-colors">
              Terms of Service
            </Link>
            <Link
              to={isAdminLoggedIn ? '/admin' : '/admin/login'}
              className="hover:text-[#B4925A] inline-flex items-center gap-1 transition-colors"
            >
              {isAdminLoggedIn && <ShieldCheck className="w-3.5 h-3.5 text-[#B4925A]" />}
              <span>{isAdminLoggedIn ? 'Admin Dashboard' : 'Admin CMS'}</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
