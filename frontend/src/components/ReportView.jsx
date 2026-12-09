import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { FaCopy, FaCheck, FaDownload, FaFileAlt } from "react-icons/fa";

export default function ReportView({ report, topic, isLoading }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!report) return;
    await navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!report) return;
    const blob = new Blob([report], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = (topic || "research-report")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    a.href = url;
    a.download = `${slug || "research-report"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col min-h-[540px]">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <FaFileAlt className="text-indigo-600" />
          <h2 className="text-lg font-semibold text-slate-900">
            Research Report
          </h2>
        </div>

        {report && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <FaCheck className="text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <FaCopy />
                  Copy
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <FaDownload />
              Download .md
            </button>
          </div>
        )}
      </div>

      <div className="p-6 flex-1 overflow-y-auto">
        {report ? (
          <article className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-a:text-indigo-600">
            <ReactMarkdown>{report}</ReactMarkdown>
          </article>
        ) : isLoading ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-16">
            <div className="w-12 h-12 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin mb-4" />
            <p className="text-sm font-medium text-slate-700">
              AI agents are collaborating on your report...
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Watch live agent progress on the left panel.
            </p>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center py-16 text-slate-400">
            <FaFileAlt className="text-4xl mb-3 text-slate-300" />
            <p className="text-sm font-medium text-slate-600">
              No report generated yet
            </p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              Submit a research topic to kick off the Researcher, Analyst, and
              Writer agents.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
