export interface Category {
    id: string;
    name: string;
    description?: string;
    imageUrl?: string;
    createdAt: string;
    updatedAt: string;
    isActive: boolean;
    imageFile: File | null;
}

export const mockCategories: Category[] = [
    {
        id: "cat001",
        name: "Plats Principaux",
        description: "Découvrez nos plats principaux riches en saveurs congolaises, parfaits pour un repas copieux.",
        imageUrl: "/images/categories/plats-principaux.jpg",
        createdAt: "2025-03-01T08:00:00Z",
        updatedAt: "2025-05-09T09:00:00Z",
        isActive: true,
        imageFile: null,
    },
    {
        id: "cat002",
        name: "Accompagnements",
        description: "Des accompagnements traditionnels pour compléter votre repas, comme le pondu et le madesu.",
        imageUrl: "/images/categories/accompagnements.jpg",
        createdAt: "2025-03-05T10:00:00Z",
        updatedAt: "2025-05-08T12:00:00Z",
        isActive: true,
        imageFile: null,
    },
    {
        id: "cat003",
        name: "Entrées",
        description: "Petites bouchées pour ouvrir l'appétit, inspirées des recettes congolaises.",
        imageUrl: "/images/categories/entrees.jpg",
        createdAt: "2025-03-10T09:30:00Z",
        updatedAt: "2025-05-07T14:00:00Z",
        isActive: true,
        imageFile: null,
    },
    {
        id: "cat004",
        name: "Boissons",
        description: "Boissons rafraîchissantes, y compris des jus locaux et des sodas.",
        imageUrl: "/images/categories/boissons.jpg",
        createdAt: "2025-03-15T11:00:00Z",
        updatedAt: "2025-05-06T10:00:00Z",
        isActive: true,
        imageFile: null,
    },
    {
        id: "cat005",
        name: "Desserts",
        description: "Terminez votre repas avec des douceurs congolaises et internationales.",
        imageUrl: "/images/categories/desserts.jpg",
        createdAt: "2025-03-20T12:00:00Z",
        updatedAt: "2025-05-05T15:00:00Z",
        isActive: true,
        imageFile: null,
    },
    {
        id: "cat006",
        name: "Plats Végétariens",
        description: "Une sélection de plats sans viande, riches en saveurs végétales.",
        imageUrl: "/images/categories/plats-vegetariens.jpg",
        createdAt: "2025-04-01T09:00:00Z",
        updatedAt: "2025-05-04T11:30:00Z",
        isActive: true,
        imageFile: null,
    },
    {
        id: "cat007",
        name: "Spécialités Poisson",
        description: "Poissons frais préparés selon les traditions congolaises.",
        imageUrl: "/images/categories/poisson.jpg",
        createdAt: "2025-04-05T10:00:00Z",
        updatedAt: "2025-05-03T13:00:00Z",
        isActive: true,
        imageFile: null,
    },
    {
        id: "cat008",
        name: "Menu Enfant",
        description: "Repas adaptés aux plus jeunes, savoureux et équilibrés.",
        imageUrl: "/images/categories/menu-enfant.jpg",
        createdAt: "2025-04-10T08:30:00Z",
        updatedAt: "2025-05-02T12:00:00Z",
        isActive: true,
        imageFile: null,
    },
    {
        id: "cat009",
        name: "Promotions",
        description: "Offres spéciales et plats à prix réduit pour un temps limité.",
        imageUrl: "/images/categories/promotions.jpg",
        createdAt: "2025-04-15T11:00:00Z",
        updatedAt: "2025-05-01T14:00:00Z",
        isActive: false, // Temporarily inactive
        imageFile: null,
    },
    {
        id: "cat010",
        name: "Plats de Fête",
        description: "Plats spéciaux pour les occasions festives et les grands rassemblements.",
        imageUrl: "/images/categories/plats-fete.jpg",
        createdAt: "2025-04-20T09:00:00Z",
        updatedAt: "2025-05-09T10:00:00Z",
        isActive: true,
        imageFile: null,
    },
];