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
    READY_FOR_DELIVERY = 'ready_for_delivery',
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
    status: OrderStatus;
    createdAt: Date;
    updatedAt: Date;
    scheduledDeliveryDate?: Date;
    preparingTime?: Date;
    cancelledTime?: Date;
    deliveredTime?: Date;
    readyTime?: Date;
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
    restaurantCreatedAt?: Date;
    rating?: {
      score: number;
      comment?: string;
      photoUrl?: string;
      createdAt: Date;
    };
    specialInstructions?: string;
}

export const mockOrders: Order[] = [
    {
        id: "order001",
        clientId: "user001",
        items: [
            {
                dishId: "dish001", // Fufu avec Sauce Moambe
                quantity: 2,
                price: 12.5,
                customizations: [
                    { name: "Type de viande", option: "Poulet", price: 0 },
                ],
                subtotal: 25.0,
            },
            {
                dishId: "dish009", // Makemba Fries
                quantity: 1,
                price: 7.0,
                customizations: [
                    { name: "Sauce", option: "Pili-pili", price: 0 },
                ],
                subtotal: 7.0,
            },
        ],
        total: 32.0,
        status: OrderStatus.DELIVERED,
        createdAt: new Date("2025-05-08T10:00:00Z"),
        updatedAt: new Date("2025-05-08T12:30:00Z"),
        preparingTime: new Date("2025-05-08T10:15:00Z"),
        readyTime: new Date("2025-05-08T10:45:00Z"),
        deliveredTime: new Date("2025-05-08T12:30:00Z"),
        payment: {
            method: PaymentMethod.ORANGE_MONEY,
            amount: 32.0,
        },
        delivery: {
            address: "123 Avenue Lumumba, Gombe, Kinshasa",
            phoneNumber: "+243 123 456 789",
            instructions: "Livrer à la réception",
            coordinates: {
                latitude: -4.303,
                longitude: 15.312,
            },
        },
        restaurantId: "rest001",
        restaurantName: "Congo Resto",
        restaurantAddress: "456 Boulevard du 30 Juin, Gombe, Kinshasa",
        restaurantPhoneNumber: "+243 987 654 321",
        restaurantImageUrl: "/images/restaurants/congo-resto.jpg",
        restaurantRating: 4.7,
        restaurantRatingCount: 200,
        restaurantOrderCount: 1000,
        restaurantCreatedAt: new Date("2024-01-01T08:00:00Z"),
        rating: {
            score: 5,
            comment: "Délicieux et livraison rapide !",
            createdAt: new Date("2025-05-08T13:00:00Z"),
        },
        specialInstructions: "Sans arachides, s'il vous plaît.",
    },
    {
        id: "order002",
        clientId: "user002",
        items: [
            {
                dishId: "dish006", // Poulet Mayebo
                quantity: 1,
                price: 14.0,
                customizations: [
                    { name: "Niveau de piquant", option: "Moyen", price: 0 },
                ],
                subtotal: 14.0,
            },
        ],
        total: 14.0,
        status: OrderStatus.PREPARING,
        createdAt: new Date("2025-05-09T09:00:00Z"),
        updatedAt: new Date("2025-05-09T09:15:00Z"),
        preparingTime: new Date("2025-05-09T09:10:00Z"),
        payment: {
            method: PaymentMethod.ORANGE_MONEY,
            amount: 14.0,
        },
        restaurantId: "rest001",
        restaurantName: "Congo Resto",
        restaurantAddress: "456 Boulevard du 30 Juin, Gombe, Kinshasa",
        restaurantPhoneNumber: "+243 987 654 321",
        restaurantImageUrl: "/images/restaurants/congo-resto.jpg",
        restaurantRating: 4.7,
        restaurantRatingCount: 200,
        restaurantOrderCount: 1000,
        restaurantCreatedAt: new Date("2024-01-01T08:00:00Z"),
    },
    {
        id: "order003",
        clientId: "user003",
        items: [
            {
                dishId: "dish002", // Pondu
                quantity: 3,
                price: 10.0,
                subtotal: 30.0,
            },
        ],
        total: 30.0,
        status: OrderStatus.CANCELLED,
        createdAt: new Date("2025-05-07T14:00:00Z"),
        updatedAt: new Date("2025-05-07T14:30:00Z"),
        cancelledTime: new Date("2025-05-07T14:30:00Z"),
        payment: {
            method: PaymentMethod.ORANGE_MONEY,
            amount: 0, // No payment processed due to cancellation
        },
        delivery: {
            address: "789 Rue Kasa-Vubu, Lingwala, Kinshasa",
            phoneNumber: "+243 456 789 123",
        },
        restaurantId: "rest001",
        restaurantName: "Congo Resto",
        restaurantAddress: "456 Boulevard du 30 Juin, Gombe, Kinshasa",
        restaurantPhoneNumber: "+243 987 654 321",
        restaurantImageUrl: "/images/restaurants/congo-resto.jpg",
        restaurantRating: 4.7,
        restaurantRatingCount: 200,
        restaurantOrderCount: 1000,
        restaurantCreatedAt: new Date("2024-01-01T08:00:00Z"),
        specialInstructions: "Livrer avant 15h.",
    },
    {
        id: "order004",
        clientId: "user004",
        items: [
            {
                dishId: "dish010", // Capitaine Braisé
                quantity: 1,
                price: 18.0,
                subtotal: 18.0,
            },
            {
                dishId: "dish007", // Chikwangue
                quantity: 2,
                price: 6.5,
                subtotal: 13.0,
            },
        ],
        total: 31.0,
        status: OrderStatus.IN_DELIVERY,
        createdAt: new Date("2025-05-09T08:00:00Z"),
        updatedAt: new Date("2025-05-09T09:00:00Z"),
        preparingTime: new Date("2025-05-09T08:15:00Z"),
        readyTime: new Date("2025-05-09T08:45:00Z"),
        payment: {
            method: PaymentMethod.ORANGE_MONEY,
            amount: 31.0,
        },
        delivery: {
            address: "321 Avenue de la Paix, Ngaliema, Kinshasa",
            phoneNumber: "+243 789 123 456",
            coordinates: {
                latitude: -4.352,
                longitude: 15.267,
            },
        },
        restaurantId: "rest001",
        restaurantName: "Congo Resto",
        restaurantAddress: "456 Boulevard du 30 Juin, Gombe, Kinshasa",
        restaurantPhoneNumber: "+243 987 654 321",
        restaurantImageUrl: "/images/restaurants/congo-resto.jpg",
        restaurantRating: 4.7,
        restaurantRatingCount: 200,
        restaurantOrderCount: 1000,
        restaurantCreatedAt: new Date("2024-01-01T08:00:00Z"),
    },
    {
        id: "order005",
        clientId: "user005",
        items: [
            {
                dishId: "dish003", // Saka Saka
                quantity: 1,
                price: 13.0, // Grande portion
                customizations: [
                    { name: "Accompagnement", option: "Plantain frit", price: 1.0 },
                ],
                subtotal: 13.0,
            },
        ],
        total: 13.0,
        status: OrderStatus.PAID,
        createdAt: new Date("2025-05-08T15:00:00Z"),
        updatedAt: new Date("2025-05-08T15:05:00Z"),
        payment: {
            method: PaymentMethod.ORANGE_MONEY,
            amount: 13.0,
        },
        restaurantId: "rest001",
        restaurantName: "Congo Resto",
        restaurantAddress: "456 Boulevard du 30 Juin, Gombe, Kinshasa",
        restaurantPhoneNumber: "+243 987 654 321",
        restaurantImageUrl: "/images/restaurants/congo-resto.jpg",
        restaurantRating: 4.7,
        restaurantRatingCount: 200,
        restaurantOrderCount: 1000,
        restaurantCreatedAt: new Date("2024-01-01T08:00:00Z"),
    },
    {
        id: "order006",
        clientId: "user006",
        items: [
            {
                dishId: "dish008", // Ngai Ngai
                quantity: 2,
                price: 12.5, // With Boeuf
                customizations: [
                    { name: "Protéine", option: "Boeuf", price: 1.5 },
                ],
                subtotal: 25.0,
            },
        ],
        total: 25.0,
        status: OrderStatus.READY_FOR_DELIVERY,
        createdAt: new Date("2025-05-09T07:30:00Z"),
        updatedAt: new Date("2025-05-09T08:00:00Z"),
        preparingTime: new Date("2025-05-09T07:45:00Z"),
        readyTime: new Date("2025-05-09T08:00:00Z"),
        payment: {
            method: PaymentMethod.ORANGE_MONEY,
            amount: 25.0,
        },
        delivery: {
            address: "654 Avenue des Huileries, Bandalungwa, Kinshasa",
            phoneNumber: "+243 321 654 987",
        },
        restaurantId: "rest001",
        restaurantName: "Congo Resto",
        restaurantAddress: "456 Boulevard du 30 Juin, Gombe, Kinshasa",
        restaurantPhoneNumber: "+243 987 654 321",
        restaurantImageUrl: "/images/restaurants/congo-resto.jpg",
        restaurantRating: 4.7,
        restaurantRatingCount: 200,
        restaurantOrderCount: 1000,
        restaurantCreatedAt: new Date("2024-01-01T08:00:00Z"),
        rating: {
            score: 4,
            comment: "Très bon, mais un peu trop salé.",
            createdAt: new Date("2025-05-09T08:30:00Z"),
        },
    },
    {
        id: "order007",
        clientId: "user007",
        items: [
            {
                dishId: "dish005", // Madesu
                quantity: 1,
                price: 8.0,
                subtotal: 8.0,
            },
            {
                dishId: "dish007", // Chikwangue
                quantity: 1,
                price: 6.5,
                subtotal: 6.5,
            },
        ],
        total: 14.5,
        status: OrderStatus.PENDING,
        createdAt: new Date("2025-05-09T10:00:00Z"),
        updatedAt: new Date("2025-05-09T10:00:00Z"),
        payment: {
            method: PaymentMethod.ORANGE_MONEY,
            amount: 0, // Not yet paid
        },
        restaurantId: "rest001",
        restaurantName: "Congo Resto",
        restaurantAddress: "456 Boulevard du 30 Juin, Gombe, Kinshasa",
        restaurantPhoneNumber: "+243 987 654 321",
        restaurantImageUrl: "/images/restaurants/congo-resto.jpg",
        restaurantRating: 4.7,
        restaurantRatingCount: 200,
        restaurantOrderCount: 1000,
        restaurantCreatedAt: new Date("2024-01-01T08:00:00Z"),
    },
    {
        id: "order008",
        clientId: "user008",
        items: [
            {
                dishId: "dish001", // Fufu avec Sauce Moambe
                quantity: 1,
                price: 14.0, // With Poisson
                customizations: [
                    { name: "Type de viande", option: "Poisson", price: 1.5 },
                ],
                subtotal: 14.0,
            },
        ],
        total: 14.0,
        status: OrderStatus.MODIFIED,
        createdAt: new Date("2025-05-08T11:00:00Z"),
        updatedAt: new Date("2025-05-08T11:30:00Z"),
        payment: {
            method: PaymentMethod.ORANGE_MONEY,
            amount: 14.0,
        },
        delivery: {
            address: "987 Avenue Colonel Ebeya, Gombe, Kinshasa",
            phoneNumber: "+243 654 321 987",
            instructions: "Sonner à l'interphone",
        },
        restaurantId: "rest001",
        restaurantName: "Congo Resto",
        restaurantAddress: "456 Boulevard du 30 Juin, Gombe, Kinshasa",
        restaurantPhoneNumber: "+243 987 654 321",
        restaurantImageUrl: "/images/restaurants/congo-resto.jpg",
        restaurantRating: 4.7,
        restaurantRatingCount: 200,
        restaurantOrderCount: 1000,
        restaurantCreatedAt: new Date("2024-01-01T08:00:00Z"),
        specialInstructions: "Ajouter du piment à part.",
    },
    {
        id: "order009",
        clientId: "user009",
        items: [
            {
                dishId: "dish004", // Poisson Salé Liboké
                quantity: 1,
                price: 15.0,
                subtotal: 15.0,
            },
        ],
        total: 15.0,
        status: OrderStatus.CANCELLED,
        createdAt: new Date("2025-05-07T16:00:00Z"),
        updatedAt: new Date("2025-05-07T16:20:00Z"),
        cancelledTime: new Date("2025-05-07T16:20:00Z"),
        payment: {
            method: PaymentMethod.ORANGE_MONEY,
            amount: 0,
        },
        restaurantId: "rest001",
        restaurantName: "Congo Resto",
        restaurantAddress: "456 Boulevard du 30 Juin, Gombe, Kinshasa",
        restaurantPhoneNumber: "+243 987 654 321",
        restaurantImageUrl: "/images/restaurants/congo-resto.jpg",
        restaurantRating: 4.7,
        restaurantRatingCount: 200,
        restaurantOrderCount: 1000,
        restaurantCreatedAt: new Date("2024-01-01T08:00:00Z"),
    },
    {
        id: "order010",
        clientId: "user010",
        items: [
            {
                dishId: "dish006", // Poulet Mayebo
                quantity: 1,
                price: 25.0, // Poulet entier
                customizations: [
                    { name: "Niveau de piquant", option: "Piquant", price: 0 },
                ],
                subtotal: 25.0,
            },
            {
                dishId: "dish009", // Makemba Fries
                quantity: 2,
                price: 7.0,
                customizations: [
                    { name: "Sauce", option: "Mayonnaise", price: 0 },
                ],
                subtotal: 14.0,
            },
        ],
        total: 39.0,
        status: OrderStatus.DELIVERED,
        createdAt: new Date("2025-05-08T12:00:00Z"),
        updatedAt: new Date("2025-05-08T14:00:00Z"),
        preparingTime: new Date("2025-05-08T12:15:00Z"),
        readyTime: new Date("2025-05-08T12:45:00Z"),
        deliveredTime: new Date("2025-05-08T14:00:00Z"),
        payment: {
            method: PaymentMethod.ORANGE_MONEY,
            amount: 39.0,
        },
        delivery: {
            address: "147 Avenue de l'Équateur, Kalamu, Kinshasa",
            phoneNumber: "+243 987 123 456",
            coordinates: {
                latitude: -4.335,
                longitude: 15.298,
            },
        },
        restaurantId: "rest001",
        restaurantName: "Congo Resto",
        restaurantAddress: "456 Boulevard du 30 Juin, Gombe, Kinshasa",
        restaurantPhoneNumber: "+243 987 654 321",
        restaurantImageUrl: "/images/restaurants/congo-resto.jpg",
        restaurantRating: 4.7,
        restaurantRatingCount: 200,
        restaurantOrderCount: 1000,
        restaurantCreatedAt: new Date("2024-01-01T08:00:00Z"),
        rating: {
            score: 5,
            comment: "Excellent service et nourriture incroyable !",
            photoUrl: "/images/reviews/order010.jpg",
            createdAt: new Date("2025-05-08T14:30:00Z"),
        },
    },
];