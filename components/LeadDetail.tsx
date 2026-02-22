
import React, { useState, useMemo } from 'react';
import { Lead, LeadStatus, Note, Attachment, Activity, CustomFieldDefinition, Task } from '../types';
import { 
  ArrowLeft, Phone, Mail, Building, Clock, 
  Sparkles, MessageSquare, Edit3, MoreVertical, 
  CheckCircle2, Calendar, Lock, ShieldCheck,
  Paperclip, Send, FileText, Trash2, ArrowRightLeft,
  PlusSquare, Hash, Target, History, User, Check, MessageCircle
} from 'lucide-react';
import { generateFollowUpTemplate, getLeadInsights } from "../services/geminiService";

interface LeadDetailProps {
  lead: Lead;
  onBack: () => void;
  onUpdateStatus: (id: string, status: LeadStatus) => void;
  onAddNote: (leadId: string, content: string) => void;
  onAddAttachment: (leadId: string, file: Partial<Attachment>) => void;
  onEdit: (lead: Lead) => void;
  onQualify: (lead: Lead) => void;
  onViewDeal: () => void;
  onAddTask: () => void;
  relatedTasks?: Task[];
  customFields?: CustomFieldDefinition[];
  onCloseTask: (taskId: string) => void; 
  onRevertConversion: (lead: Lead) => void;
}

const LeadDetail: React.FC<LeadDetailProps> = ({ 
  lead, 
  onBack, 
  onUpdateStatus, 
  onAddNote, 
  onAddAttachment, 
  onEdit, 
  onQualify,
  onViewDeal,
  onAddTask,
  relatedTasks = [],
  customFields = [],
  onCloseTask,
   onRevertConversion
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'insights' | 'notes'>('overview');
  const [isGeneratingTemplate, setIsGeneratingTemplate] = useState(false);
  const [template, setTemplate] = useState<string | null>(null);
  const [insights, setInsights] = useState<any>(null);
  const [isInsightLoading, setIsInsightLoading] = useState(false);
  const [newNote, setNewNote] = useState('');

  const handleGenerateTemplate = async () => {
    setIsGeneratingTemplate(true);
    const text = await generateFollowUpTemplate(lead);
    setTemplate(text || "Failed to generate template.");
    setIsGeneratingTemplate(false);
  };

const handleRevertConversion = async (lead: Lead) => {
  try {
    const linkedDeal = deals.find(
      d => d.originalLeadId === lead.id || d.company === lead.company
    );

    if (linkedDeal) {
      await apiClient.delete(`/deals/${linkedDeal.id}`);
    }

    await apiClient.patch(`/leads/${lead.id}`, {
      status: 'CONTACTED'
    });

    await loadLeads();
    await loadDeals();

    setSelectedLead(null);
  } catch (error) {
    console.error("Failed to revert conversion", error);
  }
};

  const handleFetchInsights = async () => {
    setIsInsightLoading(true);
    const result = await getLeadInsights(lead);
    setInsights(result);
    setIsInsightLoading(false);
  };

  const handlePostNote = () => {
    if (!newNote.trim()) return;
    onAddNote(lead.id, newNote);
    setNewNote('');
  };

const handleCloseTask = (taskId: string) => {
  onCloseTask(taskId);
};
  // Chronologically merge activities, notes, and attachments for the timeline
  const timelineItems = useMemo(() => {
    const items = [
      ...(lead.activities || []).map(a => ({ ...a, itemType: 'activity' as const })),
      ...(lead.notes || []).map(n => ({ 
        id: n.id, 
        type: 'NOTE' as const, 
        content: n.content, 
        timestamp: n.createdAt, 
        user: n.author,
        itemType: 'note' as const 
      })),
      ...(lead.attachments || []).map(att => ({
        id: att.id,
        type: 'FILE' as const,
        content: `Attached file: ${att.name}`,
        timestamp: att.createdAt,
        user: 'User',
        itemType: 'attachment' as const
      }))
    ];
    return items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [lead.activities, lead.notes, lead.attachments]);

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{lead.name}</h1>
              <span className={`text-xs px-2 py-1 rounded-full font-bold uppercase tracking-wider ${
                lead.isLocked ? 'bg-green-100 text-green-700' : 'bg-indigo-100 text-indigo-700'
              }`}>
                {lead.isLocked ? 'Converted to Deal' : lead.status.replace('_', ' ')}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-gray-500 text-sm mt-1">
              <div className="flex items-center gap-1"><Building size={14} /> {lead.company}</div>
              <div className="flex items-center gap-1"><Target size={14} className="text-indigo-400" /> Source: <span className="font-semibold text-indigo-600">{lead.source}</span></div>
              <div className="flex items-center gap-1"><Calendar size={14} /> Lead since {new Date(lead.createdAt).toLocaleDateString()}</div>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {!lead.isLocked ? (
            <>
              <button 
                onClick={onAddTask}
                className="flex items-center gap-2 px-4 py-2 border border-indigo-200 rounded-lg text-sm font-bold hover:bg-indigo-50 bg-white transition-all text-indigo-600"
              >
                <PlusSquare size={16} /> New Task
              </button>
              <button 
                onClick={() => onEdit(lead)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-bold hover:bg-gray-50 bg-white transition-all text-gray-700"
              >
                <Edit3 size={16} /> Edit
              </button>
              <button 
                onClick={() => onQualify(lead)} 
                className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all"
              >
                <ShieldCheck size={16} /> Qualify & Convert
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
  <div className="flex items-center gap-3 px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm font-bold border border-green-200">
    <Lock size={16} /> Deal Locked
  </div>

  <button
    onClick={() => onRevertConversion(lead)}
    className="flex items-center gap-2 px-4 py-2 border border-red-200 text-red-600 rounded-lg text-sm font-bold hover:bg-red-50 transition-all"
  >
    <Trash2 size={14}/> Revert Conversion
  </button>
</div>
          )}
        </div>
      </div>

      {lead.isLocked && (
        <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-xl flex items-center justify-between gap-3 text-indigo-900 text-sm font-medium animate-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <ArrowRightLeft size={18} className="text-indigo-600 shrink-0" />
            <p>This record is converted. Corresponding <b>Contact</b> and <b>Company</b> have been created in your database.</p>
          </div>
          <button 
            onClick={onViewDeal}
            className="text-xs font-black text-indigo-600 hover:underline uppercase tracking-widest"
          >
            View Deal
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Contact Info</h3>
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3 group">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl group-hover:scale-110 transition-transform"><Mail size={18} /></div>
                  <div className="overflow-hidden">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Email</p>
                    <p className="text-sm font-bold text-gray-900 truncate">{lead.email}</p>
                  </div>
                </div>
                <a href={`mailto:${lead.email}`} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-indigo-600 transition-colors">
                   <ArrowRightLeft size={16} />
                </a>
              </div>
              <div className="flex items-center justify-between gap-3 group">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="p-2.5 bg-green-50 text-green-600 rounded-xl group-hover:scale-110 transition-transform"><Phone size={18} /></div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Phone</p>
                    <p className="text-sm font-bold text-gray-900">{lead.phone}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <a href={`tel:${lead.phone}`} className="p-2 hover:bg-gray-100 rounded-lg text-green-600 transition-colors">
                     <Phone size={16} />
                  </a>
                  <a href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`} target="_blank" className="p-2 hover:bg-gray-100 rounded-lg text-emerald-500 transition-colors">
                     <MessageCircle size={16} />
                  </a>
                </div>
              </div>
            </div>
            
            <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-2 gap-2">
               <a href={`tel:${lead.phone}`} className="flex items-center justify-center gap-2 py-2 bg-green-600 text-white rounded-lg text-xs font-bold shadow-md hover:bg-green-700 transition-all">
                  <Phone size={14} /> Call Now
               </a>
               <a href={`mailto:${lead.email}`} className="flex items-center justify-center gap-2 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold shadow-md hover:bg-indigo-700 transition-all">
                  <Mail size={14} /> Send Email
               </a>
            </div>
          </div>

          {/* Extra Fields Section */}
          {(customFields.length > 0 || (lead.extraFields && Object.keys(lead.extraFields).length > 0)) && (
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Additional Details</h3>
              <div className="space-y-4">
                {customFields.map(field => (
                  <div key={field.id} className="flex items-center gap-3">
                    <div className="p-2 bg-gray-50 text-gray-400 rounded-lg"><Hash size={16} /></div>
                    <div>
                      <p className="text-xs text-gray-400">{field.label}</p>
                      <p className="text-sm font-bold text-gray-900">{lead.extraFields?.[field.id] || '--'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Lead Score (AI)</h3>
            <div className="flex items-end gap-2 mb-2">
               <p className="text-4xl font-black text-indigo-600">82</p>
               <p className="text-sm font-bold text-green-600 mb-1">High Potential</p>
            </div>
            <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
               <div className="bg-indigo-600 h-full w-[82%]"></div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
  <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Related Tasks</h3>
  <div className="space-y-2">
    {relatedTasks.slice(0, 5).map(task => (
      <div key={task.id} className="group text-xs flex items-center justify-between p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
        <span className="font-semibold text-gray-700 truncate mr-2">{task.title}</span>
        
        <div className="flex items-center gap-2">
          {/* Status Label (Your original code) */}
          <span className="text-[10px] text-gray-400 whitespace-nowrap">{task.status}</span>
          
          {/* Quick Close Button */}
          {task.status !== 'COMPLETED' && (
            <button 
              onClick={() => {
  console.log("CLICKED", task.id);
  handleCloseTask(task.id);
}}
              className="p-1 hover:bg-green-100 hover:text-green-600 text-gray-400 rounded transition-colors"
              title="Mark as Complete"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </button>
          )}
        </div>
      </div>
    ))}
    
    {relatedTasks.length === 0 && (
      <p className="text-xs text-gray-400">No tasks linked yet.</p>
    )}
  </div>
</div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col min-h-[500px]">
            <div className="flex border-b border-gray-100 bg-gray-50/50">
              {(['overview', 'timeline', 'insights', 'notes'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    if (tab === 'insights' && !insights) handleFetchInsights();
                  }}
                  className={`px-6 py-4 text-xs font-black uppercase tracking-widest transition-all relative ${
                    activeTab === tab ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-700'
                  }`}
                >
                  {tab === 'timeline' ? <span className="flex items-center gap-1"><History size={14}/> Activity</span> : tab}
                  {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600"></div>}
                </button>
              ))}
            </div>

            <div className="p-6 flex-1 flex flex-col">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {template && (
                    <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl animate-in zoom-in-95">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[10px] font-black text-indigo-700 uppercase tracking-wider flex items-center gap-1">
                          <Sparkles size={12} /> AI Follow-up Draft
                        </span>
                      </div>
                      <p className="text-sm text-gray-800 italic leading-relaxed">"{template}"</p>
                      <div className="mt-4 flex gap-2">
                        <button className="text-[10px] bg-indigo-600 text-white px-3 py-1.5 rounded font-black uppercase hover:bg-indigo-700 transition-colors">Copy to Clipboard</button>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                      <h4 className="text-[10px] font-black text-gray-400 uppercase mb-3">Lead Status</h4>
                      <p className="text-sm font-bold text-gray-900">{lead.status.replace('_', ' ')}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                      <h4 className="text-[10px] font-black text-gray-400 uppercase mb-3">Lead Source</h4>
                      <p className="text-sm font-bold text-indigo-600 flex items-center gap-1"><Target size={14}/> {lead.source}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                      <h4 className="text-[10px] font-black text-gray-400 uppercase mb-3">Est. Value</h4>
                      <p className="text-sm font-bold text-gray-900">₹{lead.value.toLocaleString()}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-center p-8 bg-gray-50 border border-dashed border-gray-200 rounded-2xl">
                    <div className="text-center">
                      <MessageSquare size={32} className="mx-auto text-gray-300 mb-3" />
                      <p className="text-sm font-medium text-gray-500 mb-4">Need a personalized follow-up template?</p>
                      <button 
                        onClick={handleGenerateTemplate}
                        disabled={isGeneratingTemplate}
                        className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center gap-2 mx-auto disabled:bg-indigo-300"
                      >
                        {isGeneratingTemplate ? 'Generating...' : <><Sparkles size={14}/> Generate WhatsApp Draft</>}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'timeline' && (
                <div className="flex-1 space-y-8 relative before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
                  {timelineItems.map((item, idx) => (
                    <div key={item.id} className="relative pl-10 animate-in slide-in-from-left-2" style={{ animationDelay: `${idx * 50}ms` }}>
                      <div className={`absolute left-0 top-0 w-9 h-9 rounded-full border-4 border-white flex items-center justify-center z-10 shadow-sm ${
                        item.type === 'STATUS_CHANGE' ? 'bg-indigo-100 text-indigo-600' : 
                        item.type === 'NOTE' ? 'bg-amber-100 text-amber-600' :
                        item.type === 'FILE' ? 'bg-blue-100 text-blue-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {item.type === 'STATUS_CHANGE' ? <Target size={14} /> : 
                         item.type === 'NOTE' ? <MessageSquare size={14} /> : 
                         item.type === 'FILE' ? <FileText size={14} /> :
                         <Clock size={14} />}
                      </div>
                      <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-100 hover:bg-white hover:shadow-md transition-all cursor-default">
                        <div className="flex justify-between items-start mb-1">
                          <p className="text-xs font-black text-gray-900 uppercase tracking-tighter">
                            {item.type === 'STATUS_CHANGE' ? 'Pipeline Updated' : 
                             item.type === 'NOTE' ? 'Internal Note Added' : 
                             item.type === 'FILE' ? 'File Uploaded' : 'System Event'}
                          </p>
                          <p className="text-[10px] font-bold text-gray-400">{new Date(item.timestamp).toLocaleString()}</p>
                        </div>
                        <p className="text-sm text-gray-700 leading-relaxed">{item.content}</p>
                        <div className="mt-2 flex items-center gap-2">
                           <div className="w-5 h-5 rounded-full bg-indigo-50 flex items-center justify-center text-[10px] font-bold text-indigo-600 border border-indigo-100">
                             {item.user.charAt(0)}
                           </div>
                           <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Logged by {item.user}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {timelineItems.length === 0 && (
                    <div className="text-center py-20 text-gray-400">
                      <Clock size={32} className="mx-auto mb-2 opacity-20" />
                      <p className="text-xs font-bold uppercase tracking-widest">No activities recorded yet.</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'notes' && (
                <div className="flex flex-col h-full space-y-4">
                  <div className="flex-1 space-y-4 max-h-[400px] overflow-y-auto pr-2">
                    {lead.notes?.map(note => (
                      <div key={note.id} className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <div className="flex justify-between items-start mb-2">
                          <p className="text-xs font-bold text-indigo-600">{note.author}</p>
                          <p className="text-[10px] text-gray-400">{new Date(note.createdAt).toLocaleString()}</p>
                        </div>
                        <p className="text-sm text-gray-700 leading-relaxed">{note.content}</p>
                      </div>
                    ))}
                    {(!lead.notes || lead.notes.length === 0) && (
                      <div className="text-center py-20 text-gray-400">
                        <MessageSquare size={32} className="mx-auto mb-2 opacity-20" />
                        <p className="text-xs font-bold uppercase tracking-widest">No notes yet.</p>
                      </div>
                    )}
                  </div>
                  <div className="pt-4 border-t border-gray-100">
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Add internal note or comment..." 
                        className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handlePostNote()}
                      />
                      <button 
                        onClick={handlePostNote}
                        className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                      >
                        <Send size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'insights' && (
                <div className="space-y-6">
                  {isInsightLoading ? (
                    <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                      <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
                      <p className="text-sm font-medium">Bharat AI is crunching data...</p>
                    </div>
                  ) : insights ? (
                    <div className="space-y-6 animate-in fade-in duration-500">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div className="p-5 bg-indigo-50 rounded-xl border border-indigo-100 shadow-sm">
                           <h5 className="text-[10px] font-black text-indigo-900 uppercase mb-2">Quality Score</h5>
                           <p className="text-4xl font-black text-indigo-600">{insights.score}/100</p>
                         </div>
                       </div>
                       <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                         <h5 className="text-[10px] font-black text-gray-400 uppercase mb-3">Gemini's Strategic Summary</h5>
                         <p className="text-sm text-gray-700 leading-relaxed font-medium">{insights.summary}</p>
                       </div>
                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <button onClick={handleFetchInsights} className="mt-4 px-6 py-2 bg-indigo-50 text-indigo-600 rounded-lg text-sm font-black uppercase tracking-widest hover:bg-indigo-100 transition-all flex items-center gap-2 mx-auto border border-indigo-200">
                        <Sparkles size={16} /> Generate AI Insights
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadDetail;
