import { create } from 'zustand';

interface Coordinates {
  latitude: number;
  longitude: number;
}

interface LocationStore {
  userLocation: Coordinates | null;
  setUserLocation: (location: Coordinates) => void;
  clearLocation: () => void;
}

export const useLocationStore = create<LocationStore>((set) => ({
  userLocation: null,
  setUserLocation: (location) => set({ userLocation: location }),
  clearLocation: () => set({ userLocation: null }),
}));
