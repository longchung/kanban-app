import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import type { Task, TeamMember } from "../types";
import { Avatar } from "./Avatar";

const PRIORITY_STYLES: Record<Task["priority"], { bar: string; label: string; text: string }> = {
  high: { bar: "bg-rose", label: "High", text: "text-rose" },
  normal: { bar: "bg-sky", label: "Normal", text: "text-sky" },
  low: { bar: "bg-text-faint", label: "Low", text: "text-text-muted" },
};

function dueMeta(dueDate: string | null): { label: string; className: string } | null {
  if (!dueDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate + "T00:00:00");
  const diffDays = Math.round((due.getTime() - today.getTime()) / 86_400_000);

  const label = due.toLocaleDateString(undefined, { month: "short", day: "numeric" });

  if (diffDays < 0) return { label: `${label} · overdue`, className: "bg-rose-soft text-rose" };
  if (diffDays <= 2) return { label: `${label} · due soon`, className: "bg-amber-soft text-amber" };
  return { label, className: "bg-surface-hover text-text-muted" };
}

interface TaskCardProps {
  task: Task;
  assignee: TeamMember | null;
  commentCount: number;
  onOpen: () => void;
}

export function TaskCard({ task, assignee, commentCount, onOpen }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
  };

  const priority = PRIORITY_STYLES[task.priority];
  const due = dueMeta(task.due_date);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onOpen}
      className={`group relative cursor-grab overflow-hidden rounded-xl border border-line bg-surface-raised pl-3.5 pr-3 py-3 shadow-[0_1px_0_rgba(255,255,255,0.02)] transition hover:border-line-soft hover:bg-surface-hover active:cursor-grabbing ${
        isDragging ? "z-50 opacity-60" : ""
      }`}
    >
      <span className={`absolute left-0 top-0 h-full w-1 ${priority.bar}`} />

      <p className="font-display text-[13.5px] font-semibold leading-snug text-text-primary">
        {task.title}
      </p>

      {task.description && (
        <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-text-muted">
          {task.description}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${priority.text} bg-surface`}>
            {priority.label}
          </span>
          {due && (
            <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${due.className}`}>
              {due.label}
            </span>
          )}
          {commentCount > 0 && (
            <span className="flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 font-mono text-[10px] text-text-muted">
              💬 {commentCount}
            </span>
          )}
        </div>
        {assignee && <Avatar name={assignee.name} color={assignee.color} />}
      </div>
    </div>
  );
}
