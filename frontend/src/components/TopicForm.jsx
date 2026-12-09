import { useState } from "react";
import { FaPaperPlane, FaSpinner, FaLightbulb } from "react-icons/fa";

const SAMPLE_TOPICS = [
  "Impact of Agentic AI on Software Engineering",
  "Quantum Computing Trends in 2026",
  "Sustainable Solid-State Battery Breakthroughs",
];

export default function TopicForm({ onSubmit, isLoading }) {
  const [topic, setTopic] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = topic.trim();
    if (!trimmed || isLoading) return;
    onSubmit(trimmed);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-lg font-semibold text-slate-900 mb-1">
        Research Topic
      </h2>
      <p className="text-sm text-slate-500 mb-4">
        Enter a topic and our multi-agent crew will research, analyze, and write
        a structured report.
      </p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          rows={3}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g., How Multi-Agent AI Systems are transforming enterprise workflows..."
          disabled={isLoading}
          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none disabled:bg-slate-50 disabled:text-slate-500 resize-none"
        />

        <button
          type="submit"
          disabled={isLoading || !topic.trim()}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          {isLoading ? (
            <>
              <FaSpinner className="animate-spin" />
              Running Research Crew...
            </>
          ) : (
            <>
              <FaPaperPlane />
              Generate Research Report
            </>
          )}
        </button>
      </form>

      <div className="mt-4 pt-4 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-2">
          <FaLightbulb className="text-amber-500" />
          Try an example topic:
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_TOPICS.map((sample) => (
            <button
              key={sample}
              type="button"
              disabled={isLoading}
              onClick={() => setTopic(sample)}
              className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
