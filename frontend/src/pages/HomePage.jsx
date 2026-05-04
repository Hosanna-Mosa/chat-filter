import React from 'react';
import { useJobs } from '../context/JobContext';
import StartJobForm from '../components/StartJobForm';
import JobCard from '../components/JobCard';
import { Loader2, RefreshCw, Activity, History } from 'lucide-react';

const HomePage = () => {
  const { jobs, loading, startJob, stopJob, refreshJobs } = useJobs();

  const activeJobs = jobs.filter(j => j.status === 'running');
  const pastJobs = jobs.filter(j => j.status !== 'running');

  return (
    <div className="max-w-7xl mx-auto px-6 pb-20">
      <header className="mb-12">
        <h1 className="text-4xl font-black mb-4 tracking-tight">
          YouTube Live Chat <span className="text-sky-500">Prayer Filter</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl leading-relaxed">
          Real-time AI-powered filtering for prayer requests in YouTube Live streams. 
          Powered by Zero-Shot NLI classification for high-accuracy detection without keyword lists.
        </p>
      </header>

      <StartJobForm onStart={startJob} />

      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Activity className="text-emerald-500 w-6 h-6" />
          Active Sessions
        </h2>
        <button 
          onClick={refreshJobs}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {activeJobs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {activeJobs.map(job => (
            <JobCard key={job.jobId} job={job} onStop={stopJob} />
          ))}
        </div>
      ) : (
        <div className="glass rounded-2xl p-12 text-center mb-16 border-dashed border-2 border-slate-800">
          <p className="text-slate-500 font-medium">No active filtering sessions right now.</p>
        </div>
      )}

      <h2 className="text-2xl font-bold flex items-center gap-2 mb-8">
        <History className="text-sky-500 w-6 h-6" />
        Past Sessions
      </h2>

      {pastJobs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pastJobs.map(job => (
            <JobCard key={job.jobId} job={job} onStop={stopJob} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-slate-600 italic">No past sessions found.</p>
        </div>
      )}
    </div>
  );
};

export default HomePage;
