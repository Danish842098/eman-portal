import { create } from 'zustand';
import { api } from '../lib/api';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: 'client' | 'attorney' | 'paralegal' | 'admin';
  avatarUrl?: string;
}

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,

  login: async (email: string) => {
    const user = await api.post<AuthUser>('/auth/login', { email });
    set({ user });
    return user;
  },

  logout: async () => {
    await api.post('/auth/logout', {});
    set({ user: null });
  },

  checkSession: async () => {
    try {
      const user = await api.get<AuthUser | null>('/auth/me');
      set({ user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },
}));
