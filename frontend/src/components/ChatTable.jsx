import React from 'react';
import { format } from 'date-fns';
import { User, MessageCircle, BarChart3, Clock } from 'lucide-react';

const ChatTable = ({ messages }) => {
  if (messages.length === 0) {
    return (
      <div className="glass rounded-xl p-12 text-center border-dashed border-2 border-slate-800">
        <MessageCircle className="w-12 h-12 text-slate-700 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-slate-500">No prayer requests detected yet</h3>
        <p className="text-slate-600 mt-2">Waiting for new messages from the live stream...</p>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl overflow-hidden border-slate-800">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/80 border-b border-slate-800">
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  <User size={14} className="text-sky-400" />
                  Username
                </div>
              </th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  <MessageCircle size={14} className="text-sky-400" />
                  Message
                </div>
              </th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider w-32 text-center">
                <div className="flex items-center justify-center gap-2">
                  <BarChart3 size={14} className="text-sky-400" />
                  Confidence
                </div>
              </th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider w-32 text-center">
                <div className="flex items-center justify-center gap-2">
                  <Clock size={14} className="text-sky-400" />
                  Time
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {messages.map((msg, idx) => (
              <tr 
                key={msg._id || idx} 
                className="hover:bg-sky-500/5 transition-colors group animate-in fade-in slide-in-from-top-2 duration-500"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-indigo-500 flex items-center justify-center text-xs font-bold text-white shadow-lg">
                      {msg.username.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-semibold text-slate-200 group-hover:text-white">{msg.username}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-slate-300 leading-relaxed max-w-2xl">{msg.message}</p>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className={`inline-block px-2 py-1 rounded text-[10px] font-black ${
                    msg.confidence > 0.8 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-sky-500/10 text-sky-400'
                  }`}>
                    {(msg.confidence * 100).toFixed(0)}%
                  </span>
                </td>
                <td className="px-6 py-4 text-center text-slate-500 text-sm font-medium">
                  {format(new Date(msg.timestamp), 'HH:mm:ss')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ChatTable;
