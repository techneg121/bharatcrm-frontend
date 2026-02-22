
import React, { useState, useMemo, useEffect } from 'react';
import { User, Lead, LeadStatus, LeadSource, UserRole, Contact, Task, Note, Attachment, Company, CustomFieldDefinition, Activity } from './types';
import { NAV_ITEMS } from './constants';
import Dashboard from './components/Dashboard';
import LeadBoard from './components/LeadBoard';
import DealPipeline from './components/DealPipeline';
import LeadDetail from './components/LeadDetail';
import DealDetail from './components/DealBoard';
import ContactsBoard from './components/ContactsBoard';
import CompaniesBoard from './components/CompaniesBoard';
import ContactDetail from './components/ContactDetail';
import CompanyDetail from './components/CompanyDetail';
import TasksBoard from './components/TasksBoard';
import AIAssistant from './components/AIAssistant';
import Reports from './components/Reports';
import Settings from './components/Settings';
import Integrations from './components/Integrations';
import DataLab from './components/DataLab';
import AuthGate from './components/AuthGate';
import { apiClient, authClient, type AuthUser } from './services/apiClient';
import { 
  Bell, Search, Menu, X, LogOut, MessageSquare, Sparkles, Plus, AlertTriangle, Building2, ShieldCheck, Lock, ChevronDown, Settings as SettingsIcon, Globe, MapPin, Hash, Database, Zap, ZapOff
} from 'lucide-react';

// --- Sub-components ---

interface ModalProps {
  title: string;
  children?: React.ReactNode;
  onClose: () => void;
}

const Modal = ({ title, children, onClose }: ModalProps) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-300">
    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 max-h-[90vh] flex flex-col">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50 shrink-0">
        <h3 className="font-bold text-gray-900">{title}</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
      </div>
      <div className="p-6 overflow-y-auto scrollbar-thin">{children}</div>
    </div>
  </div>
);

const RestrictedView = () => (
  <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
    <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mb-4">
      <Lock size={32} />
    </div>
    <h2 className="text-xl font-bold text-gray-900">Access Restricted</h2>
    <p className="text-gray-500 max-w-xs mt-2">Your current role does not have permission to view this module. Please contact your administrator.</p>
  </div>
);

interface InputProps {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string | number;
  placeholder?: string;
}

const Input = ({ label, name, type = 'text', required = false, defaultValue, placeholder }: InputProps) => (
  <div>
    <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">{label}</label>
    <input 
      name={name} 
      type={type} 
      required={required}
      defaultValue={defaultValue}
      placeholder={placeholder}
      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all" 
    />
  </div>
);

const toFrontendRole = (role: string): UserRole => {
  switch (role) {
    case 'SUPER_ADMIN':
      return UserRole.SUPER_ADMIN;
    case 'ADMIN':
      return UserRole.ADMIN;
    case 'MANAGER':
      return UserRole.MANAGER;
    default:
      return UserRole.SALES_REP;
  }
};

const toAppUser = (user: AuthUser): User => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: toFrontendRole(user.role),
  avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`,
  isActive: true,
  joinedAt: new Date().toISOString(),
});

const toApiLeadStatus = (status: LeadStatus): 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'DISQUALIFIED' => {
  if (status === LeadStatus.NEW) return 'NEW';
  if (status === LeadStatus.CONTACTED) return 'CONTACTED';
  if (status === LeadStatus.CLOSED_LOST) return 'DISQUALIFIED';
  return 'QUALIFIED';
};

const toUiLeadStatus = (status?: string): LeadStatus => {
  if (status === 'CONTACTED') return LeadStatus.CONTACTED;
  if (status === 'QUALIFIED') return LeadStatus.QUALIFIED;
  if (status === 'DISQUALIFIED') return LeadStatus.CLOSED_LOST;
  return LeadStatus.NEW;
};

const dealStageToUiStatus = (stage?: string): LeadStatus => {
  if (stage === 'WON') return LeadStatus.CLOSED_WON;
  if (stage === 'LOST') return LeadStatus.CLOSED_LOST;
  if (stage === 'NEGOTIATION') return LeadStatus.NEGOTIATION;
  if (stage === 'PROPOSAL' || stage === 'DISCUSSION') return LeadStatus.PROPOSAL;
  return LeadStatus.QUALIFIED;
};

const uiStatusToDealStage = (status: LeadStatus): 'PROSPECT' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST' => {
  if (status === LeadStatus.CLOSED_WON) return 'WON';
  if (status === LeadStatus.CLOSED_LOST) return 'LOST';
  if (status === LeadStatus.NEGOTIATION) return 'NEGOTIATION';
  if (status === LeadStatus.PROPOSAL) return 'PROPOSAL';
  return 'PROSPECT';
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User>({
  id: 'temp',
  name: 'Admin',
  email: 'admin@bharatcrm.com',
  role: UserRole.ADMIN,
  avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=Admin`,
  isActive: true,
  joinedAt: new Date().toISOString(),
});
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [deals, setDeals] = useState<Lead[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [customFieldDefs, setCustomFieldDefs] = useState<CustomFieldDefinition[]>([]);

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [selectedDeal, setSelectedDeal] = useState<Lead | null>(null);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  
  const [showAddLead, setShowAddLead] = useState(false);
  const [showAddContact, setShowAddContact] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddCompany, setShowAddCompany] = useState(false);
  
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [convertingLead, setConvertingLead] = useState<Lead | null>(null);
  const [prefilledTaskRelated, setPrefilledTaskRelated] = useState<string>('');
  const [prefilledTaskLeadId, setPrefilledTaskLeadId] = useState<string | undefined>(undefined);
  const [prefilledTaskDealId, setPrefilledTaskDealId] = useState<string | undefined>(undefined);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const mapApiLead = (l: any): Lead => {
    const activities: Activity[] = (l.activities || []).map((a: any) => ({
      id: a.id,
      type: a.type === 'STATUS_CHANGE' ? 'STATUS_CHANGE' : a.type === 'NOTE' ? 'NOTE' : 'SYSTEM',
      content: a.content || '',
      timestamp: a.createdAt || new Date().toISOString(),
      user: a.user?.name || currentUser.name,
    }));

    const notes: Note[] = activities
      .filter(a => a.type === 'NOTE' && Boolean(a.content))
      .map(a => ({
        id: a.id,
        content: a.content,
        author: a.user,
        createdAt: a.timestamp,
      }));

    return {
      id: l.id,
      name: l.title,
      company: l.company || 'Unknown',
      email: l.email || '',
      phone: l.phone || '',
      source: l.source || LeadSource.MANUAL,
      status: toUiLeadStatus(l.status),
      assignedTo: l.owner?.name || currentUser.name,
      assignedToId: l.ownerId || currentUser.id,
      value: Number(l.value || 0),
      createdAt: l.createdAt,
      notes,
      attachments: [],
      activities,
      isLocked: l.status === 'QUALIFIED',
    };
  };

  const mapApiDeal = (d: any): Lead => ({
    id: d.id,
    originalLeadId: d.leadId || d.lead?.id,
    name: d.title || d.lead?.title || 'Deal',
    company: d.company?.name || d.lead?.company || 'Unknown',
    email: d.lead?.email || '',
    phone: d.lead?.phone || '',
    source: d.lead?.source || LeadSource.MANUAL,
    status: dealStageToUiStatus(d.stage),
    assignedTo: d.owner?.name || currentUser.name,
    assignedToId: d.ownerId || currentUser.id,
    value: Number(d.value || d.lead?.value || 0),
    createdAt: d.createdAt || new Date().toISOString(),
    notes: [],
    attachments: [],
    activities: [],
    isLocked: true,
  });

  const mapApiTask = (t: any): Task => ({
    id: t.id,
    title: t.title,
    dueDate: t.dueDate ? new Date(t.dueDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    status: t.completed ? 'COMPLETED' : 'PENDING',
    relatedTo: t.lead?.title || t.deal?.title || 'General',
    priority: 'MEDIUM',
    assignedTo: t.user?.name || currentUser.name,
    assignedToId: t.userId || currentUser.id,
    leadId: t.leadId,
    dealId: t.dealId,
  });

 useEffect(() => {
  const bootstrapAuth = async () => {
    if (!authClient.hasToken()) {
      setAuthLoading(false);
      return;
    }

    try {
      const me = await authClient.me();
      const appUser = toAppUser(me);
      setCurrentUser(appUser);
      setAllUsers([appUser]);
      setIsAuthenticated(true);
    } catch (error) {
      console.error(error);
      authClient.logout();
    } finally {
      setAuthLoading(false);
    }
  };

  bootstrapAuth();
}, []);

 useEffect(() => {
  if (!isAuthenticated) return;
  loadLeads();
  loadDeals();
  loadTasks();
  loadCompanies(); 
  loadContacts();
}, [currentUser, isAuthenticated]);

  

  // --- Hierarchy & Data Isolation Logic ---
  const accessibleUserIds = useMemo(() => {
    if (currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.SUPER_ADMIN) {
      return allUsers.map(u => u.id);
    }
    const reports = allUsers.filter(u => u.reportsTo === currentUser.id).map(u => u.id);
    return [currentUser.id, ...reports];
  }, [currentUser, allUsers]);

  const filteredLeads = useMemo(() => {
    return leads.filter(l => accessibleUserIds.includes(l.assignedToId || ''));
  }, [leads, accessibleUserIds]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => accessibleUserIds.includes(t.assignedToId || ''));
  }, [tasks, accessibleUserIds]);

  const filteredDeals = useMemo(() => {
    return deals.filter(d => accessibleUserIds.includes(d.assignedToId || ''));
  }, [deals, accessibleUserIds]);

  const filteredContacts = useMemo(() => {
    const accessibleCompanies = new Set(filteredLeads.map(l => l.company.toLowerCase()));
    return contacts.filter(c => accessibleCompanies.has(c.company.toLowerCase()));
  }, [contacts, filteredLeads]);

  const filteredCompanies = useMemo(() => {
    const accessibleCompanies = new Set(filteredLeads.map(l => l.company.toLowerCase()));
    return companies.filter(c => accessibleCompanies.has(c.name.toLowerCase()));
  }, [companies, filteredLeads]);

  const filteredNavItems = NAV_ITEMS.filter(item => item.allowedRoles.includes(currentUser.role));
  
  const canAccess = (tabId: string) => {
    const item = NAV_ITEMS.find(i => i.id === tabId);
    return item ? item.allowedRoles.includes(currentUser.role) : false;
  };

  const handleAuthenticated = (user: AuthUser) => {
    const appUser = toAppUser(user);
    setCurrentUser(appUser);
    setAllUsers([appUser]);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    authClient.logout();
    setIsAuthenticated(false);
    setAllUsers([]);
    setLeads([]);
    setDeals([]);
    setTasks([]);
    setContacts([]);
    setCompanies([]);
  };

  const switchRole = (role: UserRole) => {
    const found = allUsers.find(u => u.role === role);
    if (found) {
        setCurrentUser(found);
    } else {
        setCurrentUser({ ...currentUser, role });
    }
    const item = NAV_ITEMS.find(i => i.id === activeTab);
    if (item && !item.allowedRoles.includes(role)) {
      setActiveTab('dashboard');
    }
  };

  const handleAddUser = async (userData: Partial<User>) => {
    try {
      const invited = await apiClient.post<any>('/auth/invite', {
        email: userData.email,
        role: userData.role || UserRole.SALES_REP,
      });

      const newUser: User = {
        id: invited.id,
        name: userData.name || invited.name || 'New User',
        email: invited.email,
        role: userData.role || toFrontendRole(invited.role),
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userData.name || invited.name}`,
        isActive: true,
        joinedAt: new Date().toISOString().split('T')[0],
        reportsTo: userData.reportsTo
      };

      setAllUsers(prev => [...prev, newUser]);
    } catch (error) {
      console.error('Invite failed', error);
      alert('Failed to invite user. Please check admin permissions and email.');
    }
  };

  const handleUpdateUser = (updatedUser: User) => {
    setAllUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    if (currentUser.id === updatedUser.id) setCurrentUser(updatedUser);
  };

  const handleToggleUserStatus = (userId: string) => {
    setAllUsers(allUsers.map(u => u.id === userId ? { ...u, isActive: !u.isActive } : u));
  };

  const handleExportData = (type: 'leads' | 'deals' | 'companies' | 'contacts') => {
    let dataToExport: any[] = [];
    switch(type) {
      case 'leads': dataToExport = leads; break;
      case 'deals': dataToExport = deals; break;
      case 'companies': dataToExport = companies; break;
      case 'contacts': dataToExport = contacts; break;
    }
    

    // Simulate CSV generation and download
    const headers = Object.keys(dataToExport[0] || {}).join(',');
    const rows = dataToExport.map(obj => Object.values(obj).join(',')).join('\n');
    const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `bharatcrm_export_${type}_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUpdateStatus = (id: string, status: LeadStatus) => {
    const isDealRecord = deals.some(d => d.id === id);

    if (isDealRecord) {
      setDeals(prev => prev.map(d => (d.id === id ? { ...d, status } : d)));
      if (selectedDeal?.id === id) {
        setSelectedDeal(prev => (prev ? { ...prev, status } : prev));
      }

      void apiClient
        .patch(`/deals/${id}`, { stage: uiStatusToDealStage(status) })
        .then(() => loadDeals())
        .catch((error) => {
          console.error('Failed to update deal stage', error);
        });
      return;
    }

    setLeads(prev => prev.map(l => {
      if (l.id === id) {
        const alreadyLocked = l.isLocked;
        const isConvertingToDeal = !alreadyLocked && (
          status === LeadStatus.QUALIFIED || 
          [LeadStatus.PROPOSAL, LeadStatus.NEGOTIATION].includes(status)
        );

        const newActivity: Activity = {
          id: `act-${Date.now()}`,
          type: 'STATUS_CHANGE',
          content: `Status updated from ${l.status} to ${status}`,
          timestamp: new Date().toISOString(),
          user: currentUser.name
        };

        const updated = { 
          ...l, 
          status, 
          isLocked: isConvertingToDeal ? true : l.isLocked, 
          convertedAt: isConvertingToDeal ? new Date().toISOString() : l.convertedAt,
          activities: [...(l.activities || []), newActivity]
        };
        
        if (selectedLead?.id === id) setSelectedLead(updated);
        if (selectedDeal?.id === id) setSelectedDeal(updated);
        return updated;
      }
      return l;
    }));

    void apiClient
      .patch(`/leads/${id}`, { status: toApiLeadStatus(status) })
      .catch((error) => {
        console.error('Failed to update lead status', error);
      });
  };

const handleCloseTask = async (taskId: string) => {
  try {
    // optimistic UI
    setTasks(prev =>
      prev.map(t =>
        t.id === taskId ? { ...t, status: 'COMPLETED' } : t
      )
    );

    await apiClient.patch(`/tasks/${taskId}`, { completed: true });

    // ensure sync
    await loadTasks();

  } catch (error) {
    console.error('Failed to close task', error);
  }
};

 const loadLeads = async () => {
  try {
    const res = await apiClient.get<{ items: any[] }>('/leads?page=1&limit=50');
    const adapted: Lead[] = (res.items || []).map((l: any) => mapApiLead(l));

    setLeads(adapted);
  } catch (e) {
    console.error(e);
    setLeads([]);
  }
};

 const loadLeadDetail = async (leadId: string, asDeal = false) => {
  try {
    const l = await apiClient.get<any>(`/leads/${leadId}`);
    const mapped = mapApiLead(l);
    if (asDeal) {
      setSelectedDeal(mapped);
      setSelectedLead(null);
    } else {
      setSelectedLead(mapped);
    }
  } catch (error) {
    console.error('Failed to load lead detail', error);
  }
 };

 const loadDealDetail = async (dealId: string) => {
  try {
    const d = await apiClient.get<any>(`/deals/${dealId}`);
    const mapped = mapApiDeal(d);
    setSelectedDeal(mapped);
    setSelectedLead(null);
  } catch (error) {
    console.error('Failed to load deal detail', error);
  }
 };

 const loadDeals = async () => {
  try {
    const res = await apiClient.get<{ items: any[] }>('/deals?page=1&limit=200');
    setDeals((res.items || []).map((d: any) => mapApiDeal(d)));
  } catch (error) {
    console.error('Failed to load deals', error);
    setDeals([]);
  }
 };

 const loadTasks = async () => {
  try {
    const res = await apiClient.get<{ items: any[] }>('/tasks?page=1&limit=200');
    setTasks((res.items || []).map((t: any) => mapApiTask(t)));
  } catch (error) {
    console.error('Failed to load tasks', error);
    setTasks([]);
  }
 };


  const handleAddLead = async (newLeadData: Partial<Lead>) => {
  await apiClient.post('/leads', {
    title: newLeadData.name,
    company: newLeadData.company,
    phone: newLeadData.phone,
    email: newLeadData.email,
    value: newLeadData.value ?? 0,
    source: newLeadData.source ?? LeadSource.MANUAL,
  });

  await loadLeads();
  setShowAddLead(false);
};



  const handleUpdateLead = async (updatedLead: Lead) => {
    try {
      await apiClient.patch(`/leads/${updatedLead.id}`, {
        title: updatedLead.name,
        company: updatedLead.company,
        phone: updatedLead.phone,
        email: updatedLead.email,
        value: updatedLead.value,
        source: updatedLead.source,
      });

      await loadLeads();
    } catch (error) {
      console.error('Failed to update lead', error);
      setLeads(prev => prev.map(l => l.id === updatedLead.id ? updatedLead : l));
      if (selectedLead?.id === updatedLead.id) setSelectedLead(updatedLead);
    } finally {
      setEditingLead(null);
    }
  };

  const handleAddContact = (newContact: Partial<Contact>) => {
    const fullContact: Contact = {
      id: Date.now().toString(),
      name: newContact.name || 'New Contact',
      company: newContact.company || 'Unknown',
      email: newContact.email || '',
      phone: newContact.phone || '',
      designation: newContact.designation || '',
      lastContacted: 'Never',
      createdAt: new Date().toISOString(),
      extraFields: newContact.extraFields
    };
    setContacts(prev => [fullContact, ...prev]);
    setShowAddContact(false);
  };

  const handleAddCompany = (newComp: Partial<Company>) => {
    const full: Company = {
      id: Date.now().toString(),
      name: newComp.name || 'New Company',
      industry: newComp.industry || '',
      website: newComp.website || '',
      address: newComp.address || '',
      createdAt: new Date().toISOString(),
      extraFields: newComp.extraFields
    };
    setCompanies(prev => [full, ...prev]);
    setShowAddCompany(false);
  };

  const handleAddTask = async (newTask: Partial<Task>) => {
    try {
      await apiClient.post('/tasks', {
        title: newTask.title || 'New Task',
        dueDate: newTask.dueDate,
        completed: false,
        ...(prefilledTaskLeadId ? { leadId: prefilledTaskLeadId } : {}),
        ...(prefilledTaskDealId ? { dealId: prefilledTaskDealId } : {}),
      });
      await loadTasks();
      setShowAddTask(false);
      setPrefilledTaskRelated('');
      setPrefilledTaskLeadId(undefined);
      setPrefilledTaskDealId(undefined);
    } catch (error) {
      console.error('Failed to create task', error);
      alert('Failed to create task.');
    }
  };

  const handleUpdateTask = async (updated: Task) => {
    try {
      await apiClient.patch(`/tasks/${updated.id}`, {
        title: updated.title,
        dueDate: updated.dueDate,
        completed: updated.status === 'COMPLETED',
      });
      await loadTasks();
    } catch (error) {
      console.error('Failed to update task', error);
      setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
    } finally {
      setEditingTask(null);
    }
  };

  const loadCompanies = async () => {
  try {
    const res = await apiClient.get<{ items: any[] }>('/companies?page=1&limit=200');
     console.log("companies res", res);
    setCompanies(res.items || []);
  } catch (error) {
    console.error('Failed to load companies', error);
  }
};

const loadContacts = async () => {
  try {
    const res = await apiClient.get<any>('/contacts?page=1&limit=200');
    const data = res.items || [];

    setContacts(
      data.map((c: any) => ({
        id: c.id,
        name: c.name,
        email: c.email || '',
        phone: c.phone || '',
        designation: c.position || '',
        lastContacted: 'Never',
        createdAt: c.createdAt || new Date().toISOString(),
        company: c.company?.name || '',   // ⭐ FIX
      }))
    );
  } catch (error) {
    console.error('Failed to load contacts', error);
  }
};


  const handleFinalizeConversion = async (formData: any) => {
    console.log("Creating company");
console.log("Creating contact");
console.log("Creating deal");
    if (!convertingLead) return;

    try {
      const createdCompany = await apiClient.post<any>('/companies', {
        name: String(formData.companyName || convertingLead.company || 'Unknown Company'),
        industry: String(formData.industry || ''),
      });

      const createdContact = await apiClient.post<any>('/contacts', {
        name: String(formData.contactName || convertingLead.name),
        email: convertingLead.email || undefined,
        phone: convertingLead.phone || undefined,
        position: String(formData.designation || ''),
        companyId: createdCompany.id,
        leadId: convertingLead.id,
      });

      const createdDeal = await apiClient.post<any>('/deals', {
        title: `${String(formData.companyName || convertingLead.company || 'Deal')} Opportunity`,
        value: Number(convertingLead.value || 0),
        stage: 'PROSPECT',
        leadId: convertingLead.id,
        companyId: createdCompany.id,
      });

      const newCompany: Company = {
        id: createdCompany.id,
        name: createdCompany.name,
        industry: createdCompany.industry || '',
        createdAt: createdCompany.createdAt || new Date().toISOString(),
      };

      const newContact: Contact = {
        id: createdContact.id,
        name: createdContact.name,
        email: createdContact.email || convertingLead.email || '',
        phone: createdContact.phone || convertingLead.phone || '',
        company: createdCompany.name,
        designation: createdContact.position || String(formData.designation || ''),
        lastContacted: 'Just now',
        createdAt: createdContact.createdAt || new Date().toISOString(),
      };

      setCompanies(prev => {
        const exists = prev.some(c => c.id === newCompany.id);
        return exists ? prev : [...prev, newCompany];
      });
      setContacts(prev => {
        const exists = prev.some(c => c.id === newContact.id);
        return exists ? prev : [...prev, newContact];
      });

      setDeals(prev => {
        const mapped = mapApiDeal(createdDeal);
        const exists = prev.some(d => d.id === mapped.id);
        return exists ? prev : [mapped, ...prev];
      });

      await apiClient.patch(`/leads/${convertingLead.id}`, { status: toApiLeadStatus(LeadStatus.QUALIFIED) });
      await Promise.all([loadLeads(), loadDeals()]);
      setConvertingLead(null);
    } catch (error) {
      console.error('Lead conversion failed', error);
      alert('Failed to convert lead. Please try again.');
    }
  };

  const handleConvertBackToLead = async (deal: Lead) => {
  try {
    // delete deal
    await apiClient.delete(`/deals/${deal.id}`);

    // revert lead using original lead id
    if (deal.originalLeadId) {
      await apiClient.patch(`/leads/${deal.originalLeadId}`, {
        status: 'CONTACTED'
      });
    } else {
      console.warn("Missing originalLeadId on deal object");
    }

    await loadDeals();
    await loadLeads();

    setSelectedDeal(null);
    setActiveTab('leads');

  } catch (error) {
    console.error('Failed to revert deal', error);
  }
};

  const handleAddNote = (id: string, content: string) => {
    void (async () => {
      try {
        const updatedApiLead = await apiClient.post<any>(`/leads/${id}/notes`, { content });
        const updated = mapApiLead(updatedApiLead);

        setLeads(prev => prev.map(l => (l.id === id ? updated : l)));
        if (selectedLead?.id === id) setSelectedLead(updated);
        if (selectedDeal?.id === id) setSelectedDeal(updated);
      } catch (error) {
        console.error('Failed to save note', error);
        alert('Failed to save note.');
      }
    })();
  };

  const handleAddAttachment = (id: string, file: Partial<Attachment>) => {
    const newFile: Attachment = { id: Date.now().toString(), name: file.name!, size: file.size!, type: file.type!, url: file.url!, createdAt: new Date().toISOString() };
    setLeads(prev => prev.map(l => {
      if (l.id === id) {
        const updated = { ...l, attachments: [...(l.attachments || []), newFile] };
        if (selectedLead?.id === id) setSelectedLead(updated);
        if (selectedDeal?.id === id) setSelectedDeal(updated);
        return updated;
      }
      return l;
    }));
  };

  const handleTabChange = (id: string) => {
    setActiveTab(id);
    setSelectedLead(null);
    setSelectedDeal(null);
    setSelectedContact(null);
    setSelectedCompany(null);
  };

  const navigateToDeal = (lead: Lead) => {
    if (!canAccess('pipeline')) return;

    const linkedDeal = deals.find(d => d.name === lead.name || d.company === lead.company);
    setActiveTab('pipeline');
    setSelectedLead(null);
    if (linkedDeal) {
      void loadDealDetail(linkedDeal.id);
    } else {
      setSelectedDeal(null);
    }
  };

  const openAddTaskFromEntity = (relatedName: string, leadId?: string, dealId?: string) => {
    setPrefilledTaskRelated(relatedName);
    setPrefilledTaskLeadId(leadId);
    setPrefilledTaskDealId(dealId);
    setShowAddTask(true);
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
  

  const renderContent = () => {
    if (!canAccess(activeTab)) {
      return <RestrictedView />;
    }

    if (activeTab === 'leads' && selectedLead) {
      const leadRelatedTasks = filteredTasks.filter(
        t => t.leadId === selectedLead.id || t.relatedTo === selectedLead.name
      );
      return (
        <LeadDetail 
          lead={selectedLead} 
          onBack={() => setSelectedLead(null)} 
          onUpdateStatus={handleUpdateStatus} 
          onAddNote={handleAddNote} 
          onAddAttachment={handleAddAttachment}
          onEdit={setEditingLead}
          onQualify={setConvertingLead}
          onViewDeal={() => navigateToDeal(selectedLead)}
          onAddTask={() => openAddTaskFromEntity(selectedLead.name, selectedLead.id)}
          relatedTasks={leadRelatedTasks}
          onCloseTask={handleCloseTask}
          customFields={customFieldDefs.filter(f => f.entityType === 'LEAD')}
          onRevertConversion={handleRevertConversion}  
        />
      );
    }
    if (activeTab === 'pipeline' && selectedDeal) {
      const dealRelatedTasks = filteredTasks.filter(
        t =>
          t.dealId === selectedDeal.id ||
          t.relatedTo === selectedDeal.name ||
          t.relatedTo === selectedDeal.company
      );
      return (
        <DealDetail 
          deal={selectedDeal} 
          contacts={filteredContacts}
          companies={filteredCompanies}
          onBack={() => setSelectedDeal(null)} 
          onUpdateStatus={handleUpdateStatus} 
          onAddNote={handleAddNote} 
          onAddAttachment={handleAddAttachment} 
          onAddTask={() => openAddTaskFromEntity(selectedDeal.company, undefined, selectedDeal.id)}
          relatedTasks={dealRelatedTasks}
          onAddContact={(newContact) => handleAddContact(newContact)}
          onConvertBackToLead={handleConvertBackToLead}  
        />
      );
    }
    if (activeTab === 'contacts' && selectedContact) {
      return <ContactDetail contact={selectedContact} leads={filteredLeads} onBack={() => setSelectedContact(null)} customFields={customFieldDefs.filter(f => f.entityType === 'CONTACT')} />;
    }
    if (activeTab === 'companies' && selectedCompany) {
      return <CompanyDetail company={selectedCompany} leads={filteredLeads} onBack={() => setSelectedCompany(null)} customFields={customFieldDefs.filter(f => f.entityType === 'COMPANY')} />;
    }

    switch (activeTab) {
      case 'dashboard': return <Dashboard leads={filteredLeads} />;
      case 'leads': return <LeadBoard leads={filteredLeads} onAddLead={() => setShowAddLead(true)} onUpdateStatus={handleUpdateStatus} onSelectLead={(lead) => { void loadLeadDetail(lead.id); }} />;
      case 'pipeline': return <DealPipeline leads={filteredDeals} onSelectDeal={(deal) => { void loadDealDetail(deal.id); }} />;
      case 'companies': return <CompaniesBoard companies={filteredCompanies} onAdd={() => setShowAddCompany(true)} onSelectCompany={setSelectedCompany} />;
      case 'contacts': return <ContactsBoard contacts={filteredContacts} onAdd={() => setShowAddContact(true)} onSelectContact={setSelectedContact} />;
      case 'tasks': return <TasksBoard tasks={filteredTasks} onAdd={() => setShowAddTask(true)} onEdit={setEditingTask} />;
      case 'integrations': return <Integrations />;
      case 'data-lab': return <DataLab onImportLeads={() => {}} exportData={handleExportData} />;
      case 'ai-assistant': return <AIAssistant />;
      case 'reports': return <Reports leads={filteredLeads} tasks={filteredTasks} />;
      case 'settings': return (
        <Settings 
          customFields={customFieldDefs} 
          onUpdateFields={setCustomFieldDefs} 
          users={allUsers}
          onAddUser={handleAddUser}
          onUpdateUser={handleUpdateUser}
          onToggleUserStatus={handleToggleUserStatus}
        />
      );
      default: return <div className="p-10 text-center text-gray-400">Section Under Development</div>;
    }
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <AuthGate onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen flex bg-[#f8fafc] text-gray-900">
      <aside className={`fixed lg:static z-50 h-full bg-white border-r border-gray-200 transition-all duration-300 shadow-sm ${sidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black italic">B</div>
            {sidebarOpen && <h1 className="font-bold text-lg tracking-tight text-gray-900">BharatCRM</h1>}
          </div>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-1 text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>
        <nav className="mt-4 px-3 space-y-1">
          {filteredNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${activeTab === item.id ? 'bg-indigo-50 text-indigo-700' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              <span className={activeTab === item.id ? 'text-indigo-600' : 'text-gray-400'}>{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>
        <div className="absolute bottom-6 left-0 right-0 px-6">
          <button onClick={handleLogout} className="flex items-center gap-3 w-full p-2 rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors">
            <LogOut size={20} />
            {sidebarOpen && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-gray-400 hover:text-gray-600 lg:block hidden">
              <Menu size={20} />
            </button>
            <div className="relative group hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-600" size={18} />
              <input type="text" placeholder="Universal search..." className="pl-10 pr-4 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none w-64 lg:w-96 transition-all" />
            </div>
          </div>
          
          <div className="flex items-center gap-4">

            <div className="hidden sm:flex items-center gap-2 bg-gray-50 border border-gray-200 px-3 py-1 rounded-full">
              <span className="text-[10px] font-black text-gray-400 uppercase">Impersonate:</span>
              <select 
                value={currentUser.role} 
                onChange={(e) => switchRole(e.target.value as UserRole)}
                className="bg-transparent text-xs font-bold text-indigo-600 outline-none cursor-pointer"
              >
                <option value={UserRole.ADMIN}>Admin (Full View)</option>
                <option value={UserRole.MANAGER}>Manager (Team View)</option>
                <option value={UserRole.SALES_REP}>Sales Rep (Private View)</option>
              </select>
            </div>

            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center gap-3 pl-2">
              <div className="hidden text-right lg:block">
                <p className="text-sm font-bold text-gray-900 leading-tight">{currentUser.name}</p>
                <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest leading-none">{currentUser.role.replace('_', ' ')}</p>
              </div>
              <img src={currentUser.avatar} alt="Profile" className="w-9 h-9 rounded-xl border border-gray-200 shadow-sm" />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
          {renderContent()}
        </div>
      </main>

      {/* MODALS */}
      {showAddLead && (
        <Modal title="Add New Lead" onClose={() => setShowAddLead(false)}>
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const extraFields: Record<string, string> = {};
            customFieldDefs.filter(f => f.entityType === 'LEAD').forEach(f => {
              extraFields[f.id] = formData.get(`extra_${f.id}`) as string;
            });

            handleAddLead({
              name: formData.get('name') as string,
              company: formData.get('company') as string,
              email: formData.get('email') as string,
              phone: formData.get('phone') as string,
              value: Number(formData.get('value')),
              source: formData.get('source') as LeadSource,
              extraFields
            });
          }}>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Lead Name" name="name" required />
              <Input label="Company" name="company" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Email" name="email" type="email" required />
              <Input label="Phone" name="phone" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Estimated Value (₹)" name="value" type="number" required />
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Source</label>
                <select name="source" className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                  {Object.values(LeadSource).map(source => (
                    <option key={source} value={source}>{source}</option>
                  ))}
                </select>
              </div>
            </div>
            {customFieldDefs.filter(f => f.entityType === 'LEAD').map(field => (
              <Input key={field.id} label={field.label} name={`extra_${field.id}`} required={field.required} type={field.type.toLowerCase()} />
            ))}
            <div className="flex justify-end pt-4 gap-3">
              <button type="button" onClick={() => setShowAddLead(false)} className="px-4 py-2 text-sm text-gray-500">Cancel</button>
              <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold text-sm shadow-lg shadow-indigo-100">Create Lead</button>
            </div>
          </form>
        </Modal>
      )}

      {showAddContact && (
        <Modal title="Add New Contact" onClose={() => setShowAddContact(false)}>
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const extraFields: Record<string, string> = {};
            customFieldDefs.filter(f => f.entityType === 'CONTACT').forEach(f => {
              extraFields[f.id] = formData.get(`extra_${f.id}`) as string;
            });
            handleAddContact({
              name: formData.get('name') as string,
              company: formData.get('company') as string,
              email: formData.get('email') as string,
              phone: formData.get('phone') as string,
              designation: formData.get('designation') as string,
              extraFields
            });
          }}>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Full Name" name="name" required />
              <Input label="Designation" name="designation" placeholder="e.g. CEO" />
            </div>
            <Input label="Company" name="company" required />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Email" name="email" type="email" required />
              <Input label="Phone" name="phone" required />
            </div>
            {customFieldDefs.filter(f => f.entityType === 'CONTACT').map(field => (
              <Input key={field.id} label={field.label} name={`extra_${field.id}`} required={field.required} type={field.type.toLowerCase()} />
            ))}
            <div className="flex justify-end pt-4 gap-3">
              <button type="button" onClick={() => setShowAddContact(false)} className="px-4 py-2 text-sm text-gray-500">Cancel</button>
              <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-indigo-100">Add Contact</button>
            </div>
          </form>
        </Modal>
      )}

      {showAddCompany && (
        <Modal title="Add New Company" onClose={() => setShowAddCompany(false)}>
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const extraFields: Record<string, string> = {};
            customFieldDefs.filter(f => f.entityType === 'COMPANY').forEach(f => {
              extraFields[f.id] = formData.get(`extra_${f.id}`) as string;
            });
            handleAddCompany({
              name: formData.get('name') as string,
              industry: formData.get('industry') as string,
              website: formData.get('website') as string,
              address: formData.get('address') as string,
              extraFields
            });
          }}>
            <Input label="Company Name" name="name" required />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Industry" name="industry" placeholder="e.g. SaaS" />
              <Input label="Website" name="website" placeholder="google.com" />
            </div>
            <Input label="Full Address" name="address" />
            {customFieldDefs.filter(f => f.entityType === 'COMPANY').map(field => (
              <Input key={field.id} label={field.label} name={`extra_${field.id}`} required={field.required} type={field.type.toLowerCase()} />
            ))}
            <div className="flex justify-end pt-4 gap-3">
              <button type="button" onClick={() => setShowAddCompany(false)} className="px-4 py-2 text-sm text-gray-500">Cancel</button>
              <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-indigo-100">Add Company</button>
            </div>
          </form>
        </Modal>
      )}

      {editingLead && (
        <Modal title="Edit Lead" onClose={() => setEditingLead(null)}>
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const extraFields: Record<string, string> = {};
            customFieldDefs.filter(f => f.entityType === 'LEAD').forEach(f => {
              extraFields[f.id] = formData.get(`extra_${f.id}`) as string;
            });

            handleUpdateLead({
              ...editingLead,
              name: formData.get('name') as string,
              company: formData.get('company') as string,
              email: formData.get('email') as string,
              phone: formData.get('phone') as string,
              value: Number(formData.get('value')),
              source: formData.get('source') as LeadSource,
              extraFields
            });
          }}>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Lead Name" name="name" defaultValue={editingLead.name} required />
              <Input label="Company" name="company" defaultValue={editingLead.company} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Email" name="email" type="email" defaultValue={editingLead.email} required />
              <Input label="Phone" name="phone" defaultValue={editingLead.phone} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Estimated Value (₹)" name="value" type="number" defaultValue={editingLead.value} required />
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Source</label>
                <select name="source" defaultValue={editingLead.source} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                  {Object.values(LeadSource).map(source => (
                    <option key={source} value={source}>{source}</option>
                  ))}
                </select>
              </div>
            </div>
            {customFieldDefs.filter(f => f.entityType === 'LEAD').map(field => (
              <Input key={field.id} label={field.label} name={`extra_${field.id}`} defaultValue={editingLead.extraFields?.[field.id]} required={field.required} type={field.type.toLowerCase()} />
            ))}
            <div className="flex justify-end pt-4 gap-3">
              <button type="button" onClick={() => setEditingLead(null)} className="px-4 py-2 text-sm text-gray-500">Cancel</button>
              <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold text-sm shadow-lg shadow-indigo-100">Save Changes</button>
            </div>
          </form>
        </Modal>
      )}

      {convertingLead && (
        <Modal title="Convert Lead to Deal" onClose={() => setConvertingLead(null)}>
          <div className="mb-4 p-3 bg-amber-50 border border-amber-100 rounded-lg flex items-start gap-3">
             <ShieldCheck className="text-amber-600 shrink-0 mt-0.5" size={18} />
             <p className="text-xs text-amber-800">Review the information below. We'll automatically create a <b>Contact</b> and <b>Company</b> record for you.</p>
          </div>
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            handleFinalizeConversion({
              contactName: formData.get('contactName'),
              companyName: formData.get('companyName'),
              designation: formData.get('designation'),
              industry: formData.get('industry'),
            });
          }}>
            <Input label="Contact Person" name="contactName" defaultValue={convertingLead.name} required />
            <Input label="Company Name" name="companyName" defaultValue={convertingLead.company} required />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Designation" name="designation" defaultValue="CEO / Founder" />
              <Input label="Industry" name="industry" defaultValue="Technology" />
            </div>
            <div className="flex justify-end pt-4 gap-3">
              <button type="button" onClick={() => setConvertingLead(null)} className="px-4 py-2 text-sm text-gray-500">Cancel</button>
              <button type="submit" className="px-6 py-2 bg-green-600 text-white rounded-lg font-bold text-sm shadow-lg shadow-green-100">Finalize Conversion</button>
            </div>
          </form>
        </Modal>
      )}

      {showAddTask && (
        <Modal title="Create Task" onClose={() => { setShowAddTask(false); setPrefilledTaskRelated(''); setPrefilledTaskLeadId(undefined); setPrefilledTaskDealId(undefined); }}>
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            handleAddTask({
              title: formData.get('title') as string,
              dueDate: formData.get('dueDate') as string,
              relatedTo: formData.get('relatedTo') as string,
              priority: formData.get('priority') as any,
            });
          }}>
            <Input label="Task Description" name="title" required placeholder="e.g. Schedule demo call" />
            <Input label="Due Date" name="dueDate" type="date" required defaultValue={new Date().toISOString().split('T')[0]} />
            <Input label="Related To" name="relatedTo" required defaultValue={prefilledTaskRelated} />
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Priority</label>
              <select name="priority" className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
            <div className="flex justify-end pt-4 gap-3">
              <button type="button" onClick={() => { setShowAddTask(false); setPrefilledTaskRelated(''); setPrefilledTaskLeadId(undefined); setPrefilledTaskDealId(undefined); }} className="px-4 py-2 text-sm text-gray-500">Cancel</button>
              <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold text-sm shadow-lg shadow-indigo-100">Create Task</button>
            </div>
          </form>
        </Modal>
      )}

      {editingTask && (
        <Modal title="Edit Task" onClose={() => setEditingTask(null)}>
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            handleUpdateTask({
              ...editingTask,
              title: formData.get('title') as string,
              dueDate: formData.get('dueDate') as string,
              relatedTo: formData.get('relatedTo') as string,
              priority: formData.get('priority') as any,
              status: formData.get('status') as any,
            });
          }}>
            <Input label="Task Description" name="title" defaultValue={editingTask.title} required />
            <Input label="Due Date" name="dueDate" type="date" defaultValue={editingTask.dueDate} required />
            <Input label="Related To" name="relatedTo" defaultValue={editingTask.relatedTo} required />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Priority</label>
                <select name="priority" defaultValue={editingTask.priority} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Status</label>
                <select name="status" defaultValue={editingTask.status} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="PENDING">Pending</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end pt-4 gap-3">
              <button type="button" onClick={() => setEditingTask(null)} className="px-4 py-2 text-sm text-gray-500">Cancel</button>
              <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold text-sm shadow-lg shadow-indigo-100">Save Task</button>
            </div>
          </form>
        </Modal>
      )}

      {canAccess('ai-assistant') && (
        <button onClick={() => handleTabChange('ai-assistant')} className="fixed bottom-8 right-8 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-50 group">
          <MessageSquare size={24} className="relative z-10" />
        </button>
      )}
    </div>
  );
};

export default App;
