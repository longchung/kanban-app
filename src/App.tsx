import { useEffect, useMemo, useState } from "react";
import { DndContext, type DragEndEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import {
  createComment,
  createTask,
  createTeamMember,
  deleteTask,
  ensureGuestSession,
  fetchComments,
  fetchTasks,
  fetchTeamMembers,
  updateTaskStatus,
} from "./lib/api";
import { supabase } from "./lib/supabase";
import { STATUSES, type Comment, type Task, type TaskPriority, type TeamMember } from "./types";
import { TopBar } from "./components/TopBar";
import { Column } from "./components/Column";
import { NewTaskModal } from "./components/NewTaskModal";
import { TaskDetailPanel } from "./components/TaskDetailPanel";

type LoadState = "loading" | "ready" | "error";

export default function App() {
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({});

  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">("all");

  const [showNewTask, setShowNewTask] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [activeComments, setActiveComments] = useState<Comment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  useEffect(() => {
    bootstrap();
  }, []);

  async function bootstrap() {
    try {
      setLoadState("loading");
      await ensureGuestSession();
      const [taskRows, memberRows] = await Promise.all([fetchTasks(), fetchTeamMembers()]);
      setTasks(taskRows);
      setMembers(memberRows);

      const { data: commentRows, error: commentError } = await supabase
        .from("comments")
        .select("task_id");
      if (commentError) throw commentError;
      const counts: Record<string, number> = {};
      for (const row of commentRows ?? []) {
        counts[row.task_id] = (counts[row.task_id] ?? 0) + 1;
      }
      setCommentCounts(counts);

      setLoadState("ready");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong loading the board.");
      setLoadState("error");
    }
  }

  const membersById = useMemo(
    () => Object.fromEntries(members.map((m) => [m.id, m])),
    [members]
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(search.trim().toLowerCase());
      const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
      return matchesSearch && matchesPriority;
    });
  }, [tasks, search, priorityFilter]);

  const tasksByStatus = useMemo(() => {
    const map: Record<string, Task[]> = { todo: [], in_progress: [], in_review: [], done: [] };
    for (const task of filteredTasks) {
      map[task.status]?.push(task);
    }
    return map;
  }, [filteredTasks]);

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    const taskId = active.id as string;
    const newStatus = over.id as Task["status"];
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;

    const previous = tasks;
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)));
    try {
      await updateTaskStatus(taskId, newStatus);
    } catch (err) {
      setTasks(previous);
      setErrorMessage(err instanceof Error ? err.message : "Could not move that task.");
    }
  }

  async function handleCreateTask(input: {
    title: string;
    description: string | null;
    priority: TaskPriority;
    due_date: string | null;
    assignee_id: string | null;
  }) {
    const userId = await ensureGuestSession();
    const task = await createTask({ ...input, user_id: userId });
    setTasks((prev) => [...prev, task]);
  }

  async function handleCreateMember(name: string): Promise<TeamMember> {
    const userId = await ensureGuestSession();
    const palette = ["#7c6cf6", "#5eb1f6", "#34d399", "#f5a623", "#fb6b6b"];
    const color = palette[members.length % palette.length];
    const member = await createTeamMember({ name, color, user_id: userId });
    setMembers((prev) => [...prev, member]);
    return member;
  }

  const activeTask = tasks.find((t) => t.id === activeTaskId) ?? null;

  async function openTask(task: Task) {
    setActiveTaskId(task.id);
    setCommentsLoading(true);
    try {
      const rows = await fetchComments(task.id);
      setActiveComments(rows);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Could not load comments.");
    } finally {
      setCommentsLoading(false);
    }
  }

  async function handleAddComment(content: string) {
    if (!activeTask) return;
    const userId = await ensureGuestSession();
    const comment = await createComment({ task_id: activeTask.id, content, user_id: userId });
    setActiveComments((prev) => [...prev, comment]);
    setCommentCounts((prev) => ({ ...prev, [activeTask.id]: (prev[activeTask.id] ?? 0) + 1 }));
  }

  async function handleDeleteTask() {
    if (!activeTask) return;
    const id = activeTask.id;
    setActiveTaskId(null);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    try {
      await deleteTask(id);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Could not delete that task.");
      bootstrap();
    }
  }

  if (loadState === "loading") {
    return (
      <div className="flex h-screen items-center justify-center bg-ink">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-violet" />
          <p className="font-mono text-[12px] text-text-faint">Loading the board…</p>
        </div>
      </div>
    );
  }

  if (loadState === "error") {
    return (
      <div className="flex h-screen items-center justify-center bg-ink px-6">
        <div className="max-w-sm rounded-2xl border border-line bg-surface p-6 text-center">
          <p className="font-display text-base font-semibold text-text-primary">
            The board couldn't load
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-text-muted">{errorMessage}</p>
          <p className="mt-2 text-[12px] text-text-faint">
            Check that VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set correctly.
          </p>
          <button
            onClick={bootstrap}
            className="mt-4 rounded-lg bg-violet px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-violet/90"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-ink">
      <TopBar
        tasks={tasks}
        search={search}
        onSearchChange={setSearch}
        priorityFilter={priorityFilter}
        onPriorityFilterChange={setPriorityFilter}
        onNewTask={() => setShowNewTask(true)}
      />

      {errorMessage && (
        <div className="border-b border-rose/30 bg-rose-soft px-6 py-2 text-center text-[12.5px] text-rose">
          {errorMessage}
          <button className="ml-2 underline" onClick={() => setErrorMessage(null)}>
            Dismiss
          </button>
        </div>
      )}

      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <main className="mx-auto flex w-full max-w-[1400px] flex-1 gap-4 overflow-x-auto px-6 py-6">
          {STATUSES.map(({ id, label }) => (
            <Column
              key={id}
              status={id}
              label={label}
              tasks={tasksByStatus[id] ?? []}
              membersById={membersById}
              commentCounts={commentCounts}
              totalTasks={filteredTasks.length}
              onOpenTask={openTask}
              onAddTask={() => setShowNewTask(true)}
            />
          ))}
        </main>
      </DndContext>

      {showNewTask && (
        <NewTaskModal
          members={members}
          onClose={() => setShowNewTask(false)}
          onCreate={handleCreateTask}
          onCreateMember={handleCreateMember}
        />
      )}

      {activeTask && (
        <TaskDetailPanel
          task={activeTask}
          assignee={activeTask.assignee_id ? membersById[activeTask.assignee_id] ?? null : null}
          comments={activeComments}
          commentsLoading={commentsLoading}
          onClose={() => setActiveTaskId(null)}
          onAddComment={handleAddComment}
          onDeleteTask={handleDeleteTask}
        />
      )}
    </div>
  );
}
