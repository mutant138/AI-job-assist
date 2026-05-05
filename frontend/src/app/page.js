"use client";

import { useState, useEffect } from "react";

export default function Home() {
  const [resume, setResume] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [jobs, setJobs] = useState([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeJob, setActiveJob] = useState(null);
  const [automationStep, setAutomationStep] = useState(0);
  const [automationSteps, setAutomationSteps] = useState([]);
  const [isApplying, setIsApplying] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  // Load default jobs on mount
  useEffect(() => {
    handleSearch("");
  }, []);

  const handleSearch = async (query) => {
    setSearching(true);
    try {
      const response = await fetch(`http://localhost:5001/jobs/search?query=${query}`);
      const data = await response.json();
      setJobs(data);
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setSearching(false);
    }
  };

  const handleAutoApply = async (job) => {
    if (!resume) {
      setError("Please paste your resume in the 'Your Profile' section first.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setActiveJob(job);
    setIsApplying(true);
    setAutomationStep(0);
    setSuccess(false);
    setError("");

    try {
      const response = await fetch("http://localhost:5001/jobs/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: job.id, resume, apply_url: job.apply_url }),
      });
      const data = await response.json();
      setAutomationSteps(data.steps);

      // Simulate the steps with delays for "WOW" factor
      for (let i = 0; i < data.steps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));
        setAutomationStep(i + 1);
      }

      setSuccess(true);
    } catch (err) {
      setError("Automation failed. Please try again.");
    } finally {
      // Keep success message for a bit
      setTimeout(() => {
        if (!error) {
          // setIsApplying(false);
        }
      }, 3000);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-indigo-500/30 overflow-x-hidden">
      {/* Background Decor */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[25%] -left-[10%] w-[50%] h-[50%] bg-indigo-500/10 blur-[120px] rounded-full" />
        <div className="absolute top-[60%] -right-[5%] w-[40%] h-[40%] bg-blue-500/10 blur-[100px] rounded-full" />
      </div>

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="mb-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-400">
                AI Job Assist
              </h1>
              <p className="text-zinc-500 text-sm">Automated Career Growth</p>
            </div>
          </div>

          <div className="flex-1 max-w-md w-full relative">
            <input
              type="text"
              placeholder="Search for your next role..."
              className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl py-3 px-12 focus:border-indigo-500/50 outline-none transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
            />
            <svg className="absolute left-4 top-3.5 w-5 h-5 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <button 
              onClick={() => handleSearch(searchQuery)}
              className="absolute right-2 top-2 bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors"
            >
              Search
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Profile & Tools */}
          <div className="lg:col-span-1 space-y-6">
            <section className="p-6 rounded-3xl bg-zinc-900/40 border border-zinc-800/50 backdrop-blur-md">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <span className="w-1.5 h-5 bg-indigo-500 rounded-full" />
                Your Profile
              </h3>
              <div className="group">
                <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 ml-1">
                  Master Resume
                </label>
                <textarea
                  className="w-full h-80 p-4 rounded-2xl bg-zinc-950/50 border border-zinc-800 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/5 transition-all outline-none resize-none text-sm leading-relaxed"
                  placeholder="Paste your full resume here. AI will use this to tailor applications..."
                  value={resume}
                  onChange={(e) => setResume(e.target.value)}
                />
              </div>
              {error && (
                <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                  {error}
                </div>
              )}
            </section>

            <section className="p-6 rounded-3xl bg-indigo-600/5 border border-indigo-500/10">
              <h4 className="text-indigo-400 font-bold text-sm mb-2">Pro Tip</h4>
              <p className="text-zinc-500 text-xs leading-relaxed">
                Include detailed project descriptions in your master resume to give the AI more context for tailoring.
              </p>
            </section>
          </div>

          {/* Right Column: Job Feed */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-xl font-bold">Recommended Jobs</h2>
              <span className="text-xs text-zinc-500 font-medium">{jobs.length} roles found</span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {searching ? (
                Array(3).fill(0).map((_, i) => (
                  <div key={i} className="h-40 bg-zinc-900/20 animate-pulse rounded-3xl border border-zinc-800/50" />
                ))
              ) : jobs.length > 0 ? (
                jobs.map((job) => (
                  <div key={job.id} className="group p-6 rounded-3xl bg-zinc-900/20 border border-zinc-800/50 hover:border-zinc-700/50 transition-all hover:bg-zinc-900/30">
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors">{job.title}</h3>
                          <span className="px-3 py-1 rounded-full bg-zinc-800 text-zinc-400 text-[10px] font-bold uppercase tracking-wider">{job.salary}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-zinc-400 mb-4">
                          <span className="font-semibold text-zinc-300">{job.company}</span>
                          <span className="text-zinc-700">•</span>
                          <span>{job.location}</span>
                        </div>
                        <p className="text-zinc-500 text-sm line-clamp-2 leading-relaxed mb-4">
                          {job.description}
                        </p>
                        <div className="flex flex-wrap gap-2 mb-6">
                          {job.tags?.slice(0, 4).map((tag, i) => (
                            <span key={i} className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase tracking-wider border border-indigo-500/10">
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => handleAutoApply(job)}
                            className="px-6 py-2.5 rounded-xl bg-white text-zinc-950 font-bold text-sm hover:bg-zinc-200 transition-all flex items-center gap-2"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            Tailor & Apply
                          </button>
                          <button className="px-6 py-2.5 rounded-xl bg-zinc-800 text-zinc-300 font-bold text-sm hover:bg-zinc-700 transition-all">
                            View Details
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-20 text-zinc-600">
                  No jobs found matching your search.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Automation Overlay */}
        {isApplying && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in">
            <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-8 shadow-2xl shadow-indigo-500/10">
              <div className="text-center mb-8">
                <div className="relative inline-flex mb-6">
                  <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center relative z-10">
                    {success ? (
                      <svg className="w-10 h-10 text-white animate-in zoom-in" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <div className="w-8 h-8 border-4 border-white/20 border-t-white rounded-full animate-spin" />
                    )}
                  </div>
                  <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full animate-pulse" />
                </div>
                <h2 className="text-2xl font-bold mb-2">
                  {success ? "Application Sent!" : "AI is Working..."}
                </h2>
                <p className="text-zinc-500 text-sm">
                  {success 
                    ? `Successfully applied for ${activeJob?.title} at ${activeJob?.company}`
                    : `Tailoring your profile for ${activeJob?.title}`
                  }
                </p>
              </div>

              <div className="space-y-4 mb-8">
                {automationSteps.map((step, i) => (
                  <div key={i} className={`flex items-center gap-4 transition-all duration-500 ${i > automationStep ? 'opacity-20' : 'opacity-100'}`}>
                    <div className={`w-2 h-2 rounded-full ${i < automationStep ? 'bg-green-500' : i === automationStep ? 'bg-indigo-500 animate-ping' : 'bg-zinc-700'}`} />
                    <span className={`text-sm ${i === automationStep ? 'text-white font-medium' : 'text-zinc-500'}`}>
                      {step}
                    </span>
                  </div>
                ))}
              </div>

              {success && (
                <button 
                  onClick={() => setIsApplying(false)}
                  className="w-full py-4 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold transition-all"
                >
                  Close & View More Jobs
                </button>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-20 py-8 border-t border-zinc-900 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-zinc-600 text-xs">
            © 2026 AI Job Assist. Your career, automated.
          </p>
          <div className="flex gap-6 text-zinc-500 text-xs">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Support</a>
          </div>
        </footer>
      </main>
    </div>
  );
}
