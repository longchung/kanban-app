import { useDroppable } from "@dnd-kit/core";
import type { Task, TaskStatus, TeamMember } from "../types";
import { TaskCard } from "./TaskCard";

const ACCENTS: Record<TaskStatus, string> = {
  todo: "bg-text-faint",
  in_progress: "bg-sky",
  in_review: "bg-amber",
  done: "bg-teal",
};

interface ColumnProps {
  status: TaskStatus;
  label: string;
  tasks: Task[];
  membersById: Record<string, TeamMember>;
  commentCounts: Record<string, number>;
  totalTasks: number;
  onOpenTask: (task: Task) => void;
  onAddTask: () => void;
}

export function Column({
  status,
  label,
  tasks,
  membersById,
  commentCounts,
  totalTasks,
  onOpenTask,
  onAddTask,
}: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const share = totalTasks > 0 ? Math.round((tasks.length / totalTasks) * 100) : 0;

  return (
    <div className="flex h-full w-[300px] shrink-0 flex-col">
      <div className="mb-3 px-0.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`h-1.5 w-1.5 rounded-full ${ACCENTS[status]}`} />
            <h2 className="font-display text-[13px] font-semibold uppercase tracking-wide text-text-secondary">
              {label}
            </h2>
            <span className="rounded-full bg-surface-raised px-1.5 py-0.5 font-mono text-[10px] text-text-muted">
              {tasks.length}
            </span>
          </div>
          <button
            onClick={onAddTask}
            className="rounded-md px-1.5 py-0.5 text-sm text-text-faint transition hover:bg-surface-raised hover:text-text-primary"
            aria-label={`Add task to ${label}`}
            title={`Add task to ${label}`}
          >
            +
          </button>
        </div>
        <div className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-surface-raised">
          <div
            className={`h-full rounded-full ${ACCENTS[status]} transition-all duration-500`}
            style={{ width: `${share}%` }}
          />
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={`flex min-h-[120px] flex-1 flex-col gap-2 overflow-y-auto rounded-2xl border p-2 transition-colors ${
          isOver ? "border-violet/50 bg-violet-soft" : "border-transparent"
        }`}
      >
        {tasks.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-line px-4 py-10 text-center">
            <p className="font-display text-[12.5px] font-medium text-text-faint">
              {status === "todo" ? "Nothing queued yet" : "No tasks here"}
            </p>
            <p className="mt-1 text-[11px] text-text-faint">
              {status === "todo" ? "Add a task to get moving" : "Drag a card over to drop it here"}
            </p>
          </div>
        )}

        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            assignee={task.assignee_id ? membersById[task.assignee_id] ?? null : null}
            commentCount={commentCounts[task.id] ?? 0}
            onOpen={() => onOpenTask(task)}
          />
        ))}
      </div>
    </div>
  );
}
