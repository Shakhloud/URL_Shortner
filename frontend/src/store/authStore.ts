import { create } from 'zustand';
import Cookies from 'js-cookie';
import { authService, LoginData, RegisterData } from '@/services/authService';

interface User {
  id: number;
  email: string;
  username: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  checkAuth: () => void;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  error: null,

  initialize: async () => {
    const token = Cookies.get('accessToken');
    if (token) {
      try {
        const user = await authService.getCurrentUser();
        set({
          user,
          isAuthenticated: true,
          isInitialized: true,
        });
      } catch {
        Cookies.remove('accessToken');
        Cookies.remove('refreshToken');
        set({ isInitialized: true });
      }
    } else {
      set({ isInitialized: true });
    }
  },

  login: async (data: LoginData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.login(data);
      Cookies.set('accessToken', response.accessToken, { expires: 1 });
      Cookies.set('refreshToken', response.refreshToken, { expires: 7 });
      set({
        user: response.user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Ошибка входа',
        isLoading: false,
      });
      throw error;
    }
  },

  register: async (data: RegisterData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.register(data);
      Cookies.set('accessToken', response.accessToken, { expires: 1 });
      Cookies.set('refreshToken', response.refreshToken, { expires: 7 });
      set({
        user: response.user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Ошибка регистрации',
        isLoading: false,
      });
      throw error;
    }
  },

  logout: () => {
    Cookies.remove('accessToken');
    Cookies.remove('refreshToken');
    set({
      user: null,
      isAuthenticated: false,
      error: null,
    });
  },

  checkAuth: () => {
    const token = Cookies.get('accessToken');
    set({
      isAuthenticated: !!token,
    });
  },
}));
