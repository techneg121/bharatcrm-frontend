import { Lead, LeadSource, LeadStatus } from '../types';

const sourceMap: Record<string, LeadSource> = {
  website: LeadSource.WEBSITE,
  whatsapp: LeadSource.WHATSAPP,
  call: LeadSource.CALL,
  manual: LeadSource.MANUAL,
  referral: LeadSource.REFERRAL,
};

const statusMap: Record<string, LeadStatus> = {
  NEW: LeadStatus.NEW,
  CONTACTED: LeadStatus.CONTACTED,
  QUALIFIED: LeadStatus.QUALIFIED,
  DISQUALIFIED: LeadStatus.CLOSED_LOST,
};

export function adaptApiLead(apiLead: any): Lead {
  return {
    id: apiLead.id,
    name: apiLead.title,
    email: '',
    phone: '',
    company: 'Unknown',
    source: sourceMap[(apiLead.source || '').toLowerCase()] ?? LeadSource.MANUAL,
    value: 0,
    status: statusMap[apiLead.status] ?? LeadStatus.NEW,
    assignedTo: apiLead.owner?.name ?? 'Unassigned',
    assignedToId: apiLead.ownerId ?? apiLead.owner?.id,
    createdAt: apiLead.createdAt ?? new Date().toISOString(),
    notes: [],
    attachments: [],
    activities: [],
    isLocked: apiLead.status === 'QUALIFIED',
  };
}
