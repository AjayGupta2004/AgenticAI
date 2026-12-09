import { useState } from "react";
import { FaPaperPlane } from "react-icons/fa";

export default function TopicForm({ onSubmit, loading }) {
  const [topic, setTopic] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!topic.trim() || loading) return;
    onSubmit(topic.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
      <h2 className="font-semibold text-slate-900">Research Topic</h2>
      <input
        type="text"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="e.g., Agentic AI in Healthcare"
        disabled={loading}
        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
      <button
        type="submit"
        disabled={loading || !topic.trim()}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
      >
        <FaPaperPlane />
        {loading ? "Running Agents..." : "Generate Report"}
      </button>
    </form>
  );
}
