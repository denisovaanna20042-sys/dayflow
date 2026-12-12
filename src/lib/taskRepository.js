const STORAGE_KEY = 'dayflow.tasks';
const accountStorageKey = (email) => `${STORAGE_KEY}.${encodeURIComponent(email.trim().toLowerCase())}`;

export function createTask(title, date) {
  const normalizedTitle = title.trim();
  if (!normalizedTitle || !date) return null;
  return { id: crypto.randomUUID(), title: normalizedTitle, date, completed: false, isImportant: false };
}

export const taskRepository = {
  getAll(email) {
    if (!email) return [];
    try {
      const scopedKey = accountStorageKey(email);
      let raw = localStorage.getItem(scopedKey);
      if (raw === null) {
        // Assign legacy, unscoped tasks to the first account that signs in.
        const legacy = localStorage.getItem(STORAGE_KEY);
        if (legacy !== null) {
          localStorage.setItem(scopedKey, legacy);
          localStorage.removeItem(STORAGE_KEY);
          raw = legacy;
        }
      }
      const stored = JSON.parse(raw || '[]');
      return Array.isArray(stored)
        ? stored.map((task) => ({ ...task, isImportant: task.isImportant === true }))
        : [];
    } catch {
      return [];
    }
  },

  saveAll(tasks, email) {
    if (!email) return;
    localStorage.setItem(accountStorageKey(email), JSON.stringify(tasks));
  },
};
