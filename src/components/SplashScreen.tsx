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
  const { user } = useAuthStore() as AuthStore;
  const navigate = useNavigate();
  const location = useLocation();
  const { fetchDishes, loading: dishesLoading } = useDishStore() as DishStore;
  const { getUserById, isLoading: userLoading } = useUser();
  const {fetchRestaurants} = useRestaurant()
  const {setUserLocation} = useLocationStore()
  const {getAllRestautOrders} = useOrders()

  const hasFetchedUser = useRef(false);
  const maxLoadingTime = 5000; // 5 seconds max loading time

  // Fetch data and track loading states
  useEffect(() => {
    
    const fetchData = async () => {
      try {
        // Always fetch categories
        // const categoriesPromise = fetchCategories();

        // Fetch user details and dishes for restaurant role
        if (user && user.role === "restaurant" && !hasFetchedUser.current) {
          hasFetchedUser.current = true;
          const dishesPromise = fetchDishes();
          const orders = getAllRestautOrders(user.id)
          const userPromise = getUserById(user.id);
          await Promise.all([dishesPromise, userPromise,orders]);
        } else {
          // await categoriesPromise;
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        // Continue to hide splash screen even if there's an error
      }
    };

    fetchData();
  }, [user]);

  useEffect(() => {
    const fetchCategoriesData = async () => {
      try {
        if (!loading) {
          await fetchRestaurants()
        }
      
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategoriesData();
  }
  , []);



  useEffect(() => {
    getUserLocation()
      .then((pos) =>
        setUserLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        })
      )
      .catch((err) => console.error('Erreur localisation :', err.message));
  }, []);

  // Animation and loading effect
  useEffect(() => {
    // Start content animation
    const contentTimer = setTimeout(() => setContentVisible(true), 100);

    // Check if all data is loaded or max time is reached
    const checkLoading = () => {
      const allDataLoaded = (!user || (user.role !== "restaurant" || (!dishesLoading && !userLoading)));
      if (allDataLoaded) {
        setFadeOut(true);
        setTimeout(() => {
          setLoading(false);
          // Define public routes
          const publicRoutes = ["/", "/login", "/register","/restaurants/details/Mandarine"];
          if (!user && !publicRoutes.includes(location.pathname)) {
            navigate("/", { replace: true });
          }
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
        const publicRoutes = ["/", "/login", "/register","/restaurants/details/Mandarine"];
        if (!user && !publicRoutes.includes(location.pathname)) {
          navigate("/", { replace: true });
        }
      }, 500);
    }, maxLoadingTime);

    return () => {
      clearTimeout(contentTimer);
      clearTimeout(maxTimer);
      clearInterval(pollInterval);
    };
  }, [ user, dishesLoading, userLoading]);

  if (!loading) {
     if (user?.role === "restaurant" && user?.restaurantName?.length > 0) {
      return <RestauDashBoard />;
    }
    else if (user?.role === "restaurant" && user?.restaurantName === undefined) {
        return <RestaurantForm />
      }
     
      else {
        return <>{children}</>;
  
      }
      
    }
  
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