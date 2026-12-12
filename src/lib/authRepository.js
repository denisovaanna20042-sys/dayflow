const STORAGE_KEY = 'dayflow.auth';

export const authRepository = {
  get() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return stored && typeof stored.email === 'string'
        ? { email: stored.email, isAuthenticated: stored.isAuthenticated === true }
        : { email: '', isAuthenticated: false };
    } catch {
      return { email: '', isAuthenticated: false };
    }
  },

  save(auth) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  },
};
