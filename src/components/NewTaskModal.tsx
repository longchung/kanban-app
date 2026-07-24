import { useState } from "react";
import type { TaskPriority, TeamMember } from "../types";

interface NewTaskModalProps {
  members: TeamMember[];
  onClose: () => void;
  onCreate: (input: {
    title: string;
    description: string | null;
    priority: TaskPriority;
    due_date: string | null;
    assignee_id: string | null;
  }) => Promise<void>;
  onCreateMember: (name: string) => Promise<TeamMember>;
}

export function NewTaskModal({ members, onClose, onCreate, onCreateMember }: NewTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("normal");
  const [dueDate, setDueDate] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [newMemberName, setNewMemberName] = useState("");
  const [showAddMember, setShowAddMember] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Give the task a title.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onCreate({
        title: title.trim(),
        description: description.trim() || null,
        priority,
        due_date: dueDate || null,
        assignee_id: assigneeId || null,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the task.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAddMember() {
    if (!newMemberName.trim()) return;
    const member = await onCreateMember(newMemberName.trim());
    setAssigneeId(member.id);
    setNewMemberName("");
    setShowAddMember(false);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="animate-pop-in w-full max-w-md rounded-2xl border border-line bg-surface p-5 shadow-2xl"
      >
        <h2 className="font-display text-base font-semibold text-text-primary">New task</h2>
        <p className="mt-0.5 text-[12.5px] text-text-muted">Add it to the To Do column.</p>

        <div className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-text-faint">
              Title
            </label>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Fix jump input buffer on mobile"
              className="w-full rounded-lg border border-line bg-surface-raised px-3 py-2 text-[13.5px] text-text-primary placeholder:text-text-faint focus:border-violet focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-text-faint">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Optional detail…"
              className="w-full resize-none rounded-lg border border-line bg-surface-raised px-3 py-2 text-[13px] text-text-primary placeholder:text-text-faint focus:border-violet focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-text-faint">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full rounded-lg border border-line bg-surface-raised px-3 py-2 text-[13px] text-text-primary focus:border-violet focus:outline-none"
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-text-faint">
                Due date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-lg border border-line bg-surface-raised px-3 py-2 text-[13px] text-text-primary focus:border-violet focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-text-faint">
              Assignee
            </label>
            {!showAddMember ? (
              <div className="flex gap-2">
                <select
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                  className="w-full rounded-lg border border-line bg-surface-raised px-3 py-2 text-[13px] text-text-primary focus:border-violet focus:outline-none"
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowAddMember(true)}
                  className="shrink-0 rounded-lg border border-line px-2.5 text-[12px] text-text-secondary transition hover:bg-surface-hover"
                >
                  + Member
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  autoFocus
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  placeholder="Teammate name"
                  className="w-full rounded-lg border border-line bg-surface-raised px-3 py-2 text-[13px] text-text-primary placeholder:text-text-faint focus:border-violet focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddMember}
                  className="shrink-0 rounded-lg bg-violet px-3 text-[12px] font-medium text-white transition hover:bg-violet/90"
                >
                  Add
                </button>
              </div>
            )}
          </div>
        </div>

        {error && <p className="mt-3 text-[12.5px] text-rose">{error}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3.5 py-2 text-[13px] font-medium text-text-secondary transition hover:bg-surface-hover"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-violet px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-violet/90 disabled:opacity-60"
          >
            {saving ? "Creating…" : "Create task"}
          </button>
        </div>
      </form>
    </div>
  );
}
