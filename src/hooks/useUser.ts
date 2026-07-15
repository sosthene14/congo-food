import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import useAuthStore, { User } from '../store/authStore';
import { ROLES } from '../types/role';
import toast from 'react-hot-toast';

interface RestaurantPosition {
  lat: number;
  lng: number;
}

interface CreateUserData {
  name: string;
  email: string;
  password?: string;
  role?: 'customer' | 'restaurant' | 'admin';
  restaurantName?: string;
  restaurantAddress?: string;
  restaurantPosition?: RestaurantPosition;
  restaurantCity?: string;
  restaurantPhoneNumber?: string;
  restaurantImageUrl?: string;
  restaurantDescription?: string;
  restaurantRating?: number;
  restaurantRatingCount?: number;
  restaurantLogo: File;
  restaurantImage: File;
}

const useUser = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { user, isAuthenticated, setUser, accessToken } = useAuthStore();

  const getEndpoint = (role: string | undefined) => {
    return role === ROLES.RESTAURANT ? '/restaurants' : '/users';
  };

  const createUser = async (data: CreateUserData) => {
    if (!isAuthenticated || user?.role !== 'admin') {
      toast.error('Seuls les administrateurs peuvent créer des utilisateurs.');
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = getEndpoint(data.role);
      const response = await api.post<User>(endpoint, data);
      toast.success('Utilisateur créé avec succès !');
      return response.data;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error || "Erreur lors de la création de l'utilisateur.";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const getUsers = async () => {
    if (!isAuthenticated || user?.role !== 'admin') {
      toast.error('Seuls les administrateurs peuvent lister les utilisateurs.');
      return;
    }

    setIsLoading(true);
    try {
      const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
      const customerResponse = await api.get<User[]>('/users', { headers });
      const restaurantResponse = await api.get<User[]>('/restaurants', { headers });
      const users = [...(customerResponse.data || []), ...(restaurantResponse.data || [])];
      return users;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error || 'Erreur lors de la récupération des utilisateurs.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const getUserById = useCallback(async (id: string) => {
    if (!isAuthenticated || (user?.role !== 'admin' && user?.id !== id)) {
      toast.error("Vous n'êtes pas autorisé à voir cet utilisateur.");
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = getEndpoint(user?.role);
      const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
      const response = await api.get<User>(`${endpoint}/${id}`, { headers });
      if (user?.id === id) {
        setUser(response.data as unknown as User);
      }
      return response.data;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error || "Erreur lors de la récupération de l'utilisateur.";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, user, setUser, accessToken]);

  const updateUser = async (id: string, data: User) => {
    if (
      !isAuthenticated ||
      (user?.role !== 'admin' && user?.role !== 'restaurant' && user?.id !== id)
    ) {
      toast.error("Vous n'êtes pas autorisé à modifier cet utilisateur.");
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = getEndpoint(data.role);
      const formData = new FormData();

      if (data.name) formData.append('name', data.name);
      if (data.email) formData.append('email', data.email);
      if (data.role) formData.append('role', data.role);
      if (data.isOpen !== undefined) formData.append('isOpen', data.isOpen.toString());
      if (data.restaurantName) formData.append('restaurantName', data.restaurantName);
      if (data.restaurantAddress) formData.append('restaurantAddress', data.restaurantAddress);
      if (data.restaurantCity) formData.append('restaurantCity', data.restaurantCity);
      if (data.restaurantPhoneNumber) formData.append('restaurantPhoneNumber', data.restaurantPhoneNumber);
      if (data.restaurantDescription) formData.append('restaurantDescription', data.restaurantDescription);
      if (data.restaurantRatingCount) formData.append('restaurantRatingCount', data.restaurantRatingCount.toString());
      if (data.restaurantPosition) {
        formData.append('restaurantPosition', JSON.stringify(data.restaurantPosition));
      }
      if (data.restaurantDefaultOpeningHours) {
        formData.append('restaurantDefaultOpeningHours', JSON.stringify(data.restaurantDefaultOpeningHours));
      }
      if (data.restaurantOpeningHoursExceptions) {
        formData.append('restaurantOpeningHoursExceptions', JSON.stringify(data.restaurantOpeningHoursExceptions));
      }
      if (data.restaurantLogo) {
        formData.append('restaurantLogo', data.restaurantLogo);
      }
      if (data.restaurantImage) {
        formData.append('restaurantImage', data.restaurantImage);
      }

      const headers = accessToken
        ? { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'multipart/form-data' }
        : { 'Content-Type': 'multipart/form-data' };
      const response = await api.put<User>(`${endpoint}/${id}`, formData, { headers });

   
      return response.data;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error || "Erreur lors de la mise à jour de l'utilisateur.";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteUser = async (id: string, role: 'customer' | 'restaurant' = 'customer') => {
    if (!isAuthenticated || (user?.role !== 'admin' && user?.id !== id)) {
      toast.error("Vous n'êtes pas autorisé à supprimer cet utilisateur.");
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = getEndpoint(role);
      const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
      await api.delete(`${endpoint}/${id}`, { headers });
      toast.success('Utilisateur désactivé avec succès !');
      if (user?.id === id) {
        useAuthStore.getState().logout();
        navigate('/login');
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error || "Erreur lors de la suppression de l'utilisateur.";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser,
    isLoading,
  };
};

export default useUser;