
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Legend, Cell, PieChart, Pie
} from 'recharts';
import { Lead, LeadStatus, User, Task } from '../types';
import { COLORS } from '../constants';
import { Users, Target, TrendingUp, CheckSquare } from 'lucide-react';

interface ReportsProps {
  leads: Lead[];
  tasks: Task[];
}

const Reports: React.FC<ReportsProps> = ({ leads, tasks }) => {
  // Performance by User
  const users = Array.from(new Set(leads.map(l => l.assignedTo)));
  
  const userPerformance = users.map(userName => {
    const userLeads = leads.filter(l => l.assignedTo === userName);
    const wonDeals = userLeads.filter(l => l.status === LeadStatus.CLOSED_WON);
    const revenue = wonDeals.reduce((sum, l) => sum + l.value, 0);
    const taskCount = tasks.filter(t => t.assignedTo === userName).length;
    const completedTasks = tasks.filter(t => t.assignedTo === userName && t.status === 'COMPLETED').length;

    return {
      name: userName,
      revenue: revenue,
      deals: wonDeals.length,
      conversionRate: userLeads.length > 0 ? (wonDeals.length / userLeads.length) * 100 : 0,
      taskCompletion: taskCount > 0 ? (completedTasks / taskCount) * 100 : 0
    };
  });

  const revenueByStatus = Object.values(LeadStatus).map(status => ({
    name: status.replace('_', ' '),
    value: leads.filter(l => l.status === status).reduce((sum, l) => sum + l.value, 0)
  })).filter(item => item.value > 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Performance Reports</h1>
          <p className="text-gray-500 text-sm">Detailed breakdown of sales activity and efficiency</p>
        </div>
      </div>

      {/* User Comparison Chart */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
          <TrendingUp size={20} className="text-indigo-600" /> Revenue & Deals by User
        </h3>
        <div className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={userPerformance}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} />
              <YAxis yAxisId="left" axisLine={false} tickLine={false} fontSize={12} />
              <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} fontSize={12} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Legend verticalAlign="top" align="right" />
              <Bar yAxisId="left" dataKey="revenue" fill="#6366f1" name="Revenue (₹)" radius={[4, 4, 0, 0]} barSize={40} />
              <Bar yAxisId="right" dataKey="deals" fill="#10b981" name="Deals Won" radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Task Efficiency */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <CheckSquare size={20} className="text-green-600" /> Task Efficiency by User
          </h3>
          <div className="space-y-6">
            {userPerformance.map(user => (
              <div key={user.name}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold text-gray-700">{user.name}</span>
                  <span className="text-xs font-bold text-indigo-600">{user.taskCompletion.toFixed(0)}% Completion</span>
                </div>
                <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-indigo-600 h-full transition-all duration-1000" 
                    style={{ width: `${user.taskCompletion}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue Pipeline */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Target size={20} className="text-orange-600" /> Pipeline Value Distribution
          </h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={revenueByStatus}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {revenueByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any) => `₹${value.toLocaleString()}`}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend layout="vertical" align="right" verticalAlign="middle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
