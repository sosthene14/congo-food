import { create } from 'zustand';
import api from '../services/api';
import type { Dish } from '../types/dish';
import { toast } from 'react-toastify';

interface DishState {
    dishes: Dish[];
    loading: boolean;
    error: string | null;
    fetchDishes: () => Promise<void>;
    fetchDish: (id: string) => Promise<Dish>;
    createDish: (dish: Omit<Dish, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
    updateDish: (id: string, dish: Partial<Dish>) => Promise<void>;
    deleteDish: (id: string) => Promise<void>;
    setDishes: (dishes: Dish[]) => void;
}

export const useDishStore = create<DishState>((set) => ({
    dishes: [],
    loading: false,
    error: null,

    setDishes: (dishes: Dish[]) => set({ dishes }),
    fetchDishes: async () => {
        set({ loading: true, error: null });
        try {
            const response = await api.get('/dishes');
            set({ dishes: response.data, loading: false });
        } catch (err: any) {
            set({ error: err.message || 'Erreur lors de la récupération des plats', loading: false });
        }
    },

    fetchDish: async (id: string) => {
        set({ loading: true, error: null });
        try {
            const response = await api.get(`/dishes/${id}`);
            set({ loading: false });
            return response.data;
        } catch (err: any) {
            set({ error: err.message || 'Erreur lors de la récupération du plat', loading: false });
            throw err;
        }
    },

    createDish: async (dish: Omit<Dish, 'id' | 'createdAt' | 'updatedAt'>) => {
        set({ loading: true, error: null });
        try {
          // Créer un objet FormData
          const formData = new FormData();
    
          // Ajouter les champs simples
          formData.append('name', dish.name);
          formData.append('description', dish.description);
          formData.append('restaurantId', dish.restaurantId);
          formData.append('restaurantName', dish.restaurantName);
          formData.append('restaurantAddress', dish.restaurantAddress);
          formData.append('restaurantPhoneNumber', dish.restaurantPhoneNumber || '');
          formData.append('restaurantCity', dish.restaurantCity || '');
          formData.append('restaurantPosition', JSON.stringify(dish.restaurantPosition));
          formData.append('categoryId', dish.categoryId);
          formData.append('price', dish.price.toString());
          formData.append('preparationTime', dish.preparationTime?.toString() || '');
          formData.append('orderCount', dish.orderCount?.toString() || '0');
          formData.append('isAvailable', dish.isAvailable ? 'true' : 'false');
    
          // Ajouter les tableaux complexes
          if (dish.multiPrice && dish.multiPrice.length > 0) {
            formData.append('multiPrice', JSON.stringify(dish.multiPrice));
          }
          if (dish.customizationOptions && dish.customizationOptions.length > 0) {
            formData.append('customizationOptions', JSON.stringify(dish.customizationOptions));
          }
          if (dish.certifications && dish.certifications.length > 0) {
            formData.append('certifications', JSON.stringify(dish.certifications));
          }
          if (dish.ingredients !== undefined) {
            if (dish.ingredients.length > 0) {
                dish.ingredients.forEach(ingredient => {
                    formData.append('ingredients[]', ingredient);
                });
            } else {
                formData.append('ingredients[]', ''); // Optionally send an empty string or omit
            }
        }
          // Aj
          // outer l'image si elle existe
          if (dish.imageUrl && dish.imageUrl instanceof File) {
            formData.append('image', dish.imageUrl); // Champ attendu par upload.single('image')
          } else if (typeof dish.imageUrl === 'string' && dish.imageUrl) {
            formData.append('imageUrl', dish.imageUrl); // URL existante pour modification
          }
    
    
          // Envoyer la requête
          const response = await api.post('/dishes', formData);
    
          // Mettre à jour le store
          set((state) => ({
            dishes: [
              ...state.dishes,
              {
                ...dish,
                id: response.data.id,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              },
            ],
            loading: false,
          }));
        } catch (err: any) {
            const errors = err.response?.data?.errors;
          
            let errorMessage = 'Erreur lors de la création du plat';
          
            if (Array.isArray(errors) && errors.length > 0) {
              // Concatène tous les messages dans une seule chaîne
              errorMessage = errors.map(e => `• ${e.msg}`).join('\n');
            } else if (err.response?.data?.error) {
              errorMessage = err.response.data.error;
            } else if (err.message) {
              errorMessage = err.message;
            }
          
            console.error('Erreur API:', err.response?.data);
            toast.error(errorMessage); // Affiche tous les messages dans une alerte/toast
            set({ error: errorMessage, loading: false });
          
            throw new Error(errorMessage);
          }
      },

      updateDish: async (id: string, dish: Partial<Dish>) => {
        set({ loading: true, error: null });
        try {
          const formData = new FormData();
    
          // Append only fields that are provided in the partial dish object
          if (dish.name !== undefined) formData.append('name', dish.name);
          if (dish.description !== undefined) formData.append('description', dish.description);
          if (dish.restaurantId !== undefined) formData.append('restaurantId', dish.restaurantId);
          if (dish.restaurantName !== undefined) formData.append('restaurantName', dish.restaurantName);
          if (dish.reason !== undefined) formData.append('reason', dish.reason || '');
          if (dish.restaurantAddress !== undefined) formData.append('restaurantAddress', dish.restaurantAddress);
          if (dish.restaurantPhoneNumber !== undefined) formData.append('restaurantPhoneNumber', dish.restaurantPhoneNumber || '');
          if (dish.restaurantCity !== undefined) formData.append('restaurantCity', dish.restaurantCity || '');
          if (dish.restaurantPosition !== undefined) formData.append('restaurantPosition', JSON.stringify(dish.restaurantPosition));
          if (dish.categoryId !== undefined) formData.append('categoryId', dish.categoryId);
          if (dish.price !== undefined) formData.append('price', dish.price.toString());
          if (dish.preparationTime !== undefined) formData.append('preparationTime', dish.preparationTime?.toString() || '');
          if (dish.orderCount !== undefined) formData.append('orderCount', dish.orderCount?.toString() || '0');
          if (dish.isAvailable !== undefined) formData.append('isAvailable', dish.isAvailable ? 'true' : 'false');
    
          // Handle array fields
          if (dish.multiPrice !== undefined) {
            formData.append('multiPrice', dish.multiPrice.length > 0 ? JSON.stringify(dish.multiPrice) : JSON.stringify([]));
          }
          if (dish.customizationOptions !== undefined) {
            formData.append('customizationOptions', dish.customizationOptions.length > 0 ? JSON.stringify(dish.customizationOptions) : JSON.stringify([]));
          }
          if (dish.certifications !== undefined) {
            formData.append('certifications', dish.certifications.length > 0 ? JSON.stringify(dish.certifications) : JSON.stringify([]));
          }
          if (dish.ingredients !== undefined) {
            if (dish.ingredients.length > 0) {
                dish.ingredients.forEach(ingredient => {
                    formData.append('ingredients[]', ingredient);
                });
            } else {
                formData.append('ingredients[]', ''); // Optionally send an empty string or omit
            }
        }
    
          // Handle image
          if (dish.imageUrl !== undefined) {
            if (dish.imageUrl instanceof File) {
              formData.append('image', dish.imageUrl);
            } else if (typeof dish.imageUrl === 'string' && dish.imageUrl) {
              formData.append('imageUrl', dish.imageUrl);
            } else {
              formData.append('imageUrl', ''); // Clear imageUrl if explicitly set to null/undefined
            }
          }
    
    
           await api.put(`/dishes/${id}`, formData);
    
          set((state) => ({
            dishes: state.dishes.map((d) =>
              d.id === id
                ? {
                    ...d,
                    ...dish,
                    updatedAt: new Date().toISOString(),
                    // Ensure arrays are not undefined in the state
                    multiPrice: dish.multiPrice !== undefined ? dish.multiPrice : d.multiPrice,
                    customizationOptions: dish.customizationOptions !== undefined ? dish.customizationOptions : d.customizationOptions,
                    certifications: dish.certifications !== undefined ? dish.certifications : d.certifications,
                    ingredients: dish.ingredients !== undefined ? dish.ingredients : d.ingredients,
                  }
                : d
            ),
            loading: false,
          }));
        } catch (err: any) {
          const errors = err.response?.data?.errors;
          let errorMessage = 'Erreur lors de la mise à jour du plat';
    
          if (Array.isArray(errors) && errors.length > 0) {
            errorMessage = errors.map((e: any) => `• ${e.msg}`).join('\n');
          } else if (err.response?.data?.error) {
            errorMessage = err.response.data.error;
          } else if (err.message) {
            errorMessage = err.message;
          }
    
          console.error('Erreur API:', err.response?.data);
          toast.error(errorMessage);
          set({ error: errorMessage, loading: false });
    
          throw new Error(errorMessage);
        }
      },

    deleteDish: async (id: string) => {
        set({ loading: true, error: null });
        try {
            await api.delete(`/dishes/${id}`);
            set((state) => ({
                dishes: state.dishes.filter((d) => d.id !== id),
                loading: false,
            }));
        } catch (err: any) {
            set({ error: err.message || 'Erreur lors de la suppression du plat', loading: false });
            throw err;
        }
    },
}));