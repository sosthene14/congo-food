import { create } from 'zustand';
import { DeliveryPrice } from './useCitiesStore';


export interface Restaurant {
  id?: string;
  name?: string;
  restaurantName: string;
  customId?:string;
  restaurantAddress: string;
  restaurantPosition?: { lat: number; lng: number };
  restaurantCity?: string;
  restaurantPhoneNumber?: string;
  restaurantImageUrl?: string;
  restauranthasPromo?:boolean;
  restaurantDescription?: string;
  restaurantLogo:string;
  restaurantImage:string;
  
  restaurantDefaultOpeningHours?: {
    monday: { start: string; end: string }[];
    tuesday: { start: string; end: string }[];
    wednesday: { start: string; end: string }[];
    thursday: { start: string; end: string }[];
    friday: { start: string; end: string }[];
    saturday: { start: string; end: string }[];
    sunday: { start: string; end: string }[];
  };
  restaurantRatingCount?: number;
   restaurantOpeningHoursExceptions?: {
    date: string;
    hours: { start: string; end: string }[];
  }[];
  isOpen?: boolean;
}

// Interface du store
interface DishesStore {
  restaurants: Restaurant[];
  setRestaurants: (restaurants: Restaurant[]) => void;
  openDeliveryPrice: DeliveryPrice[];
  setOpenDeliveryPrice: (deliveryPrice: DeliveryPrice[]) => void;
}

// Création du store
export const useRestaurantStore = create<DishesStore>((set) => ({
  restaurants: [],
  openDeliveryPrice: [],
  setOpenDeliveryPrice: (openDeliveryPrice) => set({ openDeliveryPrice }),
  setRestaurants: (restaurants) => set({ restaurants }),
}));