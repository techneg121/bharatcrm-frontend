
import React, { useState } from 'react';
import { 
  Download, Upload, FileJson, FileSpreadsheet, 
  ArrowRight, CheckCircle2, AlertTriangle, RefreshCcw,
  Target, Briefcase, Building2, Users
} from 'lucide-react';

interface DataLabProps {
  onImportLeads: (data: any[]) => void;
  exportData: (type: 'leads' | 'deals' | 'companies' | 'contacts') => void;
}

const DataLab: React.FC<DataLabProps> = ({ onImportLeads, exportData }) => {
  const [importStep, setImportStep] = useState<1 | 2 | 3>(1);
  const [isExporting, setIsExporting] = useState<string | null>(null);

  const handleMockExport = (type: any) => {
    setIsExporting(type);
    setTimeout(() => {
      exportData(type);
      setIsExporting(null);
    }, 800);
  };

  const handleMockImport = () => {
    setImportStep(2);
    setTimeout(() => {
      setImportStep(3);
    }, 1500);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Data Lab</h1>
        <p className="text-sm text-gray-500">Bulk import leads and manage global data exports</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Import Section */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Upload size={18} className="text-indigo-600" /> Bulk Import Leads
            </h3>
            <button className="text-[10px] font-black text-indigo-600 uppercase flex items-center gap-1 hover:underline">
              <Download size={12} /> Download Template
            </button>
          </div>
          
          <div className="p-8 flex-1">
             {importStep === 1 && (
               <div 
                 className="border-2 border-dashed border-gray-200 rounded-2xl p-12 text-center hover:border-indigo-300 transition-all cursor-pointer group"
                 onClick={handleMockImport}
               >
                  <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                     <FileSpreadsheet className="text-indigo-600" size={32} />
                  </div>
                  <p className="text-sm font-bold text-gray-900">Click to upload or drag & drop</p>
                  <p className="text-xs text-gray-400 mt-2">Only .CSV files are supported (Max 5MB)</p>
               </div>
             )}

             {importStep === 2 && (
               <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
                  <p className="text-sm font-bold text-gray-900">Validating Records...</p>
                  <p className="text-xs text-gray-400 mt-2">Checking for duplicates and field mapping</p>
               </div>
             )}

             {importStep === 3 && (
               <div className="space-y-6">
                  <div className="bg-green-50 border border-green-100 p-4 rounded-xl flex items-center gap-3">
                     <CheckCircle2 className="text-green-600" size={20} />
                     <div>
                       <p className="text-sm font-bold text-green-900">Ready to Import</p>
                       <p className="text-xs text-green-700">124 valid leads found. 2 duplicates ignored.</p>
                     </div>
                  </div>
                  <div className="space-y-2">
                     <div className="flex justify-between text-xs font-bold text-gray-500 uppercase px-2">
                        <span>Field Mapping</span>
                        <span>Mapped To</span>
                     </div>
                     <div className="bg-gray-50 p-4 rounded-xl space-y-3">
                        <div className="flex justify-between text-sm"><span className="text-gray-400">full_name</span> <ArrowRight size={14}/> <span className="font-bold">Lead Name</span></div>
                        <div className="flex justify-between text-sm"><span className="text-gray-400">comp_name</span> <ArrowRight size={14}/> <span className="font-bold">Company</span></div>
                        <div className="flex justify-between text-sm"><span className="text-gray-400">email_id</span> <ArrowRight size={14}/> <span className="font-bold">Email</span></div>
                     </div>
                  </div>
                  <button 
                    onClick={() => setImportStep(1)}
                    className="w-full py-3 bg-indigo-600 text-white rounded-xl font-black uppercase tracking-widest text-xs shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
                  >
                    Finalize Bulk Import
                  </button>
               </div>
             )}
          </div>
        </div>

        {/* Export Section */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Download size={18} className="text-indigo-600" /> Export Organization Data
            </h3>
          </div>
          <div className="p-8 space-y-4">
            {[
              { id: 'leads', label: 'All Leads', icon: <Target className="text-indigo-500" /> },
              { id: 'deals', label: 'Active Pipeline', icon: <Briefcase className="text-emerald-500" /> },
              { id: 'companies', label: 'Company Accounts', icon: <Building2 className="text-amber-500" /> },
              { id: 'contacts', label: 'Stakeholder Contacts', icon: <Users className="text-blue-500" /> },
            ].map(item => (
              <div key={item.id} className="p-4 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-between group hover:border-indigo-200 transition-all">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg shadow-sm">{item.icon}</div>
                  <p className="text-sm font-bold text-gray-900">{item.label}</p>
                </div>
                <button 
                  onClick={() => handleMockExport(item.id)}
                  disabled={isExporting === item.id}
                  className="flex items-center gap-2 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                >
                  {isExporting === item.id ? <RefreshCcw size={14} className="animate-spin" /> : <><FileJson size={14} /> Export CSV</>}
                </button>
              </div>
            ))}

            <div className="mt-8 p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
               <div className="flex items-start gap-3">
                  <AlertTriangle className="text-indigo-600 shrink-0 mt-0.5" size={18} />
                  <p className="text-[10px] text-indigo-900 font-medium leading-relaxed">
                    <b>Data Security:</b> All exports are logged in the audit trail. Only users with the <b>ADMIN</b> role can perform global data extractions.
                  </p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataLab;
