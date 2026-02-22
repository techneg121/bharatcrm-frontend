
import React, { useState } from 'react';
import { 
  Mail, Calendar, MessageCircle, Building2, 
  CreditCard, Share2, CheckCircle2, ShieldCheck, 
  ExternalLink, Power, AlertCircle
} from 'lucide-react';

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  category: 'Communication' | 'Accounting' | 'Payments' | 'Productivity';
  connected: boolean;
  isPopular?: boolean;
}

const Integrations: React.FC = () => {
  const [integrations, setIntegrations] = useState<Integration[]>([
    { id: 'gmail', name: 'Gmail', description: 'Sync your business emails and track conversations.', icon: <Mail className="text-red-500" />, category: 'Communication', connected: true, isPopular: true },
    { id: 'gcal', name: 'Google Calendar', description: 'Auto-sync follow-up tasks and meetings.', icon: <Calendar className="text-blue-500" />, category: 'Productivity', connected: true },
    { id: 'wa', name: 'WhatsApp Business', description: 'Send automated follow-ups via WhatsApp API.', icon: <MessageCircle className="text-emerald-500" />, category: 'Communication', connected: false, isPopular: true },
    { id: 'tally', name: 'Tally Prime', description: 'Sync ledger and invoice data with your accounting.', icon: <Building2 className="text-orange-600" />, category: 'Accounting', connected: false, isPopular: true },
    { id: 'zoho', name: 'Zoho Books', description: 'Real-time billing and expense tracking.', icon: <Share2 className="text-indigo-600" />, category: 'Accounting', connected: false },
    { id: 'razorpay', name: 'Razorpay', description: 'Generate payment links directly from deals.', icon: <CreditCard className="text-indigo-500" />, category: 'Payments', connected: false },
  ]);

  const toggleConnection = (id: string) => {
    setIntegrations(prev => prev.map(item => 
      item.id === id ? { ...item, connected: !item.connected } : item
    ));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Integrations Hub</h1>
          <p className="text-sm text-gray-500">Power up BharatCRM by connecting with tools you already use</p>
        </div>
        <div className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-black uppercase tracking-widest border border-indigo-100 flex items-center gap-2">
           <ShieldCheck size={14} /> Encrypted Sync
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {integrations.map(app => (
          <div key={app.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col group hover:shadow-md transition-all">
            <div className="p-6 flex-1">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-gray-50 rounded-xl group-hover:scale-110 transition-transform">
                  {app.icon}
                </div>
                {app.connected ? (
                   <span className="flex items-center gap-1 text-[10px] font-black text-green-600 uppercase bg-green-50 px-2 py-1 rounded-full">
                     <CheckCircle2 size={12} /> Connected
                   </span>
                ) : app.isPopular && (
                  <span className="text-[10px] font-black text-amber-600 uppercase bg-amber-50 px-2 py-1 rounded-full">
                    Popular
                  </span>
                )}
              </div>
              <h3 className="font-bold text-gray-900">{app.name}</h3>
              <p className="text-xs text-gray-500 mt-2 leading-relaxed">{app.description}</p>
              
              <div className="mt-4 pt-4 border-t border-gray-50">
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{app.category}</p>
              </div>
            </div>
            <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
              <button className="text-[10px] font-black text-gray-400 uppercase hover:text-gray-600 flex items-center gap-1">
                Docs <ExternalLink size={12} />
              </button>
              <button 
                onClick={() => toggleConnection(app.id)}
                className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
                  app.connected 
                  ? 'bg-white border border-red-100 text-red-500 hover:bg-red-50' 
                  : 'bg-indigo-600 text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700'
                }`}
              >
                {app.connected ? 'Disconnect' : 'Connect'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-amber-50 border border-amber-100 p-6 rounded-2xl flex items-start gap-4 text-amber-900">
        <div className="p-2 bg-white rounded-lg text-amber-600 shadow-sm">
          <AlertCircle size={20} />
        </div>
        <div>
          <h4 className="text-sm font-black uppercase tracking-widest mb-1">Coming Soon: Custom Webhooks</h4>
          <p className="text-xs opacity-80 leading-relaxed">
            We are working on exposing a public API and Webhooks so you can connect your custom ERPs or Website forms directly to BharatCRM.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Integrations;
