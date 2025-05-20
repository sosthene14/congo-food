import { create } from "zustand";
import { Order } from "../types/order";

interface UserOrderStore {
  orders: Order[];
  setOrders: (orders: Order[]) => void;
}

export const useUserOrderStore = create<UserOrderStore>((set) => ({
  orders: [],
  setOrders: (orders) => set({ orders }),
}));