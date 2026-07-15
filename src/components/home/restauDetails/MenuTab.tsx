export interface Size {
  name: string;
  price: number;
}

import { useEffect, useState } from "react";
import { Search, Filter, Tag, Clock, Star, Users } from "lucide-react";
import { Modal } from "antd";
import { Dish } from "../../../types/dish";
import {  Filters } from "./RestaurantsDetails";
import { CartItem } from "../../../hooks/useOrder";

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

interface GroupedDishes {
  [key: string]: {
    name: string;
    dishes: Dish[];
  };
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
  const [ , setGroupedDishes] = useState<{ [key: string]: Dish[] }>({});
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Find available categories from dishes
  useEffect(() => {
    if (dishes && dishes.length > 0) {
      const uniqueCatIds = [...new Set(dishes.map((dish) => dish.categoryId))];
      const availableCats = categories.filter((cat) => uniqueCatIds.includes(cat.id));
      setAvailableCategories(availableCats);

      const grouped = dishes.reduce((acc, dish) => {
        if (!acc[dish.categoryId]) {
          acc[dish.categoryId] = [];
        }
        acc[dish.categoryId].push(dish);
        return acc;
      }, {} as { [key: string]: Dish[] });

      setGroupedDishes(grouped);
    }
  }, [dishes, categories]);

  const getFilteredDishes = (): Dish[] => {
    return dishes
      .filter((dish) => {
        if (selectedCategory !== "all" && dish.categoryId !== selectedCategory) return false;

        if (
          searchQuery &&
          !dish.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !dish.description.toLowerCase().includes(searchQuery.toLowerCase())
        )
          return false;

        if (filters.availability && !dish.isAvailable) return false;

        if (
          filters.certifications.length > 0 &&
          (!dish.certifications || !filters.certifications.every((cert) => dish.certifications?.includes(cert)))
        )
          return false;

        if (dish.price > filters.priceRange[1]) return false;

        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  };

  const getGroupedFilteredDishes = (): GroupedDishes => {
    const filteredDishes = getFilteredDishes();

    if (selectedCategory !== "all") {
      const categoryName = categories.find((c) => c.id === selectedCategory)?.name || "Plats";
      return {
        [selectedCategory]: {
          name: categoryName,
          dishes: filteredDishes,
        },
      };
    }

    return filteredDishes.reduce((acc, dish) => {
      const categoryId = dish.categoryId;
      const categoryName = categories.find((c) => c.id === categoryId)?.name || "Autres";

      if (!acc[categoryId]) {
        acc[categoryId] = {
          name: categoryName,
          dishes: [],
        };
      }

      acc[categoryId].dishes.push(dish);
      return acc;
    }, {} as GroupedDishes);
  };

  const groupedFilteredDishes = getGroupedFilteredDishes();

  const handleDishClick = (dish: Dish) => {
    setSelectedDish(dish);
    setIsModalOpen(true);
  };

  const addToCart = (dish: Dish) => {
    const existingItem = cart.find((item) => item.id === dish.id);
    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          id: dish.id,
          name: dish.name,
          price: dish.price,
          quantity: 1,
          imageUrl: dish.imageUrl,
          restaurantId: dish.restaurantId,
         } as CartItem,
      ]);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="bg-gray-50 p-4 min-h-screen">
      {/* Search and filters */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6 sticky top-0 z-20 border border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              className="pl-10 pr-4 py-2.5 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 transition-all"
              placeholder="Rechercher un plat..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Rechercher un plat"
            />
          </div>
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="flex items-center justify-center px-4 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
          >
            <Filter className="h-4 w-4 mr-2 text-orange-500" />
            <span className="text-sm font-medium">Filtres</span>
          </button>
        </div>
        {isFilterOpen && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-700 mb-2 block">Gamme de prix</label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="2000"
                    value={filters.priceRange[1]}
                    onChange={(e) => setFilters({ ...filters, priceRange: [0, parseInt(e.target.value)] })}
                    className="w-full h-2 bg-orange-100 rounded-full"
                    aria-label="Gamme de prix"
                  />
                  <span className="text-xs font-medium whitespace-nowrap">{filters.priceRange[1]}XOF</span>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700 mb-2 block">Certifications</label>
                <div className="flex flex-wrap gap-2">
                  {["Bio", "Vegan", "Halal", "Casher"].map((cert) => (
                    <button
                      key={cert}
                      className={`px-3 py-1.5 text-xs rounded-full border transition-all ${
                        filters.certifications.includes(cert)
                          ? "bg-orange-500 text-white border-orange-500"
                          : "border-gray-300 hover:bg-gray-50"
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
                <label className="text-xs font-medium text-gray-700 mb-2 block">Disponibilité</label>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="availability"
                    checked={filters.availability}
                    onChange={() => setFilters({ ...filters, availability: !filters.availability })}
                    className="h-4 w-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                    aria-label="Uniquement les plats disponibles"
                  />
                  <label htmlFor="availability" className="ml-2 text-xs text-gray-700">
                    Uniquement les plats disponibles
                  </label>
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setFilters({ priceRange: [0, 100], certifications: [], availability: true })}
                className="px-4 py-1.5 text-xs text-gray-700 hover:bg-gray-50 rounded-lg transition"
              >
                Réinitialiser
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Categories */}
      {loading || availableCategories.length === 0 ? (
        <div className="flex justify-center items-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-orange-500"></div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm p-3 mb-6 overflow-x-auto border border-gray-200">
          <div className="flex space-x-2 min-w-max">
            <button
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedCategory === "all" 
                  ? "bg-orange-500 text-white" 
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
              onClick={() => setSelectedCategory("all")}
            >
              Tous les plats
            </button>
            {availableCategories.map((category) => (
              <button
                key={category.id}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedCategory === category.id 
                    ? "bg-orange-500 text-white" 
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Dishes by category */}
      <div className="space-y-6">
        {loading ? (
          <div className="flex justify-center items-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500"></div>
          </div>
        ) : Object.keys(groupedFilteredDishes).length > 0 ? (
          Object.entries(groupedFilteredDishes).map(([categoryId, categoryData]) => (
            <div key={categoryId} className="space-y-3">
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-orange-500" />
                <h2 className="text-lg font-semibold text-gray-800">{categoryData.name}</h2>
                <div className="h-px flex-1 bg-gray-300 ml-2"></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categoryData.dishes.map((dish) => (
                  <div
                    key={dish.id}
                    onClick={() => handleDishClick(dish)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && handleDishClick(dish)}
                    className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all cursor-pointer group"
                  >
                    <div className="relative h-40">
                      <img
                        src={dish.imageUrl}
                        alt={dish.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {!dish.isAvailable && (
                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                          <span className="text-white font-medium">Non disponible</span>
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">{dish.name}</h3>
                      <p className="text-gray-600 text-sm mb-2 line-clamp-2">{dish.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-orange-500">{dish.price} XOF</span>
                        <div className="flex items-center gap-2">
                          {dish.averageRating && (
                            <div className="flex items-center gap-1">
                              <Star className="h-3 w-3 text-yellow-500 fill-current" />
                              <span className="text-xs text-gray-600">{dish.averageRating.toFixed(1)}</span>
                            </div>
                          )}
                          {dish.preparationTime && (
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3 text-gray-500" />
                              <span className="text-xs text-gray-600">{dish.preparationTime}min</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center border border-gray-200">
            <p className="text-gray-500">Aucun plat disponible.</p>
          </div>
        )}
      </div>

      {/* Dish Details Modal */}
      <Modal
        title={null}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={[]}
        width={600}
        centered
      >
        {selectedDish && (
          <div className="space-y-4">
            <div className="relative h-64 rounded-lg overflow-hidden">
              <img
                src={selectedDish.imageUrl}
                alt={selectedDish.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-bold text-gray-900">{selectedDish.name}</h2>

              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-orange-500">{selectedDish.price} XOF</span>
                <div className="flex items-center gap-4">
                  {selectedDish.averageRating && (
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="text-sm text-gray-600">
                        {selectedDish.averageRating.toFixed(1)} ({selectedDish.ratingCount} avis)
                      </span>
                    </div>
                  )}
                  {selectedDish.preparationTime && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-600">{selectedDish.preparationTime} min</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">{selectedDish.orderCount} commandes</span>
                  </div>
                </div>
              </div>

              <p className="text-gray-700">{selectedDish.description}</p>

              {selectedDish.ingredients && selectedDish.ingredients.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Ingrédients</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedDish.ingredients.map((ingredient, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                      >
                        {ingredient}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedDish.certifications && selectedDish.certifications.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Certifications</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedDish.certifications.map((cert, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full"
                      >
                        {cert}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4">
                <button
                  onClick={() => addToCart(selectedDish)}
                  disabled={!selectedDish.isAvailable}
                  className={`w-full py-3 px-4 rounded-lg font-semibold transition-all ${
                    selectedDish.isAvailable
                      ? "bg-orange-500 text-white hover:bg-orange-600"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  {selectedDish.isAvailable ? "Ajouter au panier" : "Non disponible"}
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MenuTab;