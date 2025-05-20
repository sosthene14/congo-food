export interface Dish {
    id: string;
    name: string;
    description: string;
    price: number;
    multiPrice?: Size[];
    imageUrl?: string;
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
    isAvailable: boolean;
    certifications?: string[];
}

interface Size {
    name: string;
    price: number;
}

export const mockDishes: Dish[] = [
    {
        id: "dish001",
        name: "Fufu avec Sauce Moambe",
        description: "Fufu traditionnel accompagné d'une sauce moambe riche à base de noix de palme, poulet et épices congolaises.",
        price: 12.5,
        imageUrl: "/images/dishes/fufu-moambe.jpg",
        categoryId: "cat001", // Main Dishes
        customizationOptions: [
            {
                id: "opt001",
                name: "Type de viande",
                options: [
                    { id: "opt001-1", name: "Poulet", price: 0 },
                    { id: "opt001-2", name: "Poisson", price: 1.5 },
                    { id: "opt001-3", name: "Chèvre", price: 2.0 },
                ],
                isRequired: true,
            },
        ],
        averageRating: 4.8,
        ratingCount: 120,
        createdAt: "2025-04-01T10:00:00Z",
        updatedAt: "2025-05-08T14:30:00Z",
        orderCount: 350,
        isAvailable: true,
        certifications: ["Halal"],
    },
    {
        id: "dish002",
        name: "Pondu",
        description: "Feuilles de manioc cuisinées avec ail, oignons et huile de palme, servies avec du poisson fumé.",
        price: 10.0,
        imageUrl: "/images/dishes/pondu.jpg",
        categoryId: "cat002", // Sides
        averageRating: 4.5,
        ratingCount: 85,
        createdAt: "2025-03-15T09:00:00Z",
        updatedAt: "2025-05-07T12:00:00Z",
        orderCount: 200,
        isAvailable: true,
        certifications: ["Vegetarian"],
    },
    {
        id: "dish003",
        name: "Saka Saka",
        description: "Épinards écrasés cuits avec des arachides, servis avec du riz ou du plantain frit.",
        price: 9.5,
        multiPrice: [
            { name: "Petite portion", price: 9.5 },
            { name: "Grande portion", price: 13.0 },
        ],
        imageUrl: "/images/dishes/saka-saka.jpg",
        categoryId: "cat002", // Sides
        customizationOptions: [
            {
                id: "opt002",
                name: "Accompagnement",
                options: [
                    { id: "opt002-1", name: "Riz", price: 0 },
                    { id: "opt002-2", name: "Plantain frit", price: 1.0 },
                ],
                isRequired: true,
            },
        ],
        averageRating: 4.3,
        ratingCount: 60,
        createdAt: "2025-03-20T11:00:00Z",
        updatedAt: "2025-05-06T15:45:00Z",
        orderCount: 150,
        isAvailable: true,
        certifications: ["Vegetarian"],
    },
    {
        id: "dish004",
        name: "Poisson Salé Liboké",
        description: "Poisson salé cuit en papillote avec des herbes et épices, servi avec des bananes plantains.",
        price: 15.0,
        imageUrl: "/images/dishes/liboke.jpg",
        categoryId: "cat001", // Main Dishes
        averageRating: 4.7,
        ratingCount: 95,
        createdAt: "2025-04-10T08:30:00Z",
        updatedAt: "2025-05-09T09:00:00Z",
        orderCount: 280,
        isAvailable: false, // Temporarily unavailable
        certifications: [],
    },
    {
        id: "dish005",
        name: "Madesu",
        description: "Haricots rouges cuisinés avec des oignons, tomates et épices, parfaits comme accompagnement.",
        price: 8.0,
        imageUrl: "/images/dishes/madesu.jpg",
        categoryId: "cat002", // Sides
        averageRating: 4.2,
        ratingCount: 50,
        createdAt: "2025-03-25T13:00:00Z",
        updatedAt: "2025-05-05T10:20:00Z",
        orderCount: 100,
        isAvailable: true,
        certifications: ["Vegan"],
    },
    {
        id: "dish006",
        name: "Poulet Mayebo",
        description: "Poulet grillé mariné aux épices locales, servi avec une sauce piquante et du manioc.",
        price: 14.0,
        multiPrice: [
            { name: "Demi-poulet", price: 14.0 },
            { name: "Poulet entier", price: 25.0 },
        ],
        imageUrl: "/images/dishes/poulet-mayebo.jpg",
        categoryId: "cat001", // Main Dishes
        customizationOptions: [
            {
                id: "opt003",
                name: "Niveau de piquant",
                options: [
                    { id: "opt003-1", name: "Doux", price: 0 },
                    { id: "opt003-2", name: "Moyen", price: 0 },
                    { id: "opt003-3", name: "Piquant", price: 0 },
                ],
                isRequired: true,
            },
        ],
        averageRating: 4.9,
        ratingCount: 150,
        createdAt: "2025-04-05T12:00:00Z",
        updatedAt: "2025-05-08T16:00:00Z",
        orderCount: 400,
        isAvailable: true,
        certifications: ["Halal"],
    },
    {
        id: "dish007",
        name: "Chikwangue",
        description: "Pâte de manioc fermentée, idéale comme accompagnement pour les plats en sauce.",
        price: 6.5,
        imageUrl: "/images/dishes/chikwangue.jpg",
        categoryId: "cat003", // Starters
        averageRating: 4.0,
        ratingCount: 30,
        createdAt: "2025-03-30T14:00:00Z",
        updatedAt: "2025-05-04T11:00:00Z",
        orderCount: 80,
        isAvailable: true,
        certifications: ["Vegan"],
    },
    {
        id: "dish008",
        name: "Ngai Ngai",
        description: "Feuilles d'oseille cuites avec poisson ou viande, accompagnées de riz blanc.",
        price: 11.0,
        imageUrl: "/images/dishes/ngai-ngai.jpg",
        categoryId: "cat001", // Main Dishes
        customizationOptions: [
            {
                id: "opt004",
                name: "Protéine",
                options: [
                    { id: "opt004-1", name: "Poisson", price: 0 },
                    { id: "opt004-2", name: "Boeuf", price: 1.5 },
                ],
                isRequired: true,
            },
        ],
        averageRating: 4.4,
        ratingCount: 70,
        createdAt: "2025-04-15T09:30:00Z",
        updatedAt: "2025-05-07T13:00:00Z",
        orderCount: 180,
        isAvailable: true,
        certifications: [],
    },
    {
        id: "dish009",
        name: "Makemba Fries",
        description: "Frites de bananes plantains croustillantes, servies avec une sauce maison.",
        price: 7.0,
        imageUrl: "/images/dishes/makemba-fries.jpg",
        categoryId: "cat003", // Starters
        customizationOptions: [
            {
                id: "opt005",
                name: "Sauce",
                options: [
                    { id: "opt005-1", name: "Pili-pili", price: 0 },
                    { id: "opt005-2", name: "Mayonnaise", price: 0 },
                    { id: "opt005-3", name: "Ketchup", price: 0 },
                ],
                isRequired: false,
            },
        ],
        averageRating: 4.6,
        ratingCount: 90,
        createdAt: "2025-04-12T10:00:00Z",
        updatedAt: "2025-05-06T14:00:00Z",
        orderCount: 220,
        isAvailable: true,
        certifications: ["Vegan"],
    },
    {
        id: "dish010",
        name: "Capitaine Braisé",
        description: "Poisson capitaine entier braisé avec des épices et herbes, servi avec des légumes sautés.",
        price: 18.0,
        imageUrl: "/images/dishes/capitaine-braise.jpg",
        categoryId: "cat001", // Main Dishes
        averageRating: 4.8,
        ratingCount: 110,
        createdAt: "2025-04-20T11:30:00Z",
        updatedAt: "2025-05-09T10:00:00Z",
        orderCount: 300,
        isAvailable: true,
        certifications: ["Halal"],
    },
];