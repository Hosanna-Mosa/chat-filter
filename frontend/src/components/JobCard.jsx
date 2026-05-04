import React from 'react';
import { Link } from 'react-router-dom';
import { Square, MessageSquare, Download, ExternalLink, Calendar } from 'lucide-react';
import { jobApi } from '../services/api';
import StatusBadge from './StatusBadge';
import { format } from 'date-fns';

const JobCard = ({ job, onStop }) => {
  return (
    <div className="glass rounded-xl overflow-hidden group hover:border-sky-500/50 transition-all duration-300">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold text-white group-hover:text-sky-400 transition-colors mb-1">
              {job.name}
            </h3>
            <a 
              href={job.youtubeUrl} 
              target="_blank" 
              rel="noreferrer" 
              className="text-xs text-slate-400 hover:text-sky-300 flex items-center gap-1"
            >
              <ExternalLink className="w-3 h-3" />
              {job.videoId}
            </a>
          </div>
          <StatusBadge status={job.status} />
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-800">
            <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Filtered Requests</p>
            <p className="text-2xl font-black text-sky-400">{job.totalFiltered}</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-800">
            <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Started At</p>
            <p className="text-xs text-slate-300 font-medium">
              {format(new Date(job.startedAt), 'HH:mm | MMM d')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link 
            to={`/jobs/${job.jobId}`} 
            className="flex-1 flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white py-2 rounded-lg font-semibold transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            View Live
          </Link>
          
          {job.status === 'running' && (
            <button 
              onClick={() => onStop(job.jobId)}
              className="px-4 py-2 bg-rose-600/20 text-rose-400 hover:bg-rose-600 hover:text-white rounded-lg border border-rose-600/30 transition-all"
              title="Stop Job"
            >
              <Square className="w-4 h-4" />
            </button>
          )}

          {(job.status === 'done' || job.status === 'stopped') && (
            <a 
              href={jobApi.getExportUrl(job.jobId)}
              className="px-4 py-2 bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600 hover:text-white rounded-lg border border-emerald-600/30 transition-all"
              title="Download Excel"
            >
              <Download className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobCard;
