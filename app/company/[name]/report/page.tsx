"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function ReportPage() {
  const params = useParams();
  const router = useRouter();
  const companyName = decodeURIComponent(params.name as string);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState("");

  useEffect(() => {
    const fetchReport = async () => {
      const safeName = companyName.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_');
      
      try {
        const res = await fetch(`/api/company/${safeName}/report`);
        if (res.ok) {
          const data = await res.json();
          setReport(data.report_markdown);
        } else {
          const errData = await res.json();
          setError(errData.error || 'Failed to load report');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [companyName]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-300">Loading report...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center max-w-md">
          <p className="text-6xl mb-4">📄</p>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Report Not Found</h1>
          <p className="text-slate-600 dark:text-slate-300 mb-4">{error}</p>
          <button
            onClick={() => router.back()}
            className="px-6 py-3 rounded-full bg-blue-600 text-white font-semibold hover:bg-blue-700"
          >
            Back to Summary
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 z-10">
        <div className="container mx-auto px-4 py-3">
          <button
            onClick={() => router.back()}
            className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            ← Back to Summary
          </button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <article className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8 prose dark:prose-invert max-w-none">
          {/* Simple markdown rendering - in production use react-markdown */}
          {report.split('\n').map((line, i) => {
            if (line.startsWith('# ')) {
              return <h1 key={i} className="text-3xl font-bold text-slate-900 dark:text-white mt-0">{line.slice(2)}</h1>;
            }
            if (line.startsWith('## ')) {
              return <h2 key={i} className="text-2xl font-semibold text-slate-800 dark:text-slate-100 mt-8 mb-4 border-b pb-2">{line.slice(3)}</h2>;
            }
            if (line.startsWith('### ')) {
              return <h3 key={i} className="text-lg font-medium text-slate-700 dark:text-slate-200 mt-4 mb-2">{line.slice(4)}</h3>;
            }
            if (line.startsWith('- ')) {
              return <li key={i} className="text-slate-600 dark:text-slate-300 ml-4">{line.slice(2)}</li>;
            }
            if (line.startsWith('---')) {
              return <hr key={i} className="my-6 border-slate-200 dark:border-slate-700" />;
            }
            if (line.trim() === '') {
              return <br key={i} />;
            }
            return <p key={i} className="text-slate-600 dark:text-slate-300 my-2">{line}</p>;
          })}
        </article>
      </main>
    </div>
  );
}
