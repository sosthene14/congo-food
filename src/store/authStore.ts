import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  updatedAt: string;
  createdAt: string;
  role: 'customer' | 'restaurant' | 'admin';
  restaurantName: string;
  restaurantHasPromo:boolean;
  restaurantAddress?: string;
  restaurantPosition?: {
    lat: number;
    lng: number;
  };
  restaurantCity?: string;
  restaurantPhoneNumber?: string;
  restaurantImageUrl?: string;
  restaurantDescription?: string;
  restaurantRating?: number;
  restaurantRatingCount?: number;
  restaurantOpeningHoursExceptions?: {
    [key: string]: { start: string; end: string }[];
  };
  restaurantDefaultOpeningHours: {
    [key: string]: { start: string; end: string }[];
  };
  restaurantLogo:string;
  restaurantImage:string;
  isOpen?: boolean;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  updateTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
}

const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      setUser: (user) => set({ user }),
      accessToken: null,
      refreshToken: null,
      setAuth: (user, accessToken, refreshToken) =>
        set({
          user,
          isAuthenticated: true,
          accessToken,
          refreshToken,
        }),
      updateTokens: (accessToken, refreshToken) =>
        set({ accessToken, refreshToken }),
      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
          accessToken: null,
          refreshToken: null,
        });
        // Recharger la page après déconnexion
        // window.location.reload();
      }
    }),
    {
      name: 'auth-storage',
      storage: {
        getItem: (name) => {
          const value = localStorage.getItem(name);
          return value ? JSON.parse(value) : null;
        },
        setItem: (name, value) => localStorage.setItem(name, JSON.stringify(value)),
        removeItem: (name) => localStorage.removeItem(name),
      },
    }
  )
);

export default useAuthStore;