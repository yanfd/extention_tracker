import { useEffect, useState } from 'react';
import { CheckCircle2, Circle, ExternalLink, FolderGit2, AlertCircle, RefreshCw } from 'lucide-react';
import './index.css';

interface Issue {
  id: string;
  title: string;
  description: string;
  project: string;
  screenshot_path: string;
  created_at: string;
  status: 'open' | 'done';
}

function App() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchIssues = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('http://localhost:8000/issues');
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      const data = await res.json();
      if (data.code === 200) {
        setIssues(data.data);
      } else {
        console.error("Backend Error:", data);
        setError(`Failed to load issues: ${data.msg || 'Unknown error'}`);
      }
    } catch (err: any) {
      console.error("Fetch Error:", err);
      setError(`Connection Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  const toggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'open' ? 'done' : 'open';

    // Optimistic update
    setIssues(prev => prev.map(issue =>
      issue.id === id ? { ...issue, status: newStatus as 'open' | 'done' } : issue
    ));

    try {
      await fetch(`http://localhost:8000/issues/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
    } catch (err) {
      // Revert on error
      console.error("Failed to update status", err);
      fetchIssues();
    }
  };

  // Group issues by project
  const groupedIssues = issues.reduce((acc, issue) => {
    const project = issue.project || 'Uncategorized';
    if (!acc[project]) acc[project] = [];
    acc[project].push(issue);
    return acc;
  }, {} as Record<string, Issue[]>);

  const getScreenshotUrl = (path: string) => {
    // Hack: Assuming backend serves uploads at /uploads, but currently fastapi default doesn't serve static files yet. 
    // We need to add StaticFiles mount in backend.
    // For now, let's construct it assuming we fix the backend.
    const filename = path.split('/').pop();
    return `http://localhost:8000/uploads/${filename}`;
  };

  return (
    <div className="w-[600px] h-[600px] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans">

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-600 rounded-lg">
            <FolderGit2 className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold">Extension Tracker</h1>
        </div>
        <button
          onClick={fetchIssues}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 space-y-8">
        {error ? (
          <div className="flex flex-col items-center justify-center h-full text-red-500 gap-2">
            <AlertCircle className="w-8 h-8" />
            <p>{error}</p>
            <button onClick={fetchIssues} className="text-sm underline">Try Again</button>
          </div>
        ) : loading && issues.length === 0 ? (
          <div className="text-center text-slate-400 py-10">Loading issues...</div>
        ) : Object.keys(groupedIssues).length === 0 ? (
          <div className="text-center text-slate-400 py-10">
            <p className="mb-2">No issues found.</p>
            <p className="text-sm">Double press 'b' on any page to report one!</p>
          </div>
        ) : (
          Object.entries(groupedIssues).map(([project, projectIssues]) => (
            <div key={project} className="space-y-4">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <h2 className="text-sm font-semibold uppercase tracking-wider">{project}</h2>
                <span className="text-xs bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                  {projectIssues.length}
                </span>
              </div>

              <div className="grid gap-4">
                {projectIssues.map(issue => (
                  <div
                    key={issue.id}
                    className={`group relative bg-white dark:bg-slate-900 rounded-xl border transition-all hover:shadow-md
                      ${issue.status === 'done'
                        ? 'border-slate-200 dark:border-slate-800 opacity-60'
                        : 'border-slate-200 dark:border-slate-800 border-l-4 border-l-indigo-500'
                      }`}
                  >
                    <div className="flex gap-4 p-4">
                      {/* Status Toggle */}
                      <button
                        onClick={() => toggleStatus(issue.id, issue.status)}
                        className={`mt-1 flex-shrink-0 transition-colors ${issue.status === 'done' ? 'text-green-500' : 'text-slate-300 hover:text-indigo-500'
                          }`}
                      >
                        {issue.status === 'done' ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                      </button>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <h3 className={`font-medium truncate ${issue.status === 'done' ? 'line-through text-slate-500' : 'text-slate-900 dark:text-slate-100'}`}>
                            {issue.title}
                          </h3>
                          <span className="text-xs text-slate-400 whitespace-nowrap">
                            {new Date(issue.created_at).toLocaleDateString()}
                          </span>
                        </div>

                        <p className={`mt-1 text-sm ${issue.status === 'done' ? 'text-slate-400' : 'text-slate-600 dark:text-slate-400'} line-clamp-2`}>
                          {issue.description}
                        </p>

                        {/* Screenshot thumbnail */}
                        {issue.screenshot_path && (
                          <div className="mt-3">
                            <a
                              href={getScreenshotUrl(issue.screenshot_path)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-600 font-medium"
                            >
                              <ExternalLink className="w-3 h-3" />
                              View Screenshot
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </main>
    </div>
  );
}

export default App;
