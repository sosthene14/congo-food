export interface Size {
    name: string;
    price: number;
  }

export interface Dish {
    id: string;
    name: string;
    restaurantId: string;
    restaurantName: string;
    description: string;
    restaurantAddress: string;
    customId: string;
    reason?: string;
    selectedPrice: number;
    quantity: number;
    restaurantPosition: {
      lat: number;
      lng: number;
    };
    restaurantCity: string;
    restaurantPhoneNumber: string;
    restaurantImageUrl?: string;
    preparationTime?: number;
    ingredients?: string[];
    restaurantDescription?: string;
    restaurantRating?: number;
    restaurantRatingCount?: number;
    isValided?: boolean;
    price: number;
    multiPrice?: Size[];
    imageUrl: string
    categoryId: string;
    customizationOptions?: {
      id: string;
      name: string;
      options: {
        id: string;
        name: string;
        price?: number;
      }[];
      isRequired: boolean;
    }[];
    averageRating?: number; 
    ratingCount?: number;
    createdAt: string; 
    updatedAt: string;
    orderCount: number;
    isAvailable:boolean;
    certifications?: string[]; 
  }
