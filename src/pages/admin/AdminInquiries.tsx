import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import { ContactInquiry } from '../../types';
import { Inbox, Phone, Mail, Clock, MessageSquare, Trash2, AlertCircle } from 'lucide-react';

export const AdminInquiries: React.FC = () => {
  const { inquiries, updateInquiryStatus, deleteInquiry } = useCMS();
  const [statusFilter, setStatusFilter] = useState<'all' | ContactInquiry['status']>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const filtered = statusFilter === 'all'
    ? inquiries
    : inquiries.filter(i => (i.status || 'new') === statusFilter);

  const handleStatusChange = async (id: string, status: ContactInquiry['status']) => {
    setErrorMsg('');
    try {
      await updateInquiryStatus(id, status);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update inquiry status.');
    }
  };

  const handleDelete = async (id: string) => {
    setErrorMsg('');
    try {
      await deleteInquiry(id);
      setConfirmDeleteId(null);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to delete inquiry.');
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="bg-white p-4 border border-stone-200 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-bold uppercase text-stone-900">
            SHOWROOM LEADS & INQUIRIES INBOX ({inquiries.length})
          </h2>
          <p className="text-xs text-stone-500">
            Customer messages and product consultation requests submitted via the North Haven website.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {(['all', 'new', 'contacted', 'resolved'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xs font-bold uppercase cursor-pointer ${
                statusFilter === status
                  ? 'bg-[#1a1d20] text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3 rounded-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="bg-white p-12 text-center border border-stone-200 rounded-sm space-y-3">
          <Inbox className="w-10 h-10 text-stone-300 mx-auto" />
          <h3 className="font-serif text-lg font-bold text-stone-700">No Inquiries Found</h3>
          <p className="text-xs text-stone-500">
            Customer submissions from the Contact and Showroom forms appear here in real time.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((inq) => {
            const replyWhatsappUrl = `https://wa.me/${inq.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${inq.name}, thank you for contacting North Haven Furniture. Regarding your inquiry on: ${inq.productInterest || 'our collection'}.`)}`;
            const status = inq.status || 'new';

            return (
              <div key={inq.id} className="bg-white p-5 border border-stone-200 rounded-sm shadow-2xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-2">
                  <div>
                    <h3 className="font-serif font-bold text-base text-stone-900">{inq.name}</h3>
                    {inq.productInterest && (
                      <span className="text-xs font-semibold text-[#c5a880] uppercase">
                        Product Interest: {inq.productInterest}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <select
                      value={status}
                      onChange={(e) => handleStatusChange(inq.id, e.target.value as ContactInquiry['status'])}
                      className={`text-[11px] font-bold uppercase px-2.5 py-1 rounded-xs border ${
                        status === 'resolved'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : status === 'contacted'
                          ? 'bg-amber-50 border-amber-200 text-amber-800'
                          : 'bg-stone-100 border-stone-300 text-stone-800'
                      }`}
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="resolved">Resolved</option>
                    </select>

                    <span className="text-[10px] text-stone-400 font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(inq.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-stone-700 whitespace-pre-line bg-stone-50 p-3 rounded-xs border border-stone-100">
                  {inq.message}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-xs">
                  <div className="flex items-center gap-4 text-stone-600">
                    <a href={`tel:${inq.phone}`} className="flex items-center gap-1 font-semibold hover:text-stone-900">
                      <Phone className="w-3.5 h-3.5 text-[#c5a880]" /> {inq.phone}
                    </a>
                    {inq.email && (
                      <a href={`mailto:${inq.email}`} className="flex items-center gap-1 font-semibold hover:text-stone-900">
                        <Mail className="w-3.5 h-3.5 text-[#c5a880]" /> {inq.email}
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={replyWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-[#25D366] text-white px-3 py-1.5 rounded-xs text-[11px] font-bold uppercase hover:bg-[#1ebd59]"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Reply on WhatsApp
                    </a>

                    {confirmDeleteId === inq.id ? (
                      <span className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(inq.id)}
                          className="px-2.5 py-1.5 bg-rose-600 text-white text-[11px] font-bold rounded-xs hover:bg-rose-700 cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 bg-stone-200 text-stone-700 text-[11px] font-bold rounded-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(inq.id)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-xs border border-rose-200 cursor-pointer"
                        title="Delete Inquiry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
