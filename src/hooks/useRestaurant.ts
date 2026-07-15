import { useState } from "react";
import { Restaurant, useRestaurantStore } from "../store/useRestaurantStore";
import { API_URL } from "../services/api";
import { Dish } from "../types/dish";
import { useAllDishStore } from "../store/useAllDishes";

interface ApiResponse<T> {
    success: boolean;
    count: number;
    data: T[];
  }
export const useRestaurant = () => {

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {setRestaurants} = useRestaurantStore()
    const {setAllDishes} = useAllDishStore()
    const {setOpenDeliveryPrice} = useRestaurantStore()

    const fetchAllDishes = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await fetch(API_URL+'/dishes/all', {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
          });
          if (!response.ok) {
            throw new Error('Échec de la récupération des plats');
          }
          const data: ApiResponse<Dish> = await response.json();
          if (data.success) {
            setAllDishes(data.data); // Sauvegarder dans le store
            return data.data;
          } else {
            throw new Error('Aucun plat trouvé');
          }
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Erreur inconnue';
          setError(message);
          return [];
        } finally {
          setIsLoading(false);
        }
      }

    const fetchRestaurants = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await fetch(API_URL+'/restaurants', {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
          });
          if (!response.ok) {
            throw new Error('Échec de la récupération des restaurants');
          }
          const data: ApiResponse<Restaurant> = await response.json();
          if (data.success) {
            setRestaurants(data.data); // Sauvegarder dans le store
            return data.data;
          } else {
            throw new Error('Aucun restaurant trouvé');
          }
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Erreur inconnue';
          setError(message);
          return [];
        } finally {
          setIsLoading(false);
        }
      };

      const fetchRestaurantOpenDeliveryPrices = async (id: string) => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await fetch(API_URL+`/restaurants/delivery-prices/${id}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
          });
          if (!response.ok) {
            throw new Error('Échec de la récupération des prix de livraison');
          }
          const data: ApiResponse<Restaurant> = await response.json();
          if (data.success) {
            console.log(data.data)
            setOpenDeliveryPrice(data.data as any); // Sauvegarder dans le store
            return data.data;
          } else {
            throw new Error('Aucun prix de livraison trouve');
          }
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Erreur inconnue';
          setError(message);
          return [];
        } finally {
          setIsLoading(false);
        }
      };

      return {
        fetchRestaurants,isLoading, error,fetchAllDishes,fetchRestaurantOpenDeliveryPrices}
}