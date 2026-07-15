import { create } from 'zustand';

// Interfaces pour les données
export interface City {
  id: string;
  name: string;
  department: string;
  createdAt: string;
  updatedAt: string;
  districts?: District[];
}

export interface District {
  id: string;
  name: string;
  city: string;
  createdAt: string;
  updatedAt: string;
}

export interface DeliveryPrice {
  id: string;
  restaurant: string;
  city: {
    name: string;
  }
  district?: {
    name: string;
  };
  price: number;
  createdAt: string;
  updatedAt: string;
}

// Interface du store
interface CityStore {
  cities: City[];
  districts: District[];
  deliveryPrices: DeliveryPrice[];
  loading: boolean;
  error: string | null;
  setCities: (cities: City[]) => void;
  addCity: (city: City) => void;
  updateCity: (id: string, updatedCity: Partial<City>) => void;
  removeCity: (id: string) => void;
  setDistricts: (districts: District[]) => void;
  addDistrict: (district: District) => void;
  setDeliveryPrices: (deliveryPrices: DeliveryPrice[]) => void;
  addDeliveryPrice: (deliveryPrice: DeliveryPrice) => void;
  removeDeliveryPrice: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

// Création du store
export const useCityStore = create<CityStore>((set) => ({
  cities: [],
  districts: [],
  deliveryPrices: [],
  loading: false,
  error: null,
  setCities: (cities) => set({ cities }),
  addCity: (city) => set((state) => ({
    cities: [...state.cities, city],
  })),
  updateCity: (id, updatedCity) => set((state) => ({
    cities: state.cities.map((city) =>
      city.id === id ? { ...city, ...updatedCity } : city
    ),
  })),
  removeCity: (id) => set((state) => ({
    cities: state.cities.filter((city) => city.id !== id),
    districts: state.districts.filter((district) => district.city !== id),
    deliveryPrices: state.deliveryPrices.filter((price) => price.city !== id),
  })),
  setDistricts: (districts) => set({ districts }),
  addDistrict: (district) => set((state) => ({
    districts: [...state.districts, district],
  })),
  setDeliveryPrices: (deliveryPrices) => set({ deliveryPrices }),
  addDeliveryPrice: (deliveryPrice) => set((state) => ({
    deliveryPrices: [...state.deliveryPrices, deliveryPrice],
  })),
  removeDeliveryPrice: (id) => set((state) => ({
    deliveryPrices: state.deliveryPrices.filter((price) => price.id !== id),
  })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));