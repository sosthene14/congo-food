import { create } from 'zustand';
import { Dish } from '../types/dish';



// Interface du store
interface AllDishesStore {
  allDishes: Dish[];
  setAllDishes: (restaurants: Dish[]) => void;
}

// Création du store
export const useAllDishStore = create<AllDishesStore>((set) => ({
  allDishes: [],
  setAllDishes: (allDishes) => set({ allDishes }),
}));