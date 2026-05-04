import React from 'react';
import { Play, Square, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const configs = {
    running: {
      color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      icon: <Loader2 className="w-3 h-3 animate-spin" />,
      label: 'RUNNING'
    },
    stopped: {
      color: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      icon: <Square className="w-3 h-3" />,
      label: 'STOPPED'
    },
    done: {
      color: 'bg-sky-500/20 text-sky-400 border-sky-500/30',
      icon: <CheckCircle className="w-3 h-3" />,
      label: 'COMPLETED'
    },
    error: {
      color: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
      icon: <AlertCircle className="w-3 h-3" />,
      label: 'ERROR'
    },
    idle: {
      color: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
      icon: <Play className="w-3 h-3" />,
      label: 'IDLE'
    }
  };

  const config = configs[status] || configs.idle;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.color}`}>
      {config.icon}
      {config.label}
    </span>
  );
};

export default StatusBadge;
