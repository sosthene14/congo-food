import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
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

interface Dish {
  id: string;
  name: string;
  description: string;
  price?: number;
  multiPrice?: PriceOption[];
  imageUrl?: string;
  categoryId: string;
  isAvailable: boolean;
  preparationTime?: number;
  certifications?: string[];
  customizationOptions?: CustomizationOption[];
  isSharedOption?: boolean;
}



export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface CartItem extends Dish {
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
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
   const { restautName } = useParams<{ restautName: string }>();
  const { restaurants } = useRestaurantStore();
  const { categories } = useCategoryStore();

   const {fetchCategories} = useCategoryApi()
  
    useEffect(()=>{
      fetchCategories()
    },[])

    const {fetchRestaurants} = useRestaurant()
  
    const getRestaut =  async () =>{
      await fetchRestaurants()
    }
  
  useEffect(()=>{
    getRestaut()
  },[])

  
  const [filters, setFilters] = useState<Filters>({
    priceRange: [0, 2000],
    certifications: [],
    availability: true,
  });



 
 
  const restaurant = restaurants?.find((i) => i?.restaurantName === restautName);

    const fetchData = async () => {
        setLoading(true);
        setError(null);
       if (restaurant){
         try {
         dishes
          const dishesResponse = await fetch(`${API_URL}/dishes/${encodeURIComponent(restaurant.restaurantName)}`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          });
          if (!dishesResponse.ok) throw new Error(`HTTP error! status: ${dishesResponse.status}`);
          const dishesData: Dish[] = await dishesResponse.json();
          setDishes(dishesData);
 setLoading(false);
          // Fetch reviews (mocked API call)
          const reviewsResponse = await fetch(`${API_URL}/reviews/${encodeURIComponent(restaurant.restaurantName)}`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          });
          if (!reviewsResponse.ok) throw new Error(`HTTP error! status: ${reviewsResponse.status}`);
          const reviewsData: Review[] = await reviewsResponse.json();
          setReviews(reviewsData);
           setLoading(false);
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : "Erreur lors de la récupération des données";
          setError(errorMessage);
           setLoading(false);
        } finally {
          setLoading(false);
        }
       }
      };

  // Fetch dishes and reviews
  useEffect(() => {
    if (restaurant?.restaurantName) {
    console.log("fetc")
      fetchData();
    }
  }, [restaurant?.restaurantName]);

  return (
    <div>
          <Header />
   <div className="fixed z-50 right-0">
      <Cart cart={cart} setCart={setCart} isCartOpen={isCartOpen} setIsCartOpen={setIsCartOpen} />

</div>
          <div className="">
          

      {/* Main content */}
      <div className="flex-1 p-6 w-auto xl:w-[70%]">
        {error && (
          <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg">
            <p>{error}</p>
            <button
              onClick={() => restaurant?.restaurantName && fetchData()}
              className="mt-2 text-sm underline"
            >
              Réessayer
            </button>
          </div>
        )}

        <RestaurantHeader restaurant={restaurant} />
        <TabsNavigation selectedTab={selectedTab} setSelectedTab={setSelectedTab} />

        {selectedTab === "menu" && (
          <MenuTab
            dishes={dishes}
            categories={categories}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filters={filters}
            setFilters={setFilters}
            cart={cart}
            setCart={setCart}
            loading={loading}
          />
        )}
        {selectedTab === "about" && <AboutTab restaurant={restaurant} />}
        {/* {selectedTab === "shared" && <SharedOptionsTab dishes={dishes} cart={cart} setCart={setCart} />} */}
        {selectedTab === "reviews" && <ReviewsTab reviews={reviews} />}
      </div>
   
      <div>

      </div>

    </div>
    </div>
    
  );
};

export default RestaurantOrderingSystem;