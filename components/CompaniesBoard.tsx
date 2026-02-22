
import React from 'react';
import { Company } from '../types';
import { Search, Plus, Building2, ExternalLink, MapPin, Globe } from 'lucide-react';

interface CompaniesBoardProps {
  companies: Company[];
  onAdd: () => void;
  onSelectCompany: (company: Company) => void;
}

const CompaniesBoard: React.FC<CompaniesBoardProps> = ({ companies, onAdd, onSelectCompany }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Companies</h1>
          <p className="text-sm text-gray-500">View and manage accounts associated with your deals</p>
        </div>
        <button 
          onClick={onAdd}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all"
        >
          <Plus size={18} /> Add Company
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-gray-50/50 border-b border-gray-100 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder="Search companies..." className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Company Name</th>
                <th className="px-6 py-4">Industry</th>
                <th className="px-6 py-4">Website</th>
                <th className="px-6 py-4">Added On</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {companies.map(company => (
                <tr 
                  key={company.id} 
                  onClick={() => onSelectCompany(company)}
                  className="hover:bg-gray-50 group transition-colors cursor-pointer"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center">
                        <Building2 size={18} />
                      </div>
                      <p className="text-sm font-bold text-gray-900">{company.name}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {company.industry || 'Technology'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700">
                      <Globe size={14} />
                      <a 
                        href={`https://${company.website || 'example.com'}`} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-xs font-medium underline underline-offset-4"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {company.website || 'website.com'}
                      </a>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(company.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-xs font-bold text-indigo-600 hover:underline">View Details</button>
                  </td>
                </tr>
              ))}
              {companies.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-20 text-center text-gray-400 font-medium">
                    No companies tracked yet. Convert a lead to automatically create one.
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

export default CompaniesBoard;
