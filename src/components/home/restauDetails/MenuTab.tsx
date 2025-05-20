import { useEffect, useState } from "react";
import { Search, Filter, Tag } from "lucide-react";
import { Dish } from "../../../types/dish";
import { CartItem, Filters } from "./RestaurantsDetails";
import DishCard from "./DishCard";

interface MenuTabProps {
  dishes: Dish[];
  categories: { id: string; name: string }[];
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filters: Filters;
  setFilters: (filters: Filters) => void;
  cart: CartItem[];
  setCart: (cart: CartItem[]) => void;
  loading: boolean;
}

const MenuTab = ({
  dishes,
  categories,
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  setSearchQuery,
  filters,
  setFilters,
  cart,
  setCart,
  loading,
}: MenuTabProps) => {
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
  const [availableCategories, setAvailableCategories] = useState<{ id: string; name: string }[]>([]);
  const [groupedDishes, setGroupedDishes] = useState<{[key: string]: Dish[]}>({});

  // Find available categories from dishes
  useEffect(() => {
    if (dishes && dishes.length > 0) {
      // Get unique category IDs from dishes
      const uniqueCatIds = [...new Set(dishes.map(dish => dish.categoryId))];
      
      // Filter categories based on available dishes
      const availableCats = categories.filter(cat => uniqueCatIds.includes(cat.id));
      setAvailableCategories(availableCats);
      
      // Group dishes by category for display
      const grouped = dishes.reduce((acc, dish) => {
        if (!acc[dish.categoryId]) {
          acc[dish.categoryId] = [];
        }
        acc[dish.categoryId].push(dish);
        return acc;
      }, {} as {[key: string]: Dish[]});
      
      setGroupedDishes(grouped);
    }
  }, [dishes, categories]);

  const getFilteredDishes = (): Dish[] => {
    return dishes
      ?.filter((dish) => {
        if (selectedCategory !== "all" && dish?.categoryId !== selectedCategory) return false;

        if (
          searchQuery &&
          !dish?.name?.toLowerCase()?.includes(searchQuery.toLowerCase()) &&
          !dish?.description?.toLowerCase()?.includes(searchQuery.toLowerCase())
        )
          return false;

        if (filters.availability && !dish?.isAvailable) return false;

        if (
          filters.certifications.length > 0 &&
          (!dish?.certifications || !filters.certifications.every((cert) => dish?.certifications?.includes(cert)))
        )
          return false;

        return true;
      })
      ?.sort((a, b) => a?.name?.localeCompare(b?.name)) ?? [];
  };

  // Group filtered dishes by category
  const getGroupedFilteredDishes = () => {
    const filteredDishes = getFilteredDishes();
    
    // If a specific category is selected, only show that category
    if (selectedCategory !== "all") {
      const categoryName = categories.find(c => c.id === selectedCategory)?.name || "Plats";
      return {
        [selectedCategory]: {
          name: categoryName,
          dishes: filteredDishes
        }
      };
    }
    
    // Otherwise group by category
    return filteredDishes.reduce((acc, dish) => {
      const categoryId = dish.categoryId;
      const categoryName = categories.find(c => c.id === categoryId)?.name || "Autres";
      
      if (!acc[categoryId]) {
        acc[categoryId] = {
          name: categoryName,
          dishes: []
        };
      }
      
      acc[categoryId].dishes.push(dish);
      return acc;
    }, {} as {[key: string]: {name: string, dishes: Dish[]}});
  };

  const groupedFilteredDishes = getGroupedFilteredDishes();

  return (
    <div className="bg-gray-50 p-4 min-h-screen">
      {/* Search and filters */}
      <div className="bg-white rounded-xl shadow-md p-5 mb-6 backdrop-blur-sm bg-white/90 sticky top-0 z-20">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              className="pl-12 pr-4 py-3.5 w-full border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500 bg-gray-50 transition-all"
              placeholder="Rechercher un plat..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="flex items-center justify-center px-6 py-3.5 border border-gray-200 rounded-full hover:bg-gray-50 transition-all hover:shadow-sm"
          >
            <Filter className="h-5 w-5 mr-2 text-orange-500" />
            <span className="font-medium">Filtres</span>
          </button>
        </div>
        {isFilterOpen && (
          <div className="mt-6 pt-6 border-t border-gray-200 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Gamme de prix</label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="2000"
                    value={filters.priceRange[1]}
                    onChange={(e) => setFilters({ ...filters, priceRange: [0, parseInt(e.target.value)] })}
                    className="w-full h-2 bg-orange-100 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-orange-500"
                  />
                  <span className="text-sm font-medium">{filters.priceRange[1]}XAF</span>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Certifications</label>
                <div className="flex flex-wrap gap-2">
                  {["Bio", "Vegan", "Halal", "Casher"].map((cert) => (
                    <button
                      key={cert}
                      className={`px-4 py-2 text-sm rounded-full border transition-all ${
                        filters.certifications.includes(cert)
                          ? "bg-orange-500 text-white border-orange-500 shadow-sm"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                      onClick={() => {
                        const newCerts = filters.certifications.includes(cert)
                          ? filters.certifications.filter((c) => c !== cert)
                          : [...filters.certifications, cert];
                        setFilters({ ...filters, certifications: newCerts });
                      }}
                    >
                      {cert}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Disponibilité</label>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="availability"
                    checked={filters.availability}
                    onChange={() => setFilters({ ...filters, availability: !filters.availability })}
                    className="h-5 w-5 rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                  />
                  <label htmlFor="availability" className="ml-3 text-sm text-gray-700">
                    Afficher uniquement les plats disponibles
                  </label>
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setFilters({ priceRange: [0, 100], certifications: [], availability: true })}
                className="px-6 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-full transition"
              >
                Réinitialiser
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Categories */}
      <div className="bg-white rounded-xl shadow-md p-4 mb-6 overflow-x-auto">
        <div className="flex space-x-3 min-w-max">
          <button
            className={`px-6 py-3 rounded-full text-sm font-medium transition-all ${
              selectedCategory === "all" 
                ? "bg-orange-500 text-white shadow-md" 
                : "bg-gray-50 text-gray-700 hover:bg-gray-100 hover:shadow-sm"
            }`}
            onClick={() => setSelectedCategory("all")}
          >
            Tous les plats
          </button>
          {availableCategories.map((category) => (
            <button
              key={category?.id}
              className={`px-6 py-3 rounded-full text-sm font-medium transition-all ${
                selectedCategory === category?.id 
                  ? "bg-orange-500 text-white shadow-md" 
                  : "bg-gray-50 text-gray-700 hover:bg-gray-100 hover:shadow-sm"
              }`}
              onClick={() => setSelectedCategory(category?.id)}
            >
              {category?.name}
            </button>
          ))}
        </div>
      </div>

      {/* Dishes by category */}
      <div className="space-y-8">
        {loading ? (
          <div className="flex justify-center items-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
          </div>
        ) : Object.keys(groupedFilteredDishes).length > 0 ? (
          Object.entries(groupedFilteredDishes).map(([categoryId, categoryData]) => (
            <div key={categoryId} className="space-y-4">
              <div className="flex items-center gap-2 pl-2">
                <Tag className="h-5 w-5 text-orange-500" />
                <h2 className="text-xl font-semibold text-gray-800">{categoryData.name}</h2>
                <div className="h-px flex-1 bg-gray-200 ml-2"></div>
              </div>
              <div className="space-y-6">
                {categoryData.dishes.map((dish) => (
                  <DishCard key={dish?.id} dish={dish} cart={cart} setCart={setCart} />
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-xl shadow-md p-8 text-center">
            <p className="text-gray-500">Aucun plat ne correspond à vos critères de recherche.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuTab;