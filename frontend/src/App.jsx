import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { JobProvider } from './context/JobContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import JobDetailPage from './pages/JobDetailPage';

function App() {
  return (
    <JobProvider>
      <Router>
        <div className="min-h-screen bg-slate-950 text-slate-50 selection:bg-sky-500/30">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/jobs/:jobId" element={<JobDetailPage />} />
            </Routes>
          </main>
          
          <footer className="mt-20 py-12 border-t border-slate-900 text-center">
            <p className="text-slate-600 text-sm font-medium">
              YouTube Live Chat AI Filter &copy; {new Date().getFullYear()} &bull; Built with React, Node.js & Python
            </p>
          </footer>
        </div>
      </Router>
    </JobProvider>
  );
}

export default App;
