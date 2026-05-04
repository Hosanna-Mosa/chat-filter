import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, Download, Square, Calendar, Youtube, Activity, MessageSquare } from 'lucide-react';
import { jobApi, resultApi } from '../services/api';
import ChatTable from '../components/ChatTable';
import StatusBadge from '../components/StatusBadge';
import { format } from 'date-fns';

const JobDetailPage = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [jobRes, resultsRes] = await Promise.all([
        jobApi.getJobById(jobId),
        resultApi.getResults(jobId)
      ]);
      setJob(jobRes.data.data);
      setMessages(resultsRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!job || job.status !== 'running') return;

    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, [job?.status, fetchData]);

  const handleStop = async () => {
    try {
      await jobApi.stopJob(jobId);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !job) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-500"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-7xl mx-auto px-6 text-center py-20">
        <h2 className="text-2xl font-bold text-slate-400">Job not found</h2>
        <Link to="/" className="text-sky-500 hover:underline mt-4 inline-block">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 pb-20">
      <Link to="/" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-8 group w-fit">
        <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span className="font-medium">Back to Dashboard</span>
      </Link>

      <div className="glass rounded-3xl p-8 mb-12 relative overflow-hidden border-sky-500/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-black">{job.name}</h1>
              <StatusBadge status={job.status} />
            </div>
            
            <div className="flex flex-wrap items-center gap-6 text-slate-400">
              <a href={job.youtubeUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-sky-400 transition-colors">
                <Youtube className="w-4 h-4 text-red-500" />
                <span className="text-sm font-medium">{job.videoId}</span>
              </a>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-sky-500" />
                <span className="text-sm font-medium">Started {format(new Date(job.startedAt), 'MMM d, HH:mm:ss')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-500" />
                <span className="text-sm font-medium">{job.totalFiltered} Prayer Requests Found</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {job.status === 'running' && (
              <button 
                onClick={handleStop}
                className="flex items-center gap-2 bg-rose-600/10 text-rose-400 hover:bg-rose-600 hover:text-white border border-rose-600/30 px-6 py-2.5 rounded-xl font-bold transition-all"
              >
                <Square className="w-4 h-4 fill-current" />
                Stop Session
              </button>
            )}
            
            <a 
              href={jobApi.getExportUrl(job.jobId)}
              className="flex items-center gap-2 bg-emerald-600 text-white hover:bg-emerald-500 px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-emerald-900/20"
            >
              <Download className="w-4 h-4" />
              Export to Excel
            </a>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6">
        <MessageSquare className="text-sky-500 w-6 h-6" />
        <h2 className="text-2xl font-bold">Live Filtered Messages</h2>
      </div>

      <ChatTable messages={messages} />
    </div>
  );
};

export default JobDetailPage;
