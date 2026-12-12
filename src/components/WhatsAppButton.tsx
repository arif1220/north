import React from 'react';
import { useCMS } from '../context/CMSContext';
import { MessageSquare } from 'lucide-react';

export const WhatsAppButton: React.FC = () => {
  const { settings } = useCMS();

  if (settings.header.enableWhatsApp === false) return null;

  const cleanPhone = (settings.whatsAppNumber || '+14389857452').replace(/[^0-9]/g, '');
  const whatsappMessage =
    'Hello North Haven Customer Support, I need help with a product question or delivery inquiry.';
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp Customer Support"
      title={`WhatsApp Customer Support (${settings.whatsAppNumber || '+1 438-985-7452'})`}
      className="fixed bottom-5 left-5 z-40 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-4 py-3 rounded-full shadow-[0_10px_28px_rgba(37,211,102,0.35)] transition-all duration-300 hover:scale-105 flex items-center gap-2 group"
    >
      <MessageSquare className="w-4 h-4 shrink-0" />
      <span className="text-xs font-bold tracking-wide whitespace-nowrap">
        WhatsApp Support
      </span>
    </a>
  );
};
