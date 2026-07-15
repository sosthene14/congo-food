import { useState, useCallback } from 'react';
import api from '../services/api';
import type { Dish } from '../types/dish';

export const useDishes = () => {
    const [dishes, setDishes] = useState<Dish[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchDishes = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.get('/dishes');
            setDishes(response.data);
        } catch (err: any) {
            setError(err.message || 'Erreur lors de la récupération des plats');
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchDish = useCallback(async (id: string) => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.get(`/dishes/${id}`);
            return response.data;
        } catch (err: any) {
            setError(err.message || 'Erreur lors de la récupération du plat');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

const createDish = useCallback(async (dish: Omit<Dish, 'id' | 'createdAt' | 'updatedAt'>) => {
  setLoading(true);
  setError(null);
  
  try {
    const response = await api.post<Dish>('/dishes', dish);
    fetchDishes();
    
    return response.data;
  } catch (err: any) {
    setError(err.message || 'Erreur lors de la création du plat');
    throw err;
  } finally {
    setLoading(false);
  }
}, []);

   const updateDish = useCallback(async (id: string, dish: Partial<Dish>) => {
    setLoading(true);
    setError(null);
    try {
        const response = await api.put(`/dishes/${id}`, dish);
        const updatedDish = response.data;
        setDishes((prev) =>
            prev.map((d) => (d.id === id ? updatedDish : d))
        );
        fetchDishes();
        return updatedDish;
    } catch (err: any) {
        setError(err.message || 'Erreur lors de la mise à jour du plat');
        throw err;
    } finally {
        setLoading(false);
    }
}, []);


    const deleteDish = useCallback(async (id: string) => {
        setLoading(true);
        setError(null);
        try {
            await api.delete(`/dishes/${id}`);
            setDishes((prev) => prev.filter((d) => d.id !== id));
        } catch (err: any) {
            setError(err.message || 'Erreur lors de la suppression du plat');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const  searchDishes = useCallback(async (query: string) => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.get(`/search/dishes/${query}`);
        
            return response.data;
        } catch (err: any) {
            setError(err.message || 'Erreur lors de la recherche des plats');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        dishes,
        loading,
        error,
        fetchDishes,
        searchDishes,
        fetchDish,
        createDish,
        updateDish,
        deleteDish,
    };
};