import {
  FaCheckCircle,
  FaSpinner,
  FaClock,
  FaExclamationTriangle,
  FaRobot,
} from "react-icons/fa";

const STATUS_STYLES = {
  pending: {
    icon: FaClock,
    badge: "bg-slate-100 text-slate-600",
    ring: "border-slate-200 bg-slate-50/50",
    iconClass: "text-slate-400",
    label: "Waiting",
  },
  running: {
    icon: FaSpinner,
    badge: "bg-indigo-100 text-indigo-700",
    ring: "border-indigo-300 bg-indigo-50/50",
    iconClass: "text-indigo-600 animate-spin",
    label: "In Progress",
  },
  completed: {
    icon: FaCheckCircle,
    badge: "bg-emerald-100 text-emerald-700",
    ring: "border-emerald-200 bg-emerald-50/40",
    iconClass: "text-emerald-600",
    label: "Completed",
  },
  error: {
    icon: FaExclamationTriangle,
    badge: "bg-rose-100 text-rose-700",
    ring: "border-rose-200 bg-rose-50/40",
    iconClass: "text-rose-600",
    label: "Error",
  },
};

export default function AgentStatus({ agents, mode }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FaRobot className="text-indigo-600 text-lg" />
          <h2 className="text-lg font-semibold text-slate-900">
            Agent Progress
          </h2>
        </div>
        {mode && (
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {mode}
          </span>
        )}
      </div>

      <div className="space-y-3">
        {agents.map((agent) => {
          const style = STATUS_STYLES[agent.status] || STATUS_STYLES.pending;
          const Icon = style.icon;

          return (
            <div
              key={agent.id}
              className={`rounded-xl border p-3.5 transition-all ${style.ring}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`shrink-0 ${style.iconClass}`} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {agent.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {agent.role}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 text-xs font-medium px-2.5 py-0.5 rounded-full ${style.badge}`}
                >
                  {style.label}
                </span>
              </div>
              {agent.message && (
                <p className="mt-2 text-xs text-slate-600 pl-6">
                  {agent.message}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
