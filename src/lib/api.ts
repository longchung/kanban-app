import { supabase } from "./supabase";
import type { Comment, Task, TaskPriority, TaskStatus, TeamMember } from "../types";

/** Ensures a guest (anonymous) Supabase auth session exists and returns the user id. */
export async function ensureGuestSession(): Promise<string> {
  const { data: sessionData } = await supabase.auth.getSession();
  if (sessionData.session?.user) {
    return sessionData.session.user.id;
  }

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error || !data.user) {
    throw new Error(error?.message ?? "Could not start a guest session.");
  }
  return data.user.id;
}

export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data as Task[];
}

export async function createTask(input: {
  title: string;
  description?: string | null;
  priority?: TaskPriority;
  due_date?: string | null;
  assignee_id?: string | null;
  user_id: string;
}): Promise<Task> {
  const { data, error } = await supabase
    .from("tasks")
    .insert({
      title: input.title,
      description: input.description ?? null,
      priority: input.priority ?? "normal",
      due_date: input.due_date ?? null,
      assignee_id: input.assignee_id ?? null,
      user_id: input.user_id,
      status: "todo",
    })
    .select()
    .single();
  if (error) throw error;
  return data as Task;
}

export async function updateTaskStatus(id: string, status: TaskStatus): Promise<Task> {
  const { data, error } = await supabase
    .from("tasks")
    .update({ status })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Task;
}

export async function updateTask(
  id: string,
  patch: Partial<Pick<Task, "title" | "description" | "priority" | "due_date" | "assignee_id">>
): Promise<Task> {
  const { data, error } = await supabase.from("tasks").update(patch).eq("id", id).select().single();
  if (error) throw error;
  return data as Task;
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchTeamMembers(): Promise<TeamMember[]> {
  const { data, error } = await supabase
    .from("team_members")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data as TeamMember[];
}

export async function createTeamMember(input: {
  name: string;
  color: string;
  user_id: string;
}): Promise<TeamMember> {
  const { data, error } = await supabase.from("team_members").insert(input).select().single();
  if (error) throw error;
  return data as TeamMember;
}

export async function fetchComments(taskId: string): Promise<Comment[]> {
  const { data, error } = await supabase
    .from("comments")
    .select("*")
    .eq("task_id", taskId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data as Comment[];
}

export async function createComment(input: {
  task_id: string;
  content: string;
  user_id: string;
}): Promise<Comment> {
  const { data, error } = await supabase.from("comments").insert(input).select().single();
  if (error) throw error;
  return data as Comment;
}
