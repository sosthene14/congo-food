import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useRestaurantStore } from "../../../store/useRestaurantStore";
import { useCategoryStore } from "../../../store/useCategoryStore";
import MenuTab from "./MenuTab";
import RestaurantHeader from "./RestaurantHeader";
import TabsNavigation from "./TabsNavigation";
import AboutTab from "./AboutTab";
import ReviewsTab from "./ReviewTab";
import Cart from './Cart';
import { API_URL } from "../../../services/api";
import { useRestaurant } from "../../../hooks/useRestaurant";
import Header from "../../layout/Header";
import { useCategoryApi } from "../../../hooks/useCategories";
import { Dish } from "../../../types/dish";

// TypeScript Interfaces
export interface CustomizationChoice {
  id: string;
  name: string;
  price?: number;
}

export interface CustomizationOption {
  id: string;
  name: string;
  isRequired: boolean;
  options: CustomizationChoice[];
}

export interface PriceOption {
  price: number;
  description?: string;
}

 
export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

interface CartItem {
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


export interface Filters {
  priceRange: [number, number];
  certifications: string[];
  availability: boolean;
}

const RestaurantOrderingSystem = () => {
  // States
  const [selectedTab, setSelectedTab] = useState<string>("menu");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [ , setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [dishHighlighted, setDishHighlighted] = useState<boolean>(false);
  
 
  
  // Hooks
  const { restautName } = useParams<{ restautName: string }>();
  const { restaurants } = useRestaurantStore();
  const { categories } = useCategoryStore();
  const { fetchRestaurantOpenDeliveryPrices } = useRestaurant();
  const [searchParams, setSearchParams] = useSearchParams();
  const { fetchCategories } = useCategoryApi();
  const { fetchRestaurants } = useRestaurant();
  
  // Récupérer des paramètres spécifiques
  const dishName = searchParams.get('dishName');

  const [filters, setFilters] = useState<Filters>({
    priceRange: [0, 2000],
    certifications: [],
    availability: true,
  });

  // Effect pour gérer le paramètre dishName
  useEffect(() => {
    if (dishName && !dishHighlighted) {
      // Décoder le nom du plat
      const decodedDishName = decodeURIComponent(dishName);
      
      // Mettre à jour la recherche
      setSearchQuery(decodedDishName);
      
      // S'assurer qu'on est sur l'onglet menu
      setSelectedTab("menu");
      
      console.log('Plat recherché:', decodedDishName);
    }
  }, []);

  // Effect pour scroller vers le plat une fois les plats chargés
  useEffect(() => {
    if (dishName && dishes.length > 0 && !dishHighlighted) {
      const decodedDishName = decodeURIComponent(dishName);
      
      // Attendre un peu que le DOM soit mis à jour
      setTimeout(() => {
        scrollToDish(decodedDishName);
        setDishHighlighted(true);
      }, 500);
    }
  }, [dishes, dishName, dishHighlighted]);

  // Fonction pour scroller vers un plat spécifique
  const scrollToDish = (targetDishName: string) => {
    // Chercher le plat par nom (case insensitive)
    const targetDish = dishes.find(dish => 
      dish.name.toLowerCase() === targetDishName.toLowerCase()
    );

    if (targetDish) {
      // Trouver la catégorie du plat et la sélectionner
      setSelectedCategory(targetDish.categoryId);
      
      // Attendre que la catégorie soit mise à jour puis scroller
      setTimeout(() => {
        const dishElement = document.querySelector(`[data-dish-name="${targetDish.name}"]`);
        if (dishElement) {
          dishElement.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
          });
          
          // Ajouter un effet de surbrillance temporaire
          dishElement.classList.add('ring-2', 'ring-orange-500', 'ring-offset-2');
          setTimeout(() => {
            dishElement.classList.remove('ring-2', 'ring-orange-500', 'ring-offset-2');
          }, 3000);
        }
      }, 300);
    }
  };

  // Fonction pour nettoyer les paramètres de query
  const clearDishParam = () => {
    const params = new URLSearchParams(searchParams);
    params.delete('dishName');
    setSearchParams(params);
    setDishHighlighted(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const getRestaurant = async () => {
    await fetchRestaurants();
  };

  useEffect(() => {
    getRestaurant();
  }, []);

  const restaurant = restaurants?.find((i) => i?.customId === restautName);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    if (restaurant) {
      try {
        const dishesResponse = await fetch(`${API_URL}/dishes/by-restaurant/${encodeURIComponent(restaurant.customId as string)}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });
        
        if (!dishesResponse.ok) throw new Error(`HTTP error! status: ${dishesResponse.status}`);
        
        const dishesData: Dish[] = await dishesResponse.json();
        setDishes(dishesData);

        // Fetch reviews (mocked API call)
        const reviewsResponse = await fetch(`${API_URL}/reviews/${encodeURIComponent(restaurant.restaurantName)}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });
        
        if (!reviewsResponse.ok) throw new Error(`HTTP error! status: ${reviewsResponse.status}`);
        
        const reviewsData: Review[] = await reviewsResponse.json();
        setReviews(reviewsData);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Erreur lors de la récupération des données";
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    }
  };

  // Fetch dishes and reviews
  useEffect(() => {
    if (restaurant?.customId) {
      fetchData();
      fetchRestaurantOpenDeliveryPrices(restaurant.id as string);
    }
  }, [restaurant?.customId]);

  // Effect pour nettoyer les paramètres quand on change d'onglet

  return (
    <div>
      <Header />
      <div className="fixed z-50 right-0">
        <Cart 
          cart={cart} 
          setCart={setCart} 
          isCartOpen={isCartOpen} 
          setIsCartOpen={setIsCartOpen} 
        />
      </div>
      
      <div className="">
        {/* Main content */}
        <div className="flex-1 p-6 w-auto xl:w-[70%]">
          <RestaurantHeader restaurant={restaurant} />
          <TabsNavigation selectedTab={selectedTab} setSelectedTab={setSelectedTab} />

          {selectedTab === "menu" && (
            <MenuTab
              dishes={dishes as Dish[]}
              categories={categories}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              searchQuery={searchQuery}
              setSearchQuery={(query) => {
                setSearchQuery(query);
                // Si l'utilisateur modifie la recherche manuellement, nettoyer les paramètres
                if (dishName && query !== decodeURIComponent(dishName)) {
                  clearDishParam();
                }
              }}
              filters={filters}
              setFilters={setFilters}
              cart={cart}
              setCart={setCart}
              loading={loading}
            />
          )}
          {selectedTab === "about" && <AboutTab restaurant={restaurant} />}
          {selectedTab === "reviews" && <ReviewsTab reviews={reviews} />}
        </div>
      </div>
    </div>
  );
};

export default RestaurantOrderingSystem;