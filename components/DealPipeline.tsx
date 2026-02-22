
import React from 'react';
import { Lead, LeadStatus } from '../types';
import { PIPELINE_STAGES } from '../constants';
import { MoreHorizontal, IndianRupee, TrendingUp, Clock, CheckCircle2, XCircle } from 'lucide-react';

interface DealPipelineProps {
  leads: Lead[];
  onSelectDeal: (deal: Lead) => void;
}

const DealPipeline: React.FC<DealPipelineProps> = ({ leads, onSelectDeal }) => {
  // Only leads that are QUALIFIED or later are considered "Deals"
  const dealStages = PIPELINE_STAGES.filter(s => 
    [LeadStatus.QUALIFIED, LeadStatus.PROPOSAL, LeadStatus.NEGOTIATION, LeadStatus.CLOSED_WON].includes(s.id as LeadStatus)
  );

  return (
    <div className="h-[calc(100vh-180px)] overflow-x-auto overflow-y-hidden">
      <div className="flex gap-4 h-full min-w-max pb-4">
        {dealStages.map((stage) => {
          const stageLeads = leads.filter(l => l.status === stage.id);
          const totalValue = stageLeads.reduce((acc, curr) => acc + curr.value, 0);

          return (
            <div key={stage.id} className="w-80 flex flex-col bg-gray-100/50 rounded-xl p-3 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-gray-700 text-sm uppercase tracking-tight">{stage.label}</h3>
                  <span className="bg-white border border-gray-200 text-gray-600 text-[10px] px-1.5 py-0.5 rounded-md font-bold">
                    {stageLeads.length}
                  </span>
                </div>
                <div className="text-[10px] font-bold text-gray-500 flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-gray-100">
                  <IndianRupee size={10} />
                  {(totalValue / 1000).toFixed(0)}k
                </div>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin scrollbar-thumb-gray-300">
                {stageLeads.map((deal) => (
                  <div 
                    key={deal.id} 
                    onClick={() => onSelectDeal(deal)}
                    className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer group relative overflow-hidden"
                  >
                    {deal.status === LeadStatus.CLOSED_WON && (
                      <div className="absolute top-0 right-0 p-1 bg-green-500 text-white rounded-bl-lg">
                        <CheckCircle2 size={12} />
                      </div>
                    )}
                    <div className="flex justify-between items-start mb-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${stage.color}`}>
                        {deal.company}
                      </span>
                      <button 
                        onClick={(e) => e.stopPropagation()}
                        className="text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100"
                      >
                        <MoreHorizontal size={14} />
                      </button>
                    </div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-1 leading-tight">{deal.name}</h4>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-1 text-gray-900 font-bold text-xs">
                        <IndianRupee size={12} className="text-gray-400" />
                        {deal.value.toLocaleString()}
                      </div>
                      <div className="flex -space-x-2">
                         <div className="w-6 h-6 rounded-full border-2 border-white bg-indigo-500 flex items-center justify-center text-[10px] text-white font-bold">
                           {deal.assignedTo.charAt(0)}
                         </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {stageLeads.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-10 opacity-40">
                    <div className="w-10 h-10 border-2 border-dashed border-gray-400 rounded-full mb-2"></div>
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">No Active Deals</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        
        {/* Special column for Closed Lost deals in Pipeline view */}
        <div className="w-80 flex flex-col bg-red-50/30 rounded-xl p-3 border border-red-100 shadow-sm">
           <div className="flex items-center justify-between mb-3 px-1">
             <h3 className="font-bold text-red-700 text-sm uppercase tracking-tight">Closed Lost</h3>
             <span className="bg-white border border-red-200 text-red-600 text-[10px] px-1.5 py-0.5 rounded-md font-bold">
               {leads.filter(l => l.status === LeadStatus.CLOSED_LOST).length}
             </span>
           </div>
           <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
              {leads.filter(l => l.status === LeadStatus.CLOSED_LOST).map((deal) => (
                <div key={deal.id} onClick={() => onSelectDeal(deal)} className="bg-white/60 p-4 rounded-xl border border-red-100 shadow-sm hover:shadow-md cursor-pointer group grayscale hover:grayscale-0 transition-all">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700">{deal.company}</span>
                    <XCircle size={14} className="text-red-400" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-600">{deal.name}</h4>
                  <div className="mt-2 text-[10px] font-bold text-gray-400">₹{deal.value.toLocaleString()}</div>
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
};

export default DealPipeline;
