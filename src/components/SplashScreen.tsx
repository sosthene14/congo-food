import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import useAuthStore, { User } from "../store/authStore";
import { logo } from "../assets/images/image"; // Replace with your actual logo
import { useDishStore } from "../store/useDishStore";
import useUser from "../hooks/useUser";
import RestaurantForm from "../pages/WelcomeRestaut";
import { RestauDashBoard } from "./restaurantDashBoard/RestauDashBoard";
import { useRestaurant } from "../hooks/useRestaurant";
import { getUserLocation } from "../types/lib";
import { useLocationStore } from "../store/useLocationStore";
import useOrders from "../hooks/useOrder";
import { useIngredients } from "../hooks/useIngredients";
import useCities from "../hooks/useCities";
import { useCategoryApi } from "../hooks/useCategories";

interface AuthStore {
  user: User | null;
}

interface DishStore {
  fetchDishes: () => Promise<void>;
  loading: boolean;
}

interface SplashScreenProps {
  children: React.ReactNode;
}

const SplashScreen = ({ children }: SplashScreenProps) => {
  const [loading, setLoading] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const [contentVisible, setContentVisible] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  const { user } = useAuthStore() as AuthStore;
  const navigate = useNavigate();
  const location = useLocation();
  const { fetchDishes, loading: dishesLoading } = useDishStore() as DishStore;
  const { getUserById, isLoading: userLoading } = useUser();
  const { setUserLocation } = useLocationStore();
  const { getAllRestautOrders } = useOrders();
  const {getIngredients} = useIngredients()
  const {getDeliveryPrices} = useCities()

  const hasFetchedUser = useRef(false);
  const maxLoadingTime = 5000; // 5 seconds max loading time

    const {fetchCategories} = useCategoryApi()
    const { fetchRestaurants } = useRestaurant();
    const {getCities} = useCities()
  
  
    useEffect(()=>{
      fetchCategories()
      fetchRestaurants()
      getCities()
      
    },[])

  // Fetch user location
  useEffect(() => {
    getUserLocation()
      .then((pos) =>
        setUserLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        })
      )
      .catch((err) => console.error('Erreur localisation :', err.message));
  }, [setUserLocation]);

  // Fetch all necessary data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Always fetch restaurants data
        
        // Fetch user-specific data if user exists and is a restaurant
        if (user && user.role === "restaurant" && !hasFetchedUser.current) {
          hasFetchedUser.current = true;
          const promises = [
            fetchDishes(),
            getUserById(user.id),
            getAllRestautOrders(user.id),
            getIngredients(),
            getDeliveryPrices()
          ];
          await Promise.all(promises);
        }
        
        // Mark data as loaded
        setDataLoaded(true);
      } catch (error) {
        console.error("Error fetching data:", error);
        // Still mark as loaded even if there's an error to avoid infinite loading
        setDataLoaded(true);
      }
    };

    fetchData();
  }, [user]);

  // Handle splash screen animation and navigation
  useEffect(() => {
    // Start content animation
    const contentTimer = setTimeout(() => setContentVisible(true), 100);

    // Check if all data is loaded or max time is reached
    const checkLoading = () => {
      const allDataLoaded = dataLoaded && (!user || 
        (user.role !== "restaurant" || (!dishesLoading && !userLoading)));
      
      if (allDataLoaded) {
        setFadeOut(true);
        setTimeout(() => {
          setLoading(false);
          // We allow all routes - no more redirects to home
          // NotFoundPage will be shown by the router for invalid routes
        }, 500); // Match fade-out duration
      }
    };

    // Poll for loading completion
    const pollInterval = setInterval(checkLoading, 100);

    // Fallback timeout to prevent infinite loading
    const maxTimer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => {
        setLoading(false);
        // We allow all routes - no more redirects to home
        // NotFoundPage will be shown by the router for invalid routes
      }, 500);
    }, maxLoadingTime);

    return () => {
      clearTimeout(contentTimer);
      clearTimeout(maxTimer);
      clearInterval(pollInterval);
    };
  }, [dataLoaded, user, dishesLoading, userLoading, navigate, location.pathname]);

  // Check if user is authenticated for restricted paths
  useEffect(() => {
    // Only run this when loading is finished to avoid redirects during load
    if (!loading && !user) {
      // These routes specifically require authentication
      const authRequiredRoutes = ["/dashboard", "/profile", "/orders", "/settings"];
      
      // If current path requires auth and user is not logged in, redirect to login
      if (authRequiredRoutes.some(route => location.pathname === route)) {
        navigate("/login", { replace: true, state: { from: location.pathname } });
      }
    }
  }, [loading, user, location.pathname, navigate]);

  // Render appropriate component after loading
  if (!loading) {
    if (user?.role === "restaurant") {
      // Only render RestauDashBoard if restaurantName exists and has length
      if (user.restaurantName && user.restaurantName.length > 0) {
        return <RestauDashBoard />;
      } else {
        return <RestaurantForm />;
      }
    } else {
      return <>{children}</>;
    }
  }
  
  // Render splash screen while loading
  return (
    <div
      className={`fixed inset-0 flex flex-col items-center justify-center bg-orange-500 z-50 transition-opacity duration-500 ease-in-out ${
        fadeOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <div
        className={`flex flex-col items-center transform transition-all duration-700 ease-out ${
          contentVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        {/* Logo */}
        <div className="relative w-24 h-24 flex items-center justify-center">
          <img
            src={logo}
            alt="Congo Resto Logo"
            className="w-20 h-20 object-contain"
            onError={() => console.error("Failed to load logo")}
          />
          {/* Rotating loader around logo */}
          <div className="absolute inset-0 animate-spin-slow">
            <div className="w-full h-full border-4 border-t-transparent border-white rounded-full" />
          </div>
        </div>

        {/* Text */}
        <div className="mt-6 text-center">
          <h1 className="text-3xl font-bold text-white tracking-wide font-sans">
            Congo Resto
          </h1>
          <p className="mt-2 text-sm text-white/80">
            Découvrez les saveurs du Congo
          </p>
        </div>
      </div>

      {/* Loading Indicator */}
      <div className="mt-8">
        <div className="w-8 h-8 border-4 border-t-white border-orange-300 rounded-full animate-spin" />
      </div>
    </div>
  );
};

export default SplashScreen;