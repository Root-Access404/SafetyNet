import { useAuth } from "../context/useAuth";

function Dashboard() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 antialiased">

      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

      <header className="relative z-10 border-b border-slate-800/80 bg-slate-900/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
         
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 text-white shadow-md shadow-indigo-500/20">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <span className="font-bold text-lg tracking-tight text-white">
              Safety<span className="text-indigo-400">Net</span>
            </span>
          </div>

          
          <div className="flex items-center gap-4">
            {user && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-300">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-medium text-slate-200">{user.email}</span>
              </div>
            )}

            <button
              onClick={handleLogout}
              className="bg-slate-900 hover:bg-slate-800 border border-slate-700/60 text-slate-200 hover:text-white px-4 py-2 rounded-lg text-xs font-medium transition duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

    
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
      
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Monitor and control your active webhooks and endpoints.
          </p>
        </div>

      
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-lg ring-1 ring-white/5">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Active Webhooks
            </span>
            <div className="mt-2 text-2xl font-bold text-white">0</div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-lg ring-1 ring-white/5">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Events Processed
            </span>
            <div className="mt-2 text-2xl font-bold text-white">0</div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-lg ring-1 ring-white/5">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              System Health
            </span>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-sm font-semibold text-emerald-400">
                100% Operational
              </span>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl ring-1 ring-white/5 p-8 text-center min-h-[300px] flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-xl bg-indigo-950/60 border border-indigo-800/50 flex items-center justify-center text-indigo-400 mb-4">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white">
            No active webhooks configured
          </h3>
          <p className="mt-1 text-sm text-slate-400 max-w-sm">
            Get started by setting up your first webhook endpoint to start capturing events securely.
          </p>
        </div>

      </main>
    </div>
  );
}

export default Dashboard;