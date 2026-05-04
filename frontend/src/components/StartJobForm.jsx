import React, { useState } from 'react';
import { Play, Link2, Type, Loader2 } from 'lucide-react';

const StartJobForm = ({ onStart }) => {
  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!url || !name) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await onStart(url, name);
      setUrl('');
      setName('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass rounded-2xl p-8 mb-12 relative overflow-hidden border-sky-500/20">
      <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
        <Play size={120} />
      </div>
      
      <div className="relative z-10">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center">
            <Play className="w-4 h-4 text-white fill-current" />
          </span>
          Start New Filtering Session
        </h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2 ml-1">YouTube Live URL</label>
            <div className="relative">
              <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
              <input 
                type="text" 
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-sky-500 transition-colors"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2 ml-1">Session Name</label>
            <div className="relative">
              <Type className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sunday Morning Service"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-sky-500 transition-colors"
              />
            </div>
          </div>

          <div className="flex items-end">
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-sky-600 hover:bg-sky-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg shadow-sky-900/20 flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Start Filtering
                </>
              )}
            </button>
          </div>
        </form>
        
        {error && <p className="mt-4 text-rose-400 text-sm font-medium flex items-center gap-1">
          <span className="w-1 h-1 rounded-full bg-rose-400" />
          {error}
        </p>}
      </div>
    </div>
  );
};

export default StartJobForm;
