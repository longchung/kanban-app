import type { Task, TaskPriority } from "../types";

interface TopBarProps {
  tasks: Task[];
  search: string;
  onSearchChange: (value: string) => void;
  priorityFilter: TaskPriority | "all";
  onPriorityFilterChange: (value: TaskPriority | "all") => void;
  onNewTask: () => void;
}

export function TopBar({
  tasks,
  search,
  onSearchChange,
  priorityFilter,
  onPriorityFilterChange,
  onNewTask,
}: TopBarProps) {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "done").length;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const overdue = tasks.filter(
    (t) => t.due_date && t.status !== "done" && new Date(t.due_date + "T00:00:00") < today
  ).length;

  return (
    <header className="border-b border-line-soft bg-ink/80 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-text-faint">
            Next Play Games
          </p>
          <h1 className="font-display text-xl font-semibold tracking-tight text-text-primary">
            Production Board
          </h1>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] text-text-muted">
          <Stat label="tasks" value={total} />
          <Divider />
          <Stat label="done" value={done} accent="text-teal" />
          <Divider />
          <Stat label="overdue" value={overdue} accent={overdue > 0 ? "text-rose" : undefined} />
        </div>

        <div className="flex flex-1 items-center gap-2 sm:flex-none sm:justify-end">
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-faint">
              ⌕
            </span>
            <input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tasks…"
              className="w-full min-w-[160px] rounded-lg border border-line bg-surface py-2 pl-8 pr-3 text-[13px] text-text-primary placeholder:text-text-faint focus:border-violet focus:outline-none sm:w-52"
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => onPriorityFilterChange(e.target.value as TaskPriority | "all")}
            className="rounded-lg border border-line bg-surface px-2.5 py-2 text-[13px] text-text-secondary focus:border-violet focus:outline-none"
          >
            <option value="all">All priority</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>

          <button
            onClick={onNewTask}
            className="whitespace-nowrap rounded-lg bg-violet px-4 py-2 font-display text-[13px] font-semibold text-white shadow-[0_1px_0_rgba(255,255,255,0.15)_inset] transition hover:bg-violet/90 active:scale-[0.98]"
          >
            + New task
          </button>
        </div>
      </div>
    </header>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: string }) {
  return (
    <span className="flex items-baseline gap-1">
      <span className={`text-[13px] font-semibold ${accent ?? "text-text-secondary"}`}>{value}</span>
      <span>{label}</span>
    </span>
  );
}

function Divider() {
  return <span className="h-3 w-px bg-line" />;
}
