
import React, { useState } from 'react';
import { CustomFieldDefinition, User, UserRole } from '../types';
import { 
  Plus, Trash2, Settings as SettingsIcon, ShieldAlert, Hash, Type, 
  Calendar, Users, UserPlus, CheckCircle2, XCircle, Mail, ShieldCheck, 
  ChevronRight, Edit3, Terminal, Key, Copy, Check
} from 'lucide-react';

interface SettingsProps {
  customFields: CustomFieldDefinition[];
  onUpdateFields: (fields: CustomFieldDefinition[]) => void;
  users: User[];
  onAddUser: (user: Partial<User>) => void;
  onUpdateUser: (user: User) => void;
  onToggleUserStatus: (userId: string) => void;
}

const Settings: React.FC<SettingsProps> = ({ 
  customFields, 
  onUpdateFields, 
  users, 
  onAddUser, 
  onUpdateUser,
  onToggleUserStatus 
}) => {
  const [activeTab, setActiveTab] = useState<'FIELDS' | 'USERS' | 'API'>('FIELDS');
  const [fieldTab, setFieldTab] = useState<'LEAD' | 'COMPANY' | 'CONTACT'>('LEAD');
  const [isAddingField, setIsAddingField] = useState(false);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleAddField = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newField: CustomFieldDefinition = {
      id: `cf-${Date.now()}`,
      entityType: fieldTab,
      label: formData.get('label') as string,
      type: formData.get('type') as any,
      required: formData.get('required') === 'on'
    };
    onUpdateFields([...customFields, newField]);
    setIsAddingField(false);
  };

  const handleAddUserSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onAddUser({
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      role: formData.get('role') as UserRole,
      reportsTo: formData.get('reportsTo') as string
    });
    setIsAddingUser(false);
  };


  const handleEditUserSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingUser) return;
    const formData = new FormData(e.currentTarget);
    onUpdateUser({
      ...editingUser,
      name: formData.get('name') as string,
      email: formData.get('email') as string, // Update the email field
      role: formData.get('role') as UserRole,
      reportsTo: formData.get('reportsTo') as string
    });
    setEditingUser(null);
  };


  const generateApiKey = () => {
    const key = `bcrm_live_${Math.random().toString(36).substring(2, 15)}_${Math.random().toString(36).substring(2, 15)}`;
    setApiKey(key);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRemoveField = (id: string) => {
    onUpdateFields(customFields.filter(f => f.id !== id));
  };

  const filteredFields = customFields.filter(f => f.entityType === fieldTab);
  const potentialManagers = users.filter(u => u.role === UserRole.MANAGER || u.role === UserRole.ADMIN);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <SettingsIcon className="text-indigo-600" /> Admin Settings
          </h1>
          <p className="text-gray-500 text-sm">Configure organization structure, users, and hierarchy</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-100 bg-gray-50/50">
          <button
            onClick={() => setActiveTab('FIELDS')}
            className={`px-8 py-4 text-xs font-black uppercase tracking-widest relative transition-all ${
              activeTab === 'FIELDS' ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            Custom Fields
            {activeTab === 'FIELDS' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600"></div>}
          </button>
          <button
            onClick={() => setActiveTab('USERS')}
            className={`px-8 py-4 text-xs font-black uppercase tracking-widest relative transition-all ${
              activeTab === 'USERS' ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            User Management
            {activeTab === 'USERS' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600"></div>}
          </button>
          <button
            onClick={() => setActiveTab('API')}
            className={`px-8 py-4 text-xs font-black uppercase tracking-widest relative transition-all ${
              activeTab === 'API' ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            Public API
            {activeTab === 'API' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600"></div>}
          </button>
        </div>

        <div className="p-8">
          {activeTab === 'FIELDS' && (
            <div className="space-y-6">
               <div className="flex gap-2 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
                  {(['LEAD', 'COMPANY', 'CONTACT'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setFieldTab(tab)}
                      className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-md transition-all ${
                        fieldTab === tab ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
               </div>

               <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Global {fieldTab} Fields</h3>
                  <button 
                    onClick={() => setIsAddingField(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                  >
                    <Plus size={14} /> Add Extra Field
                  </button>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredFields.map(field => (
                  <div key={field.id} className="p-4 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-between group hover:border-indigo-200 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white border border-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                        {field.type === 'TEXT' ? <Type size={16}/> : field.type === 'NUMBER' ? <Hash size={16}/> : <Calendar size={16}/>}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{field.label}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                          {field.type} {field.required && '• REQUIRED'}
                        </p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleRemoveField(field.id)}
                      className="p-2 text-red-400 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
                {isAddingField && (
                  <div className="p-4 bg-white border-2 border-indigo-600 rounded-xl animate-in zoom-in-95">
                    <form onSubmit={handleAddField} className="space-y-4">
                      <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Field Label</label>
                        <input name="label" required placeholder="e.g. GST Number" className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Field Type</label>
                        <select name="type" className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                          <option value="TEXT">Plain Text</option>
                          <option value="NUMBER">Number</option>
                          <option value="DATE">Date</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <input type="checkbox" name="required" id="required_f" className="accent-indigo-600" />
                        <label htmlFor="required_f" className="text-xs font-bold text-gray-600">Mark as Required</label>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <button type="button" onClick={() => setIsAddingField(false)} className="flex-1 py-2 text-xs font-bold text-gray-500">Cancel</button>
                        <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold uppercase tracking-widest shadow-lg shadow-indigo-100">Save</button>
                      </div>
                    </form>
                  </div>
                )}
               </div>
            </div>
          )}

          {activeTab === 'USERS' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Team Hierarchy</h3>
                <button 
                  onClick={() => setIsAddingUser(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                >
                  <UserPlus size={16} /> Add Team Member
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {users.map(user => {
                  const manager = users.find(u => u.id === user.reportsTo);
                  return (
                    <div key={user.id} className={`p-5 bg-gray-50 border rounded-xl flex flex-col justify-between group transition-all ${user.isActive ? 'border-gray-200' : 'border-red-100 opacity-60'}`}>
                      <div className="flex items-start justify-between mb-4">
                         <div className="flex items-center gap-3">
                            <img src={user.avatar} className="w-10 h-10 rounded-xl border border-white shadow-sm" alt={user.name} />
                            <div>
                               <p className="text-sm font-bold text-gray-900">{user.name}</p>
                               <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter ${
                                 user.role === UserRole.ADMIN ? 'bg-purple-100 text-purple-700' :
                                 user.role === UserRole.MANAGER ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-700'
                               }`}>
                                 {user.role}
                               </span>
                            </div>
                         </div>
                         <div className="flex gap-1">
                            <button 
                              onClick={() => setEditingUser(user)}
                              className="p-1.5 rounded-lg border bg-white text-gray-400 hover:text-indigo-600 border-gray-200"
                              title="Edit User"
                            >
                              <Edit3 size={14}/>
                            </button>
                            <button 
                              onClick={() => onToggleUserStatus(user.id)}
                              className={`p-1.5 rounded-lg border transition-colors ${user.isActive ? 'bg-white text-gray-400 hover:text-red-500 border-gray-200' : 'bg-green-50 text-green-600 border-green-100'}`}
                            >
                              {user.isActive ? <XCircle size={14}/> : <CheckCircle2 size={14}/>}
                            </button>
                         </div>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-[10px] text-gray-500 font-bold uppercase">
                          <Mail size={12} className="text-gray-400" />
                          {user.email}
                        </div>
                        {user.role === UserRole.SALES_REP && (
                           <div className="flex items-center gap-2 text-[10px] text-indigo-600 font-black uppercase bg-indigo-50 px-2 py-1 rounded-md w-fit">
                             Reports to: {manager ? manager.name : 'No Manager assigned'}
                           </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                            Joined: {user.joinedAt || '2023-01-01'}
                         </span>
                         <span className={`text-[9px] font-bold ${user.isActive ? 'text-green-600' : 'text-red-500'}`}>
                           {user.isActive ? 'Active' : 'Inactive'}
                         </span>
                      </div>
                    </div>
                  );
                })}

                {isAddingUser && (
                  <div className="p-5 bg-white border-2 border-indigo-600 rounded-xl animate-in zoom-in-95">
                    <form onSubmit={handleAddUserSubmit} className="space-y-4">
                      <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Full Name</label>
                        <input name="name" required className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Email Address</label>
                        <input name="email" type="email" required className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Role</label>
                          <select name="role" className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                            <option value={UserRole.SALES_REP}>Sales Rep</option>
                            <option value={UserRole.MANAGER}>Manager</option>
                            <option value={UserRole.ADMIN}>Admin</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Reports To</label>
                          <select name="reportsTo" className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                            <option value="">None</option>
                            {potentialManagers.map(m => (
                               <option key={m.id} value={m.id}>{m.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <button type="button" onClick={() => setIsAddingUser(false)} className="flex-1 py-2 text-xs font-bold text-gray-500">Cancel</button>
                        <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold uppercase tracking-widest shadow-lg shadow-indigo-100">Invite User</button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'API' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-2">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Developer API Access</h3>
                  <p className="text-xs text-gray-500 mt-1">Connect BharatCRM with your internal tools and websites</p>
                </div>
                {!apiKey ? (
                  <button 
                    onClick={generateApiKey}
                    className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
                  >
                    <Key size={14} /> Generate API Key
                  </button>
                ) : (
                  <button 
                    onClick={() => setApiKey(null)}
                    className="text-[10px] font-bold text-red-500 uppercase tracking-widest hover:underline"
                  >
                    Revoke Current Key
                  </button>
                )}
              </div>

              {apiKey && (
                <div className="p-6 bg-indigo-50 rounded-2xl border border-indigo-100 space-y-4 animate-in zoom-in-95">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-black text-indigo-700 uppercase tracking-widest">Your Private API Key</p>
                    <span className="text-[10px] font-black text-amber-600 uppercase bg-amber-50 px-2 py-0.5 rounded">Active</span>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1 bg-white border border-indigo-200 px-4 py-3 rounded-xl font-mono text-xs text-gray-700 select-all overflow-hidden truncate">
                      {apiKey}
                    </div>
                    <button 
                      onClick={() => copyToClipboard(apiKey)}
                      className="p-3 bg-white border border-indigo-200 rounded-xl text-indigo-600 hover:bg-indigo-50 transition-all"
                    >
                      {copied ? <Check size={18} /> : <Copy size={18} />}
                    </button>
                  </div>
                  <p className="text-[10px] text-indigo-900 opacity-60 italic">Warning: Do not share your API key. It provides full write access to your leads.</p>
                </div>
              )}

              <div className="space-y-6">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">Quick Start Guide</h4>
                
                <div className="space-y-4">
                   <div className="space-y-2">
                      <p className="text-sm font-bold text-gray-900">1. Endpoint Base URL</p>
                      <div className="bg-gray-900 text-gray-300 p-4 rounded-xl font-mono text-xs overflow-x-auto">
                        https://api.bharatcrm.com/v1
                      </div>
                   </div>

                   <div className="space-y-2">
                      <p className="text-sm font-bold text-gray-900">2. Authenticate Request</p>
                      <p className="text-xs text-gray-500">Include your API key in the X-API-KEY header of every request.</p>
                      <div className="bg-gray-900 text-gray-300 p-4 rounded-xl font-mono text-xs overflow-x-auto">
                        curl -X GET "https://api.bharatcrm.com/v1/leads" \<br/>
                        &nbsp;&nbsp;-H "X-API-KEY: YOUR_API_KEY"
                      </div>
                   </div>

                   <div className="space-y-2">
                      <p className="text-sm font-bold text-gray-900">3. Create Lead (Webhook Integration)</p>
                      <div className="bg-gray-900 text-gray-300 p-4 rounded-xl font-mono text-xs overflow-x-auto">
                        fetch('https://api.bharatcrm.com/v1/leads', &#123;<br/>
                        &nbsp;&nbsp;method: 'POST',<br/>
                        &nbsp;&nbsp;headers: &#123; 'X-API-KEY': '{apiKey || '...'}', 'Content-Type': 'application/json' &#125;,<br/>
                        &nbsp;&nbsp;body: JSON.stringify(&#123;<br/>
                        &nbsp;&nbsp;&nbsp;&nbsp;name: 'John Doe',<br/>
                        &nbsp;&nbsp;&nbsp;&nbsp;company: 'Acme Corp',<br/>
                        &nbsp;&nbsp;&nbsp;&nbsp;source: 'Website'<br/>
                        &nbsp;&nbsp;&#125;)<br/>
                        &#125;);
                      </div>
                   </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 animate-in zoom-in-95">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-gray-900">Modify Team Member</h3>
                <button onClick={() => setEditingUser(null)} className="text-gray-400 hover:text-gray-600"><XCircle size={20} /></button>
              </div>
              <form onSubmit={handleEditUserSubmit} className="space-y-4">
                 <div>
                   <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Name</label>
                   <input 
                     name="name" 
                     required 
                     defaultValue={editingUser.name}
                     className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                   />
                 </div>
                 <div>
                   <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Email</label>
                   <input 
                     name="email" 
                     type="email" 
                     required 
                     defaultValue={editingUser.email}
                     className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                   />
                 </div>
                 <div>
                   <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Role</label>
                   <select 
                     name="role" 
                     defaultValue={editingUser.role}
                     className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                   >
                     <option value={UserRole.SALES_REP}>Sales Rep</option>
                     <option value={UserRole.MANAGER}>Manager</option>
                     <option value={UserRole.ADMIN}>Admin</option>
                   </select>
                 </div>
                 <div>
                   <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Reports To (Manager)</label>
                   <select 
                     name="reportsTo" 
                     defaultValue={editingUser.reportsTo}
                     className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                   >
                     <option value="">None</option>
                     {potentialManagers.filter(m => m.id !== editingUser.id).map(m => (
                       <option key={m.id} value={m.id}>{m.name}</option>
                     ))}
                   </select>
                 </div>
                 <div className="flex gap-3 pt-4">
                    <button type="button" onClick={() => setEditingUser(null)} className="flex-1 py-2 text-sm text-gray-500 font-bold">Cancel</button>
                    <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-indigo-100">Save Changes</button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
