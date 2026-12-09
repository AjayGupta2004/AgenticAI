import { useEffect, useRef, useState } from "react";
import { FaBrain } from "react-icons/fa";
import api, { API_BASE_URL } from "./api";
import TopicForm from "./components/TopicForm";
import AgentStatus from "./components/AgentStatus";
import ReportView from "./components/ReportView";

const INITIAL_AGENTS = [
  {
    id: "researcher",
    name: "Senior Researcher",
    role: "Gathers key facts, trends & context",
    status: "pending",
    message: "",
  },
  {
    id: "analyst",
    name: "Data Analyst",
    role: "Synthesizes findings & insights",
    status: "pending",
    message: "",
  },
  {
    id: "writer",
    name: "Report Writer",
    role: "Drafts structured Markdown report",
    status: "pending",
    message: "",
  },
];

export default function App() {
  const [agents, setAgents] = useState(INITIAL_AGENTS);
  const [report, setReport] = useState("");
  const [currentTopic, setCurrentTopic] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("");
  const eventSourceRef = useRef(null);

  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  const handleStartResearch = async (topic) => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    setError("");
    setReport("");
    setCurrentTopic(topic);
    setIsLoading(true);
    setAgents(INITIAL_AGENTS.map((a) => ({ ...a, status: "pending", message: "" })));

    try {
      const res = await api.post("/api/research", { topic });
      const { job_id, mode: executionMode } = res.data;
      setMode(executionMode || "");

      const sse = new EventSource(`${API_BASE_URL}/api/research/${job_id}/stream`);
      eventSourceRef.current = sse;

      sse.addEventListener("agent_update", (event) => {
        const data = JSON.parse(event.data);
        setAgents((prev) =>
          prev.map((agent) =>
            agent.id === data.agent_id
              ? { ...agent, status: data.status, message: data.message || "" }
              : agent
          )
        );
      });

      sse.addEventListener("completed", (event) => {
        const data = JSON.parse(event.data);
        setReport(data.report || "");
        setIsLoading(false);
        sse.close();
      });

      sse.addEventListener("error_event", (event) => {
        const data = JSON.parse(event.data);
        setError(data.message || "An error occurred while generating the report.");
        setIsLoading(false);
        sse.close();
      });

      sse.onerror = () => {
        setIsLoading((loading) => {
          if (loading) {
            setError("Lost connection to the research stream.");
          }
          return false;
        });
        sse.close();
      };
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          "Could not connect to the FastAPI backend. Is it running?"
      );
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <FaBrain className="text-xl" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                AI Research Assistant
              </h1>
              <p className="text-xs text-slate-500">
                FastAPI + Multi-Agent AI + React SSE Workflow
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-6">
            <TopicForm onSubmit={handleStartResearch} isLoading={isLoading} />
            <AgentStatus agents={agents} mode={mode} />
          </div>

          <div className="lg:col-span-8">
            <ReportView
              report={report}
              topic={currentTopic}
              isLoading={isLoading}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
