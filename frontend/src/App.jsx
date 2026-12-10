import { useState } from "react";
import api, { API_BASE_URL } from "./api";
import TopicForm from "./components/TopicForm";
import AgentStatus from "./components/AgentStatus";
import ReportView from "./components/ReportView";

const INITIAL_AGENTS = [
  { id: "researcher", name: "1. Researcher Agent", status: "pending" },
  { id: "analyst", name: "2. Analyst Agent", status: "pending" },
  { id: "writer", name: "3. Writer Agent", status: "pending" },
];

export default function App() {
  const [agents, setAgents] = useState(INITIAL_AGENTS);
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const startResearch = async (topic) => {
    setLoading(true);
    setReport("");
    setError("");
    setAgents(INITIAL_AGENTS);

    try {
      const { data } = await api.post("/api/research", { topic });
      const sse = new EventSource(`${API_BASE_URL}/api/research/${data.job_id}/stream`);

      sse.addEventListener("agent_update", (e) => {
        const update = JSON.parse(e.data);
        setAgents((prev) =>
          prev.map((a) => (a.id === update.id ? { ...a, status: update.status } : a))
        );
      });

      sse.addEventListener("completed", (e) => {
        setReport(JSON.parse(e.data).report);
        setLoading(false);
        sse.close();
      });

      sse.addEventListener("error_event", (e) => {
        const payload = JSON.parse(e.data);
        setError(payload.message || "Research failed. Check the backend logs.");
        setLoading(false);
        sse.close();
      });

      sse.onerror = () => {
        setError("Lost connection to the backend while generating the report.");
        setLoading(false);
        sse.close();
      };
    } catch (e) {
      const detail = e.response?.data?.detail;
      setError(typeof detail === "string" ? detail : e.message || "Could not start research.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-slate-900">AI Research Assistant</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-6">
            <TopicForm onSubmit={startResearch} loading={loading} />
            <AgentStatus agents={agents} />
          </div>
          <div className="md:col-span-2">
            <ReportView report={report} loading={loading} />
            {error && (
              <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
