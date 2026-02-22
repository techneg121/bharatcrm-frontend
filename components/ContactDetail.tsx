import React, { useMemo } from 'react';
import { Contact, Lead, LeadStatus, CustomFieldDefinition, Task } from '../types';
import {
  ArrowLeft, User, Building, Mail, Phone, IndianRupee,
  Briefcase, Hash, Clock
} from 'lucide-react';

interface ContactDetailProps {
  contact: Contact;
  leads: Lead[];
  tasks?: Task[];
  onBack: () => void;
  customFields?: CustomFieldDefinition[];
}

const ContactDetail: React.FC<ContactDetailProps> = ({
  contact,
  leads,
  tasks = [],
  onBack,
  customFields = []
}) => {
  const safeEmail = (contact.email || '').toLowerCase();

  /* ---------------- RELATED DEALS ---------------- */
  const relatedDeals = useMemo(() => {
    return leads.filter(l =>
      (l.email || '').toLowerCase() === safeEmail ||
      (l.name || '').toLowerCase() === (contact.name || '').toLowerCase()
    );
  }, [leads, contact]);

  /* ---------------- TIMELINE ---------------- */
  const timeline = useMemo(() => {
    const items: any[] = [];

    leads.forEach(l => {
      if ((l.email || '').toLowerCase() === safeEmail) {
        (l.notes || []).forEach(n => {
          items.push({
            id: n.id,
            type: 'NOTE',
            content: n.content,
            time: n.createdAt,
            user: n.author
          });
        });
      }
    });

    tasks.forEach(t => {
      if ((t.relatedTo || '').toLowerCase().includes(contact.name.toLowerCase())) {
        items.push({
          id: t.id,
          type: 'TASK',
          content: t.title,
          time: t.dueDate,
          user: t.assignedTo
        });
      }
    });

    return items.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
  }, [leads, tasks, contact]);

  /* ---------------- ENGAGEMENT SCORE ---------------- */
  const engagementScore = Math.min(100, relatedDeals.length * 20 + timeline.length * 5);

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
      {/* HEADER */}
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
          <ArrowLeft size={20} />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center border">
            <User size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">{contact.name}</h1>
            <p className="text-sm text-gray-500">{contact.designation || 'Business Stakeholder'}</p>
          </div>
        </div>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* LEFT COLUMN */}
        <div className="space-y-6">

          {/* PROFILE */}
          <div className="bg-white p-6 rounded-xl border shadow-sm">
            <h3 className="text-[10px] font-black text-gray-400 uppercase mb-4">Profile</h3>

            <div className="space-y-3">
              <div className="flex items-center gap-2"><Mail size={14} /> {contact.email || '--'}</div>
              <div className="flex items-center gap-2"><Phone size={14} /> {contact.phone || '--'}</div>
              <div className="flex items-center gap-2"><Building size={14} /> {contact.company || '--'}</div>
            </div>
          </div>

          {/* ENGAGEMENT */}
          <div className="bg-white p-6 rounded-xl border shadow-sm">
            <h3 className="text-[10px] font-black text-gray-400 uppercase mb-2">Engagement Score</h3>

            <p className="text-4xl font-black text-indigo-600">{engagementScore}</p>

            <div className="w-full bg-gray-100 h-1.5 rounded-full mt-2">
              <div className="bg-indigo-600 h-full" style={{ width: `${engagementScore}%` }} />
            </div>
          </div>

          {/* EXTRA FIELDS */}
          {(customFields.length > 0) && (
            <div className="bg-white p-6 rounded-xl border shadow-sm">
              <h3 className="text-[10px] font-black text-gray-400 uppercase mb-4">Additional</h3>

              {customFields.map(field => (
                <div key={field.id} className="flex items-center gap-2 mb-2">
                  <Hash size={14} />
                  <div>
                    <p className="text-xs text-gray-400">{field.label}</p>
                    <p className="text-sm font-bold">{contact.extraFields?.[field.id] || '--'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* RIGHT COLUMN */}
        <div className="md:col-span-2 space-y-6">

          {/* DEALS */}
          <div className="bg-white p-6 rounded-xl border shadow-sm">
            <h3 className="text-[10px] font-black text-gray-400 uppercase mb-4">Related Deals</h3>

            {relatedDeals.map(deal => (
              <div key={deal.id} className="p-3 border rounded-lg flex justify-between mb-2">
                <div>
                  <p className="font-bold">{deal.company}</p>
                  <p className="text-xs text-gray-400">{deal.status}</p>
                </div>
                <div className="flex items-center gap-1 font-bold">
                  <IndianRupee size={12} />
                  {deal.value.toLocaleString()}
                </div>
              </div>
            ))}

            {relatedDeals.length === 0 && (
              <p className="text-xs text-gray-400">No deals found</p>
            )}
          </div>

          {/* TIMELINE */}
          <div className="bg-white p-6 rounded-xl border shadow-sm">
            <h3 className="text-[10px] font-black text-gray-400 uppercase mb-4">Activity Timeline</h3>

            {timeline.map(item => (
              <div key={item.id} className="border-l-2 border-indigo-100 pl-3 mb-3">
                <p className="text-sm font-bold">{item.content}</p>
                <p className="text-[10px] text-gray-400 flex items-center gap-1">
                  <Clock size={12} />
                  {new Date(item.time).toLocaleString()}
                </p>
              </div>
            ))}

            {timeline.length === 0 && (
              <p className="text-xs text-gray-400">No activity yet</p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ContactDetail;