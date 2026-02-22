
import React from 'react';
import { Task } from '../types';
import { Plus, CheckCircle2, Clock, Calendar, User, ListTodo, Edit3 } from 'lucide-react';

interface TasksBoardProps {
  tasks: Task[];
  onAdd: () => void;
  onEdit: (task: Task) => void;
}

const TasksBoard: React.FC<TasksBoardProps> = ({ tasks, onAdd, onEdit }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Task Center</h1>
          <p className="text-sm text-gray-500">Track your follow-ups and daily sales activities</p>
        </div>
        <button 
          onClick={onAdd}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
        >
          <Plus size={18} /> New Task
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {(['PENDING', 'COMPLETED'] as const).map(status => (
          <div key={status} className="space-y-4">
            <h3 className={`text-xs font-black uppercase tracking-widest flex items-center gap-2 px-2 ${status === 'PENDING' ? 'text-amber-600' : 'text-green-600'}`}>
              {status === 'PENDING' ? <Clock size={16} /> : <CheckCircle2 size={16} />}
              {status} ({tasks.filter(t => t.status === status).length})
            </h3>
            <div className="space-y-3">
              {tasks.filter(t => t.status === status).map(task => (
                <div key={task.id} className={`bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all group cursor-pointer ${status === 'COMPLETED' ? 'opacity-60 grayscale-[0.5]' : ''}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-2">
                       <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${
                          task.priority === 'HIGH' ? 'bg-red-500' :
                          task.priority === 'MEDIUM' ? 'bg-orange-500' : 'bg-blue-500'
                       }`} />
                       <h4 className={`text-sm font-bold leading-tight ${status === 'COMPLETED' ? 'text-gray-400 line-through' : 'text-gray-900'}`}>{task.title}</h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={(e) => { e.stopPropagation(); onEdit(task); }}
                        className="p-1 text-gray-400 hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Edit3 size={14} />
                      </button>
                      <span className={`text-[10px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter shrink-0 ml-2 ${
                        task.priority === 'HIGH' ? 'bg-red-50 text-red-600' :
                        task.priority === 'MEDIUM' ? 'bg-orange-50 text-orange-600' :
                        'bg-blue-50 text-blue-600'
                      }`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-6 pt-3 border-t border-gray-50">
                    <div className="flex items-center gap-2">
                       <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500">
                         {task.assignedTo ? task.assignedTo.charAt(0) : <User size={10}/>}
                       </div>
                       <p className="text-[10px] font-bold text-gray-400 truncate max-w-[80px]">{task.relatedTo}</p>
                    </div>
                    <p className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                      <Calendar size={12}/> {task.dueDate}
                    </p>
                  </div>
                </div>
              ))}
              {tasks.filter(t => t.status === status).length === 0 && (
                <div className="py-12 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-300">
                   <ListTodo size={24} className="mb-2 opacity-30" />
                   <p className="text-[10px] font-bold uppercase tracking-widest">No Tasks</p>
                </div>
              )}
            </div>
          </div>
        ))}
        
        {/* Quick Insights Column for Managers */}
        <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100/50 h-fit">
           <h3 className="text-xs font-black text-indigo-900 uppercase tracking-widest mb-4">Focus Areas</h3>
           <div className="space-y-4">
              <div className="bg-white p-3 rounded-xl border border-indigo-100 shadow-sm">
                 <p className="text-[10px] font-bold text-gray-400 uppercase">Overdue Follow-ups</p>
                 <p className="text-xl font-black text-red-500">0</p>
              </div>
              <div className="bg-white p-3 rounded-xl border border-indigo-100 shadow-sm">
                 <p className="text-[10px] font-bold text-gray-400 uppercase">Avg Completion Time</p>
                 <p className="text-xl font-black text-indigo-600">4.2 Hrs</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default TasksBoard;
