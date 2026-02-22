
import React, { useState } from 'react';
import { Lead, LeadStatus, Note, Attachment, Contact, Company, Task } from '../types';
import { 
  ArrowLeft, IndianRupee, TrendingUp, Clock, 
  Briefcase, User as UserIcon, Calendar, CheckSquare, 
  ChevronRight, ShieldCheck, MessageSquare, Paperclip, 
  Send, FileText, Trash2, PlusSquare, Building2, Globe, Plus, Mail, Phone, X, MessageCircle
} from 'lucide-react';

interface DealDetailProps {
  deal: Lead;
  contacts: Contact[];
  companies: Company[];
  onBack: () => void;
  onUpdateStatus: (id: string, status: LeadStatus) => void;
  onAddNote: (id: string, content: string) => void;
  onAddAttachment: (id: string, file: Partial<Attachment>) => void;
  onAddTask: () => void;
  onAddContact: (newContact: Partial<Contact>) => void;
  relatedTasks?: Task[];
  onConvertBackToLead: (deal: Lead) => void;  
}

const DealDetail: React.FC<DealDetailProps> = ({ 
  deal, 
  contacts, 
  companies, 
  onBack, 
  onUpdateStatus, 
  onAddNote, 
  onAddAttachment, 
  onAddTask,
  onAddContact,
  relatedTasks = [],
  onConvertBackToLead  
}) => {
  const [newNote, setNewNote] = useState('');
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  
  const dealStages = [
    { id: LeadStatus.QUALIFIED, label: 'Qualified' },
    { id: LeadStatus.PROPOSAL, label: 'Proposal' },
    { id: LeadStatus.NEGOTIATION, label: 'Negotiation' },
    { id: LeadStatus.CLOSED_WON, label: 'Closed Won' },
    { id: LeadStatus.CLOSED_LOST, label: 'Closed Lost' }
  ];

  const handleStageChange = (status: LeadStatus) => {
    onUpdateStatus(deal.id, status);
  };

  const handlePostNote = () => {
    if (!newNote.trim()) return;
    onAddNote(deal.id, newNote);
    setNewNote('');
  };

  // Robust matching for company and contacts
  const associatedCompany = companies.find(c => 
    c.name.trim().toLowerCase() === deal.company.trim().toLowerCase()
  );
  
  const associatedContacts = contacts.filter(c => 
    c.company.trim().toLowerCase() === deal.company.trim().toLowerCase()
  );

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{deal.company} - {deal.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest ${
                deal.status === LeadStatus.CLOSED_WON ? 'bg-green-100 text-green-700' : 
                deal.status === LeadStatus.CLOSED_LOST ? 'bg-red-100 text-red-700' : 'bg-indigo-100 text-indigo-700'
              }`}>
                {deal.status.replace('_', ' ')}
              </span>
              <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1">
                <Briefcase size={12} /> Enterprise Sales Pipeline
              </p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {deal.status !== LeadStatus.CLOSED_WON && deal.status !== LeadStatus.CLOSED_LOST && (
            <>
              <button 
                onClick={onAddTask}
                className="flex items-center gap-2 px-4 py-2 border border-indigo-200 rounded-lg text-sm font-bold hover:bg-indigo-50 bg-white transition-all text-indigo-600 shadow-sm"
              >
                <PlusSquare size={16} /> New Task
              </button>
              <button 
                onClick={() => handleStageChange(LeadStatus.CLOSED_LOST)}
                className="px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg text-sm font-bold hover:bg-red-50 transition-colors shadow-sm"
              >
                Mark Lost
              </button>
              <button 
                onClick={() => handleStageChange(LeadStatus.CLOSED_WON)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-bold hover:bg-green-700 shadow-lg shadow-green-100 transition-all"
              >
                Mark Won
              </button>
              <button
    onClick={() => onConvertBackToLead(deal)}
    className="px-4 py-2 bg-amber-50 border border-amber-200 text-amber-700 rounded-lg text-sm font-bold hover:bg-amber-100 transition-colors"
  >
    Convert Back to Lead
  </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-4">
          {/* Deal Summary */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
             <p className="text-xs text-gray-400 font-bold uppercase mb-1">Deal Value</p>
             <div className="flex items-baseline gap-1">
               <IndianRupee size={18} className="text-gray-400" />
               <p className="text-3xl font-black text-gray-900">{deal.value.toLocaleString()}</p>
             </div>
             
             <div className="mt-8 space-y-4">
               <div>
                 <p className="text-[10px] font-bold text-gray-400 uppercase mb-3 tracking-widest">Pipeline Stage</p>
                 <div className="space-y-1">
                    {dealStages.slice(0, 3).map((stage) => (
                      <button
                        key={stage.id}
                        onClick={() => handleStageChange(stage.id as LeadStatus)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-between group ${
                          deal.status === stage.id ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {stage.label}
                        {deal.status === stage.id ? <CheckSquare size={14} /> : <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />}
                      </button>
                    ))}
                 </div>
               </div>
             </div>
          </div>

          {/* Associated Company Section */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Company Profile</h3>
               <Building2 size={16} className="text-gray-300" />
             </div>
             {associatedCompany ? (
               <div className="space-y-3">
                 <p className="text-sm font-bold text-gray-900">{associatedCompany.name}</p>
                 <div className="space-y-2">
                   <div className="flex items-center gap-2 text-[10px] text-gray-500 font-medium">
                     <Globe size={12} className="text-indigo-400" />
                     <a href={`https://${associatedCompany.website}`} target="_blank" className="hover:text-indigo-600 underline truncate">{associatedCompany.website || 'Add Website'}</a>
                   </div>
                   <div className="flex items-center gap-2 text-[10px] text-gray-500 font-medium">
                     <Briefcase size={12} className="text-indigo-400" />
                     <span>{associatedCompany.industry || 'Tech / Manufacturing'}</span>
                   </div>
                 </div>
               </div>
             ) : (
               <div className="py-2 text-center text-[10px] text-gray-400 font-bold border-2 border-dashed border-gray-100 rounded-lg">
                 Company record not linked
               </div>
             )}
          </div>

          {/* Stakeholders / Contacts Section */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Stakeholders</h3>
               <button 
                 onClick={() => setShowAddContactModal(true)}
                 className="p-1 text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
               >
                 <Plus size={16} />
               </button>
             </div>
             <div className="space-y-3">
                {associatedContacts.map(contact => (
                  <div key={contact.id} className="flex items-center gap-3 group p-2 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center border border-indigo-100 group-hover:bg-white transition-colors">
                      <UserIcon size={14} />
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="text-xs font-bold text-gray-900 truncate">{contact.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <a href={`tel:${contact.phone}`} className="text-green-600 hover:scale-110 transition-transform">
                          <Phone size={12} />
                        </a>
                        <a href={`mailto:${contact.email}`} className="text-blue-500 hover:scale-110 transition-transform">
                          <Mail size={12} />
                        </a>
                        <a href={`https://wa.me/${contact.phone.replace(/[^0-9]/g, '')}`} target="_blank" className="text-emerald-500 hover:scale-110 transition-transform">
                          <MessageCircle size={12} />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
                {associatedContacts.length === 0 && (
                   <div className="py-4 text-center text-[10px] text-gray-400 italic">No contacts linked.</div>
                )}
             </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Related Tasks</h3>
            <div className="space-y-2">
              {relatedTasks.slice(0, 6).map(task => (
                <div key={task.id} className="text-xs flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <span className="font-semibold text-gray-700 truncate">{task.title}</span>
                  <span className="text-[10px] text-gray-400">{task.status}</span>
                </div>
              ))}
              {relatedTasks.length === 0 && <p className="text-xs text-gray-400">No tasks linked yet.</p>}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-6">
           {/* Progression UI */}
           <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 overflow-x-auto">
             <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
               <TrendingUp size={18} className="text-indigo-600" /> Deal Progression
             </h3>
             <div className="flex items-center min-w-[500px] mb-4">
                {dealStages.map((stage, i) => {
                  const statusIdx = dealStages.findIndex(s => s.id === deal.status);
                  const isActive = statusIdx === i;
                  const isCompleted = statusIdx > i;
                  
                  return (
                    <div key={stage.id} className="flex flex-col items-center gap-2 flex-1 relative">
                      {i < dealStages.length - 1 && (
                        <div className={`absolute top-4 left-[50%] right-[-50%] h-0.5 transition-colors ${
                          isCompleted ? 'bg-green-500' : 'bg-gray-100'
                        }`}></div>
                      )}
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center z-10 border-2 transition-all ${
                        isActive ? 'bg-white border-indigo-600 text-indigo-600 ring-4 ring-indigo-50 shadow-sm scale-110' : 
                        isCompleted ? 'bg-green-500 border-green-500 text-white' : 
                        'bg-white border-gray-100 text-gray-300'
                      }`}>
                        {isCompleted ? <CheckSquare size={14} /> : i + 1}
                      </div>
                      <span className={`text-[10px] font-black uppercase tracking-tighter ${isActive ? 'text-indigo-600' : isCompleted ? 'text-green-600' : 'text-gray-400'}`}>
                        {stage.label}
                      </span>
                    </div>
                  );
                })}
             </div>
           </div>

           {/* Notes & Activity UI */}
           <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col min-h-[400px]">
              <div className="flex border-b border-gray-100 bg-gray-50/50 px-6">
                <button className="py-4 text-xs font-black uppercase tracking-widest text-indigo-600 border-b-2 border-indigo-600">Notes & Discussions</button>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                 <div className="flex-1 space-y-4 max-h-[350px] overflow-y-auto pr-2 mb-4 scrollbar-thin">
                   {deal.notes?.map(note => (
                     <div key={note.id} className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                       <p className="text-[10px] font-black text-indigo-600 uppercase mb-1 tracking-wider">{note.author}</p>
                       <p className="text-sm text-gray-700 leading-relaxed">{note.content}</p>
                       <p className="text-[9px] text-gray-400 text-right mt-1">{new Date(note.createdAt).toLocaleTimeString()}</p>
                     </div>
                   ))}
                   {(!deal.notes || deal.notes.length === 0) && (
                      <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-10">
                        <MessageSquare size={32} className="opacity-10 mb-2" />
                        <p className="text-xs font-bold uppercase tracking-widest">No internal discussions yet</p>
                      </div>
                    )}
                 </div>
                 <div className="pt-4 border-t border-gray-100 flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Add a comment or internal note..." 
                      className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handlePostNote()}
                    />
                    <button onClick={handlePostNote} className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100">
                      <Send size={18} />
                    </button>
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Local Add Contact Modal */}
      {showAddContactModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 animate-in zoom-in-95">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-gray-900">Add Stakeholder</h3>
                <button onClick={() => setShowAddContactModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <form className="space-y-4" onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                onAddContact({
                  name: fd.get('name') as string,
                  email: fd.get('email') as string,
                  phone: fd.get('phone') as string,
                  designation: fd.get('designation') as string,
                  company: deal.company
                });
                setShowAddContactModal(false);
              }}>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Full Name</label>
                  <input name="name" required className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Designation</label>
                  <input name="designation" placeholder="e.g. Procurement Lead" className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Email</label>
                  <input name="email" type="email" required className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Phone</label>
                  <input name="phone" required className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowAddContactModal(false)} className="flex-1 py-2 text-sm text-gray-500 font-bold">Cancel</button>
                  <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-indigo-100">Add Contact</button>
                </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default DealDetail;
