import { Dish } from "./dish";

export interface OrderItem {
    dishId: string;
    quantity: number;
    price: number;
    customizations?: {
      name: string;
      option: string;
      price?: number;
    }[];
    subtotal: number;
  }

  export enum OrderStatus {
    PENDING = 'pending',
    PAID = 'paid',
    PREPARING = 'preparing',
    CONFIRMED='confirmed',
    READY_FOR_DELIVERY = 'ready_for_delivery',
    READY_FOR_PICKUP = 'ready_for_pickup',
    IN_DELIVERY = 'in_delivery',
    DELIVERED = 'delivered',
    CANCELLED = 'cancelled',
    MODIFIED = 'modified'
  }
  
  export enum PaymentMethod {
    ORANGE_MONEY = 'at_delivery'
  }
  


  export interface Order {
    id: string;
    clientId: string;
    items: OrderItem[];
    total: number;
    totalPrice: number;
    deliveryLocation?: {
      latitude: number;
      longitude: number;
    }
    cancellationReason?: string;
    deliveryFee: number;
    cancellationCustomReason?: string;
    orderId: string;
    customerName?: string;
     phoneNumber?: string;
    paymentMethod: 'cash' | 'card' | 'mobile';
    address?: string;
    deliveryMode: 'delivery' | 'pickup';
    status: OrderStatus;
    createdAt: string;
    updatedAt: string;
    preparingTime?: Date  ;
    cancelledTime?: Date  ;
    deliveredTime?: Date  ;
    readyTime?: Date  ;
    cart:Dish[]
    payment: {
      method: PaymentMethod;
      amount: number;
    };
    delivery?: {
      address: string;
      phoneNumber: string;
      instructions?: string;
      coordinates?: {
        latitude: number;
        longitude: number;
      }
    };
    restaurantId: string;
    restaurantName: string;
    restaurantAddress: string;
    restaurantPhoneNumber: string;
    restaurantImageUrl?: string;
    restaurantRating?: number;
    restaurantRatingCount?: number;
    restaurantOrderCount?: number;
    restaurantCreatedAt?: Date  ;
    rating?: {
      score: number;
      comment?: string;
      photoUrl?: string;
      createdAt: Date  ;
    };
    specialInstructions?: string;
  }