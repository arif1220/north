import React from 'react';
import { useCMS } from '../context/CMSContext';
import { MessageSquare } from 'lucide-react';

export const WhatsAppButton: React.FC = () => {
  const { settings } = useCMS();

  if (settings.header.enableWhatsApp === false) return null;

  const cleanPhone = (settings.whatsAppNumber || '+14389857452').replace(/[^0-9]/g, '');
  const whatsappMessage =
    'Hello North Haven Fine Furniture, I would like assistance with furniture or mattresses from your website.';
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title={`Chat on WhatsApp (${settings.whatsAppNumber || '+1 438-985-7452'})`}
      className="fixed bottom-5 left-5 z-40 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-4 py-3 rounded-full shadow-[0_10px_28px_rgba(37,211,102,0.35)] transition-all duration-300 hover:scale-105 flex items-center gap-2 group"
    >
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
      </span>
      <MessageSquare className="w-5 h-5 shrink-0" />
      <span className="text-xs font-bold tracking-wide whitespace-nowrap">
        WhatsApp
      </span>
    </a>
  );
};
