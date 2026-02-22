
import React from 'react';
import { Company, Lead, LeadStatus, CustomFieldDefinition } from '../types';
import { ArrowLeft, Building2, Globe, MapPin, Briefcase, Calendar, IndianRupee, Hash } from 'lucide-react';

interface CompanyDetailProps {
  company: Company;
  leads: Lead[];
  onBack: () => void;
  customFields?: CustomFieldDefinition[];
}

const CompanyDetail: React.FC<CompanyDetailProps> = ({ company, leads, onBack, customFields = [] }) => {
  // Find deals associated with this company
  const relatedDeals = leads.filter(l => 
    l.company.trim().toLowerCase() === company.name.trim().toLowerCase()
  );

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{company.name}</h1>
          <p className="text-sm text-gray-500">{company.industry || 'Technology'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Company Profile</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Globe size={16} className="text-gray-400" />
                <a href={`https://${company.website}`} target="_blank" className="text-sm text-indigo-600 hover:underline">{company.website || 'N/A'}</a>
              </div>
              <div className="flex items-center gap-3">
                <MapPin size={16} className="text-gray-400" />
                <p className="text-sm text-gray-700">{company.address || 'Address not provided'}</p>
              </div>
              <div className="flex items-center gap-3">
                <Calendar size={16} className="text-gray-400" />
                <p className="text-sm text-gray-700">Client since {new Date(company.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Extra Fields */}
          {(customFields.length > 0 || (company.extraFields && Object.keys(company.extraFields).length > 0)) && (
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Account Attributes</h3>
              <div className="space-y-4">
                {customFields.map(field => (
                  <div key={field.id} className="flex items-center gap-3">
                    <div className="p-2 bg-gray-50 text-gray-400 rounded-lg"><Hash size={16} /></div>
                    <div>
                      <p className="text-xs text-gray-400">{field.label}</p>
                      <p className="text-sm font-bold text-gray-900">{company.extraFields?.[field.id] || '--'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="md:col-span-2 space-y-4">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm min-h-[400px]">
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6">Active & Past Deals</h3>
            
            <div className="space-y-3">
              {relatedDeals.map(deal => (
                <div key={deal.id} className="p-4 border border-gray-100 rounded-xl bg-gray-50/30 hover:bg-gray-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white border border-gray-200 rounded-lg flex items-center justify-center text-indigo-600 font-bold">
                      {deal.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">{deal.name}</p>
                      <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold mt-0.5">
                        Added: {new Date(deal.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-6">
                    <div className="text-right">
                      <p className="text-xs font-black text-gray-900 flex items-center gap-1 justify-end">
                        <IndianRupee size={12} className="text-gray-400" />
                        {deal.value.toLocaleString()}
                      </p>
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest inline-block mt-1 ${
                        deal.status === LeadStatus.CLOSED_WON ? 'bg-green-100 text-green-700 border border-green-200' :
                        deal.status === LeadStatus.CLOSED_LOST ? 'bg-red-100 text-red-700 border border-red-200' :
                        'bg-indigo-100 text-indigo-700 border border-indigo-200'
                      }`}>
                        {deal.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              
              {relatedDeals.length === 0 && (
                <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                  <Briefcase size={32} className="opacity-20 mb-2" />
                  <p className="text-xs font-bold uppercase tracking-widest">No active deals found</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyDetail;
