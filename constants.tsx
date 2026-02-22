
import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Target, 
  Briefcase, 
  CheckSquare, 
  Settings, 
  BarChart3,
  MessageSquare,
  Building2,
  Share2,
  Database
} from 'lucide-react';
import { UserRole } from './types';

export const NAV_ITEMS = [
  { 
    id: 'dashboard', 
    label: 'Dashboard', 
    icon: <LayoutDashboard size={20} />,
    allowedRoles: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER, UserRole.SALES_REP]
  },
  { 
    id: 'leads', 
    label: 'Leads', 
    icon: <Target size={20} />,
    allowedRoles: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER, UserRole.SALES_REP]
  },
  { 
    id: 'pipeline', 
    label: 'Deals Pipeline', 
    icon: <Briefcase size={20} />,
    allowedRoles: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER, UserRole.SALES_REP]
  },
  { 
    id: 'companies', 
    label: 'Companies', 
    icon: <Building2 size={20} />,
    allowedRoles: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER, UserRole.SALES_REP]
  },
  { 
    id: 'contacts', 
    label: 'Contacts', 
    icon: <Users size={20} />,
    allowedRoles: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER, UserRole.SALES_REP]
  },
  { 
    id: 'tasks', 
    label: 'Tasks', 
    icon: <CheckSquare size={20} />,
    allowedRoles: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER, UserRole.SALES_REP]
  },
  { 
    id: 'integrations', 
    label: 'Integrations', 
    icon: <Share2 size={20} />,
    allowedRoles: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER]
  },
  { 
    id: 'data-lab', 
    label: 'Data Lab', 
    icon: <Database size={20} />,
    allowedRoles: [UserRole.SUPER_ADMIN, UserRole.ADMIN]
  },
  { 
    id: 'reports', 
    label: 'Reports', 
    icon: <BarChart3 size={20} />,
    allowedRoles: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER]
  },
  { 
    id: 'settings', 
    label: 'Settings', 
    icon: <Settings size={20} />,
    allowedRoles: [UserRole.SUPER_ADMIN, UserRole.ADMIN]
  },
];

export const PIPELINE_STAGES = [
  { id: 'NEW', label: 'New Lead', color: 'bg-blue-100 text-blue-700' },
  { id: 'CONTACTED', label: 'Contacted', color: 'bg-yellow-100 text-yellow-700' },
  { id: 'QUALIFIED', label: 'Qualified', color: 'bg-purple-100 text-purple-700' },
  { id: 'PROPOSAL', label: 'Proposal', color: 'bg-indigo-100 text-indigo-700' },
  { id: 'NEGOTIATION', label: 'Negotiation', color: 'bg-orange-100 text-orange-700' },
  { id: 'CLOSED_WON', label: 'Won', color: 'bg-green-100 text-green-700' },
];

export const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
