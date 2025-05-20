import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import useAuthStore, { User } from '../store/authStore';
import { toast } from 'react-toastify';
interface RestaurantPosition {
  lat: number;
  lng: number;
}


interface CreateUserData {
  name: string;
  email: string;
  password?: string;
  role?: 'client' | 'restaurant' | 'admin';
  restaurantName?: string;
  restaurantAddress?: string;
  restaurantPosition?: RestaurantPosition;
  restaurantCity?: string;
  restaurantPhoneNumber?: string;
  restaurantImageUrl?: string;
  restaurantDescription?: string;
  restaurantRating?: number;
  restaurantRatingCount?: number;
  restaurantLogo:File
  restaurantImage:File
}




const useUser = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { user, isAuthenticated,setUser } = useAuthStore() as { user?: { role?: 'client' | 'restaurant' | 'admin'; id?: string }, isAuthenticated: boolean,setUser: (user: User) => void };

  const createUser = async (data: CreateUserData) => {
    if (!isAuthenticated || user?.role !== 'admin') {
      toast.error('Seuls les administrateurs peuvent créer des utilisateurs.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.post<User>('/users', data);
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
      const response = await api.get<User[]>('/users');
      return response.data;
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
      const response = await api.get<User>(`/users/${id}`);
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
  }, [isAuthenticated, user, setIsLoading, setUser]);
  
  const updateUser = async (id: string, data: User) => {
    // Vérification des autorisations
    if (
      !isAuthenticated ||
      (user?.role !== 'admin' && user?.role !== 'restaurant' && user?.id !== id)
    ) {
      toast.error("Vous n'êtes pas autorisé à modifier cet utilisateur.");
      return;
    }
  
    setIsLoading(true);
  
    try {
      // Créer un objet FormData
      const formData = new FormData();
  
      // Ajouter les champs simples
      if (data.name) formData.append('name', data.name);
      if (data.email) formData.append('email', data.email);
      if (data.role) formData.append('role', data.role);
      if (data.restaurantName) formData.append('restaurantName', data.restaurantName);
      if (data.restaurantAddress) formData.append('restaurantAddress', data.restaurantAddress);
      if (data.restaurantCity) formData.append('restaurantCity', data.restaurantCity);
      if (data.restaurantPhoneNumber) formData.append('restaurantPhoneNumber', data.restaurantPhoneNumber);
      if (data.restaurantDescription) formData.append('restaurantDescription', data.restaurantDescription);
      if (data.restaurantRatingCount) formData.append('restaurantRatingCount', data.restaurantRatingCount.toString());
  
      // Gérer restaurantPosition (objet imbriqué)
      if (data.restaurantPosition) {
        formData.append('restaurantPosition', JSON.stringify(data.restaurantPosition));
      }
  
      // Gérer restaurantDefaultOpeningHours (stringifier l'objet)
      if (data.restaurantDefaultOpeningHours) {
        formData.append('restaurantDefaultOpeningHours', JSON.stringify(data.restaurantDefaultOpeningHours));
      }
  
      // Gérer restaurantOpeningHoursExceptions (stringifier avec conversion des dates)
      if (data.restaurantOpeningHoursExceptions) {
        
        formData.append('restaurantOpeningHoursExceptions', JSON.stringify(data.restaurantOpeningHoursExceptions));
      }
  
      // Gérer les fichiers (restaurantLogo et restaurantImage)
      if (data.restaurantLogo) {
        formData.append('restaurantLogo', data.restaurantLogo);
      }
      if (data.restaurantImage) {
        formData.append('restaurantImage', data.restaurantImage);
      }
  
      // Configurer la requête avec FormData
      const response = await api.put<User>(`/users/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
  if (response.data ){
      toast.success('Utilisateur mis à jour avec succès !');

  }
      return response.data;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error || "Erreur lors de la mise à jour de l'utilisateur.";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteUser = async (id: string) => {
    if (!isAuthenticated || (user?.role !== 'admin' && user?.id !== id)) {
      toast.error("Vous n'êtes pas autorisé à supprimer cet utilisateur.");
      return;
    }

    setIsLoading(true);
    try {
      await api.delete(`/users/${id}`);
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