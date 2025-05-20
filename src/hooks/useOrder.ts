import { useState } from "react";
import axios, { AxiosInstance } from "axios";
import { API_URL } from "../services/api";
import useAuthStore from "../store/authStore";
import { useUserOrderStore } from "../store/useOrderStore";

// Interfaces for order data
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'delivered' | 'cancelled';

export interface CartItem {
  id: string;
  name: string;
  description: string;
  restaurantId: string;
  restaurantName: string;
  restaurantAddress: string;
  restaurantPhoneNumber: string;
  preparationTime: number;
  ingredients: string[];
  restaurantRatingCount: number;
  price?: number;
  multiPrice: { price: number; description?: string }[];
  imageUrl?: string;
  categoryId: string;
  categoryName: string;
  customizationOptions: {
    id: string;
    name: string;
    isRequired: boolean;
    options: { id: string; name: string; price?: number }[];
  }[];
  averageRating: number;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
  orderCount: number;
  isAvailable: boolean;
  certifications: string[];
  quantity: number;
  customizations: { [key: string]: string };
  selectedPrice: number;
}

export interface Order {
  id: string;
  cart: CartItem[];
  deliveryLocation: string;
  deliveryMode: 'pickup' | 'delivery';
  totalPrice: number;
  paymentMethod: 'cash' | 'card' | 'mobile';
  createAccount: boolean;
  status: OrderStatus;
  userId: string;
  createdAt: string;
  updatedAt: string;
  restaurantId: string;
  cancellationReason?: string;
  cancellationCustomReason?: string;
}

const useOrders = () => {
  const { orders, setOrders } = useUserOrderStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { accessToken } = useAuthStore();

  // Configure Axios with auth token
  const axiosInstance: AxiosInstance = axios.create({
    baseURL: `${API_URL}/orders`,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  });

  // Create an order
  const createOrder = async (orderData: Partial<Order>): Promise<Order> => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.post("", orderData);
      setOrders([...orders, response.data]);
      return response.data;
    } catch (err: any) {
      const errorMessage: string = err.response?.data?.message || "Failed to create order";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Get a specific order by ID
  const getOrder = async (id: string): Promise<Order> => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get(`/${id}`);
      return response.data;
    } catch (err: any) {
      const errorMessage: string = err.response?.data?.message || "Failed to fetch order";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Get all orders for a restaurant
  const getAllRestautOrders = async (restaurantId: string): Promise<Order[]> => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get(`/restaurant-orders/${restaurantId}`);
      setOrders(response.data);
      return response.data;
    } catch (err: any) {
      const errorMessage: string = err.response?.data?.message || "Failed to fetch orders";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Update an order
  const updateOrder = async (id: string, updates: Partial<Order>): Promise<Order> => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.put(`/${id}`, updates);
      setOrders(orders.map((ord) => (ord.id === id ? response.data : ord)));
      return response.data;
    } catch (err: any) {
      const errorMessage: string = err.response?.data?.message || "Failed to update order";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Update order status (restaurant-only)
  const updateOrderStatus = async (
    id: string,
    status: OrderStatus,
    cancellationReason?: string,
    cancellationCustomReason?: string
  ): Promise<Order> => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.patch(`/${id}/status`, {
        status,
        cancellationReason,
        cancellationCustomReason,
      });
      setOrders(orders.map((ord) => (ord.id === id ? response.data : ord)));
      return response.data;
    } catch (err: any) {
      const errorMessage: string = err.response?.data?.message || "Failed to update order status";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Delete an order
  const deleteOrder = async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      await axiosInstance.delete(`/${id}`);
      setOrders(orders.filter((ord) => ord.id !== id));
      return true;
    } catch (err: any) {
      const errorMessage: string = err.response?.data?.message || "Failed to delete order";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    createOrder,
    getOrder,
    getAllRestautOrders,
    updateOrder,
    updateOrderStatus,
    deleteOrder,
  };
};

export default useOrders;