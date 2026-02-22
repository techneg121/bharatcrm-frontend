
import React from 'react';
import { Contact } from '../types';
import { Search, Plus, MoreHorizontal, Mail, Phone, Building, User, MessageCircle } from 'lucide-react';

interface ContactsBoardProps {
  contacts: Contact[];
  onAdd: () => void;
  onSelectContact: (contact: Contact) => void;
}

const ContactsBoard: React.FC<ContactsBoardProps> = ({ contacts, onAdd, onSelectContact }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contacts</h1>
          <p className="text-sm text-gray-500">Manage all your customer and prospect contacts in one place</p>
        </div>
        <button 
          onClick={onAdd}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all"
        >
          <Plus size={18} /> Add Contact
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all">
          <p className="text-xs font-bold text-gray-400 uppercase mb-1">Total Contacts</p>
          <p className="text-2xl font-black text-gray-900">{contacts.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all">
          <p className="text-xs font-bold text-gray-400 uppercase mb-1">Recent Activity</p>
          <p className="text-2xl font-black text-green-600">{contacts.filter(c => c.lastContacted === 'Just now').length} New</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between">
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder="Search by name, email or company..." className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Company</th>
                <th className="px-6 py-4">Actions</th>
                <th className="px-6 py-4">Added On</th>
                <th className="px-6 py-4 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {contacts.map(contact => (
                <tr 
                  key={contact.id} 
                  onClick={() => onSelectContact(contact)}
                  className="hover:bg-gray-50 group transition-colors cursor-pointer"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center border border-indigo-100">
                        <User size={16} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{contact.name}</p>
                        <p className="text-xs text-gray-500 font-medium">{contact.designation || 'Stakeholder'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                     <div className="flex items-center gap-2 text-sm text-gray-600">
                       <Building size={14} className="text-gray-400" />
                       {contact.company}
                     </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <a 
                        href={`mailto:${contact.email}`} 
                        onClick={(e) => e.stopPropagation()} 
                        className="p-2 bg-white border border-gray-100 text-indigo-500 rounded-lg hover:bg-indigo-50 hover:border-indigo-200 transition-all shadow-sm"
                        title="Send Email"
                      >
                        <Mail size={16} />
                      </a>
                      <a 
                        href={`tel:${contact.phone}`} 
                        onClick={(e) => e.stopPropagation()} 
                        className="p-2 bg-white border border-gray-100 text-green-500 rounded-lg hover:bg-green-50 hover:border-green-200 transition-all shadow-sm"
                        title="Call"
                      >
                        <Phone size={16} />
                      </a>
                      <button 
                        onClick={(e) => e.stopPropagation()} 
                        className="p-2 bg-white border border-gray-100 text-emerald-500 rounded-lg hover:bg-emerald-50 hover:border-emerald-200 transition-all shadow-sm"
                        title="WhatsApp"
                      >
                        <MessageCircle size={16} />
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {contact.createdAt ? new Date(contact.createdAt).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={(e) => e.stopPropagation()} className="p-2 text-gray-400 hover:text-gray-600"><MoreHorizontal size={18} /></button>
                  </td>
                </tr>
              ))}
              {contacts.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-20 text-center text-gray-400 font-medium">No contacts found. Convert a lead to start growing your database.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ContactsBoard;
