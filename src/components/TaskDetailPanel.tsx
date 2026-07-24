import { useEffect, useState } from "react";
import type { Comment, Task, TeamMember } from "../types";
import { Avatar } from "./Avatar";

interface TaskDetailPanelProps {
  task: Task;
  assignee: TeamMember | null;
  comments: Comment[];
  commentsLoading: boolean;
  onClose: () => void;
  onAddComment: (content: string) => Promise<void>;
  onDeleteTask: () => Promise<void>;
}

const PRIORITY_LABEL: Record<Task["priority"], string> = {
  high: "High",
  normal: "Normal",
  low: "Low",
};

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function TaskDetailPanel({
  task,
  assignee,
  comments,
  commentsLoading,
  onClose,
  onAddComment,
  onDeleteTask,
}: TaskDetailPanelProps) {
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  async function handlePost() {
    const content = draft.trim();
    if (!content) return;
    setPosting(true);
    try {
      await onAddComment(content);
      setDraft("");
    } finally {
      setPosting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-up flex h-full w-full max-w-md flex-col border-l border-line bg-surface shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-line-soft px-5 py-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wide text-text-faint">
              {task.status.replace("_", " ")}
            </p>
            <h2 className="mt-1 font-display text-[16px] font-semibold leading-snug text-text-primary">
              {task.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-text-faint transition hover:bg-surface-hover hover:text-text-primary"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {task.description && (
            <p className="mb-4 text-[13px] leading-relaxed text-text-secondary">{task.description}</p>
          )}

          <div className="mb-5 grid grid-cols-2 gap-3 rounded-xl border border-line-soft bg-surface-raised p-3">
            <Field label="Priority" value={PRIORITY_LABEL[task.priority]} />
            <Field label="Due date" value={task.due_date ?? "—"} />
            <Field
              label="Assignee"
              value={
                assignee ? (
                  <span className="flex items-center gap-1.5">
                    <Avatar name={assignee.name} color={assignee.color} /> {assignee.name}
                  </span>
                ) : (
                  "Unassigned"
                )
              }
            />
            <Field label="Created" value={formatTimestamp(task.created_at)} />
          </div>

          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-[12px] font-semibold uppercase tracking-wide text-text-faint">
              Comments
            </h3>
            <span className="font-mono text-[11px] text-text-faint">{comments.length}</span>
          </div>

          <div className="space-y-3">
            {commentsLoading && <p className="text-[12.5px] text-text-faint">Loading comments…</p>}

            {!commentsLoading && comments.length === 0 && (
              <p className="rounded-lg border border-dashed border-line px-3 py-4 text-center text-[12.5px] text-text-faint">
                No comments yet. Start the thread.
              </p>
            )}

            {comments.map((comment) => (
              <div key={comment.id} className="rounded-xl border border-line-soft bg-surface-raised p-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[12px] font-semibold text-text-secondary">
                    Guest
                  </span>
                  <span className="font-mono text-[10.5px] text-text-faint">
                    {formatTimestamp(comment.created_at)}
                  </span>
                </div>
                <p className="mt-1 whitespace-pre-wrap text-[13px] leading-relaxed text-text-primary">
                  {comment.content}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-line-soft px-5 py-4">
          <div className="flex items-end gap-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handlePost();
                }
              }}
              rows={2}
              placeholder="Write a comment…"
              className="w-full resize-none rounded-lg border border-line bg-surface-raised px-3 py-2 text-[13px] text-text-primary placeholder:text-text-faint focus:border-violet focus:outline-none"
            />
            <button
              onClick={handlePost}
              disabled={posting || !draft.trim()}
              className="shrink-0 rounded-lg bg-violet px-3.5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-violet/90 disabled:opacity-50"
            >
              Post
            </button>
          </div>
          <button
            onClick={onDeleteTask}
            className="mt-3 text-[11.5px] font-medium text-text-faint transition hover:text-rose"
          >
            Delete task
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-wide text-text-faint">{label}</p>
      <div className="mt-0.5 text-[13px] font-medium text-text-primary">{value}</div>
    </div>
  );
}
