import { supabaseClient } from './supabaseClient.js';

export function createTask(title, date) {
  const normalizedTitle = title.trim();
  if (!normalizedTitle || !date) return null;
  return { id: crypto.randomUUID(), title: normalizedTitle, date, completed: false, isImportant: false };
}

export function createTaskRepository(client) {
  const table = () => {
    if (!client) throw new Error('Supabase is not configured.');
    return client.from('tasks');
  };
  const requireOwner = (ownerId) => {
    if (!ownerId) throw new Error('A signed-in account is required.');
  };
  const throwIfError = (error) => {
    if (error) throw error;
  };
  const toRow = (task, ownerId) => ({
    id: task.id,
    user_id: ownerId,
    title: task.title,
    date: task.date,
    completed: task.completed,
    is_important: task.isImportant === true,
  });
  const fromRow = (row) => ({
    id: row.id,
    title: row.title,
    date: row.date,
    completed: row.completed === true,
    isImportant: row.is_important === true,
  });

  return {
    async getAll(ownerId) {
      requireOwner(ownerId);
      const { data, error } = await table()
        .select('id, user_id, title, date, completed, is_important, created_at')
        .eq('user_id', ownerId)
        .order('date', { ascending: true })
        .order('created_at', { ascending: true });
      throwIfError(error);
      return (data || []).map(fromRow);
    },

    async insert(task, ownerId) {
      requireOwner(ownerId);
      const { error } = await table().insert(toRow(task, ownerId));
      throwIfError(error);
    },

    async update(task, ownerId) {
      requireOwner(ownerId);
      const { id, ...values } = toRow(task, ownerId);
      const { data, error } = await table()
        .update(values)
        .eq('id', id)
        .eq('user_id', ownerId)
        .select('id')
        .maybeSingle();
      throwIfError(error);
      if (!data) throw new Error('Task was not found for this account.');
    },

    async remove(id, ownerId) {
      requireOwner(ownerId);
      const { data, error } = await table()
        .delete()
        .eq('id', id)
        .eq('user_id', ownerId)
        .select('id')
        .maybeSingle();
      throwIfError(error);
      if (!data) throw new Error('Task was not found for this account.');
    },
  };
}

export const taskRepository = createTaskRepository(supabaseClient);
