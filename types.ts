
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  SALES_REP = 'SALES_REP'
}

export enum LeadStatus {
  NEW = 'NEW',
  CONTACTED = 'CONTACTED',
  QUALIFIED = 'QUALIFIED',
  PROPOSAL = 'PROPOSAL',
  NEGOTIATION = 'NEGOTIATION',
  CLOSED_WON = 'CLOSED_WON',
  CLOSED_LOST = 'CLOSED_LOST'
}

export enum LeadSource {
  WEBSITE = 'Website',
  WHATSAPP = 'WhatsApp',
  CALL = 'Call',
  MANUAL = 'Manual',
  REFERRAL = 'Referral'
}

export interface Attachment {
  id: string;
  name: string;
  size: string;
  type: string;
  url: string;
  createdAt: string;
}

export interface Note {
  id: string;
  content: string;
  author: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  type: 'CALL' | 'EMAIL' | 'NOTE' | 'STATUS_CHANGE' | 'SYSTEM' | 'FIELD_UPDATE';
  content: string;
  timestamp: string;
  user: string;
}

export interface CustomFieldDefinition {
  id: string;
  entityType: 'LEAD' | 'COMPANY' | 'CONTACT';
  label: string;
  type: 'TEXT' | 'NUMBER' | 'DATE';
  required: boolean;
}

export interface Company {
  id: string;
  name: string;
  industry?: string;
  website?: string;
  address?: string;
  createdAt: string;
  extraFields?: Record<string, string>;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  source: LeadSource;
  status: LeadStatus;
  assignedTo: string; // User Name
  assignedToId?: string; // Reference to User ID for robust filtering
  value: number;
  createdAt: string;
  isLocked?: boolean;
  convertedAt?: string;
  activities?: Activity[];
  notes?: Note[];
  attachments?: Attachment[];
  extraFields?: Record<string, string>;
  originalLeadId?: string; 
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  designation: string;
  lastContacted: string;
  createdAt: string;
  extraFields?: Record<string, string>;
}

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  status: 'PENDING' | 'COMPLETED';
  relatedTo: string; // Name of Lead/Deal
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  assignedTo: string;
  assignedToId?: string;
  leadId?: string;
  dealId?: string;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  avatar: string;
  isActive?: boolean;
  joinedAt?: string;
  reportsTo?: string; // ID of the manager
}
