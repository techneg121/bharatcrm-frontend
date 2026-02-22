
import React, { useState } from 'react';
import { Lead, LeadStatus, LeadSource } from '../types';
import { Search, Filter, Plus, MoreHorizontal, Sparkles, Phone, Lock, CheckCircle2, User } from 'lucide-react';
import { getLeadInsights } from "../services/geminiService";

interface LeadBoardProps {
  leads: Lead[];
  onAddLead: () => void;
  onUpdateStatus: (id: string, status: LeadStatus) => void;
  onSelectLead: (lead: Lead) => void;
}

const LeadBoard: React.FC<LeadBoardProps> = ({ leads, onAddLead, onUpdateStatus, onSelectLead }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<LeadStatus | 'ALL'>('ALL');
  const [selectedUser, setSelectedUser] = useState<string | 'ALL'>('ALL');
  const [insightLoading, setInsightLoading] = useState<string | null>(null);
  const [leadInsight, setLeadInsight] = useState<any>(null);

  // Extract unique assigned users for filtering
  const assignedUsers = Array.from(new Set(leads.map(l => l.assignedTo))).filter(Boolean);

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          lead.company.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'ALL' || lead.status === selectedStatus;
    const matchesUser = selectedUser === 'ALL' || lead.assignedTo === selectedUser;
    return matchesSearch && matchesStatus && matchesUser;
  });

  const handleGetInsight = async (e: React.MouseEvent, lead: Lead) => {
    e.stopPropagation();
    setInsightLoading(lead.id);
    const result = await getLeadInsights(lead);
    setLeadInsight({ leadId: lead.id, ...result });
    setInsightLoading(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Leads</h1>
        <button 
          onClick={onAddLead}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm transition-all"
        >
          <Plus size={18} /> Add New Lead
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search leads..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest whitespace-nowrap">Status</span>
              <select 
                className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none min-w-[120px]"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as any)}
              >
                <option value="ALL">All Status</option>
                <option value={LeadStatus.NEW}>New</option>
                <option value={LeadStatus.CONTACTED}>Contacted</option>
                <option value={LeadStatus.QUALIFIED}>Converted (Deals)</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest whitespace-nowrap">Owner</span>
              <select 
                className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none min-w-[140px]"
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
              >
                <option value="ALL">All Owners</option>
                {assignedUsers.map(user => (
                  <option key={user} value={user}>{user}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Lead Info</th>
                <th className="px-6 py-4">Company</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Assigned To</th>
                <th className="px-6 py-4">Value</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredLeads.map((lead) => (
                <tr 
                  key={lead.id}
                  onClick={() => onSelectLead(lead)}
                  className={`hover:bg-gray-50 transition-colors group cursor-pointer ${lead.isLocked ? 'opacity-70 bg-gray-50/30' : ''}`}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${lead.isLocked ? 'bg-green-50 text-green-700' : 'bg-indigo-50 text-indigo-700'}`}>
                        {lead.isLocked ? <CheckCircle2 size={16} /> : lead.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 flex items-center gap-2">
                          {lead.name}
                          {lead.isLocked && <Lock size={12} className="text-gray-400" />}
                        </p>
                        <p className="text-xs text-gray-500">{lead.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-700">{lead.company}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest ${
                      lead.isLocked ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-indigo-100 text-indigo-700'
                    }`}>
                      {lead.isLocked ? 'CONVERTED' : lead.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <User size={12} />
                      </div>
                      <p className="text-xs font-medium text-gray-700">{lead.assignedTo}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-900">₹{lead.value.toLocaleString()}</p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {!lead.isLocked && lead.status !== LeadStatus.CONTACTED && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateStatus(lead.id, LeadStatus.CONTACTED);
                          }}
                          className="px-2 py-1 text-[10px] font-bold rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100"
                        >
                          Contacted
                        </button>
                      )}
                      {!lead.isLocked && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateStatus(lead.id, LeadStatus.QUALIFIED);
                          }}
                          className="px-2 py-1 text-[10px] font-bold rounded-md bg-green-50 text-green-700 hover:bg-green-100"
                        >
                          Qualify
                        </button>
                      )}
                      {!lead.isLocked && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateStatus(lead.id, LeadStatus.CLOSED_LOST);
                          }}
                          className="px-2 py-1 text-[10px] font-bold rounded-md bg-red-50 text-red-700 hover:bg-red-100"
                        >
                          Lost
                        </button>
                      )}
                      {!lead.isLocked && (
                        <button 
                          onClick={(e) => handleGetInsight(e, lead)}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                          {insightLoading === lead.id ? <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" /> : <Sparkles size={18} />}
                        </button>
                      )}
                      <button className="p-2 text-gray-400 hover:bg-gray-50 rounded-lg" onClick={(e) => e.stopPropagation()}><Phone size={18} /></button>
                      <button className="p-2 text-gray-400 hover:bg-gray-50 rounded-lg" onClick={(e) => e.stopPropagation()}><MoreHorizontal size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredLeads.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400 text-sm font-medium">
                    No leads found matching the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LeadBoard;
