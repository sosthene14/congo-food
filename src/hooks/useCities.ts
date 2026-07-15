import { useState } from "react";
import axios, { AxiosInstance } from "axios";
import { API_URL } from "../services/api";
import useAuthStore from "../store/authStore";
import { useCityStore } from "../store/useCitiesStore";
import toast from "react-hot-toast";

// Interfaces pour les données
export interface City {
  id: string;
  name: string;
  department: string;
  createdAt: string;
  updatedAt: string;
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
  city: string;
  district?: string;
  price: number;
  createdAt: string;
  updatedAt: string;
}

const useCities = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { accessToken } = useAuthStore();
  const {setCities,setDeliveryPrices} = useCityStore()

  // Configuration d'Axios avec le token d'authentification
  const axiosInstance: AxiosInstance = axios.create({
    baseURL: `${API_URL}/cities`,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  });

  // Créer une ville (admin-only)
  const createCity = async (cityData: Partial<City>): Promise<City> => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.post("", cityData);
      toast.success("Ville créée avec succès !");
      return response.data;

    } catch (err: any) {
      const errorMessage: string = err.response?.data?.error || "Échec de la création de la ville";
      setError(errorMessage);
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Obtenir toutes les villes
  const getCities = async (): Promise<City[]> => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get("");
    setCities(response.data.data)
    console.log(response.data.data)
      return response.data.data;
    } catch (err: any) {
      const errorMessage: string = err.response?.data?.error || "Échec de la récupération des villes";
      setError(errorMessage);
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Obtenir une ville par ID
  const getCityById = async (id: string): Promise<City & { districts: District[] }> => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get(`/${id}`);
      return response.data;
    } catch (err: any) {
      const errorMessage: string = err.response?.data?.error || "Échec de la récupération de la ville";
      setError(errorMessage);
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Mettre à jour une ville (admin-only)
  const updateCity = async (id: string, cityData: Partial<City>): Promise<City> => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.put(`/${id}`, cityData);
      toast.success("Ville mise à jour avec succès !");
      getCities();
      return response.data;
    } catch (err: any) {
      const errorMessage: string = err.response?.data?.error || "Échec de la mise à jour de la ville";
      setError(errorMessage);
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Supprimer une ville (admin-only)
  const deleteCity = async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      await axiosInstance.delete(`/${id}`);
      toast.success("Ville supprimée avec succès !");
      getCities();
      return true;
    } catch (err: any) {
      const errorMessage: string = err.response?.data?.error || "Échec de la suppression de la ville";
      setError(errorMessage);
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Ajouter un quartier (admin-only)
  const addDistrict = async (districtData: { name: string; cityId: string }): Promise<District> => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.post("/district", districtData);
      toast.success("Quartier ajouté avec succès !");   
      getCities()
      return response.data;
      
    } catch (err: any) {
      const errorMessage: string = err.response?.data?.error || "Échec de l'ajout du quartier";
      setError(errorMessage);
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Ajouter un prix de livraison pour un restaurant
  const addDeliveryPrice = async (
    deliveryPriceData: { cityId: string; districtId?: string; price: number }
  ): Promise<DeliveryPrice> => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.post(`/delivery-price`, deliveryPriceData);
      toast.success("Prix de livraison ajouté avec succès !");
      getDeliveryPrices()
      return response.data;
    } catch (err: any) {
      const errorMessage: string = err.response?.data?.error || "Échec de l'ajout du prix de livraison";
      setError(errorMessage);
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Supprimer un prix de livraison
  const deleteDeliveryPrice = async (  deliveryPriceId: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      await axiosInstance.delete(`/delivery-price/${deliveryPriceId}`);
      toast.success("Prix de livraison supprimé avec succès !");
      getDeliveryPrices()
      return true;
    } catch (err: any) {
      const errorMessage: string = err.response?.data?.error || "Échec de la suppression du prix de livraison";
      setError(errorMessage);
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getDeliveryPrices = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get(`/restaurant/delivery-prices`);
      setDeliveryPrices(response.data.data);
      return response.data;
    } catch (err: any) {
      const errorMessage: string = err.response?.data?.error || "Échec de la récupération des prix de livraison";
      setError(errorMessage);
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getDeliveryPrices,
    createCity,
    getCities,
    getCityById,
    updateCity,
    deleteCity,
    addDistrict,
    addDeliveryPrice,
    deleteDeliveryPrice,
  };
};

export default useCities;