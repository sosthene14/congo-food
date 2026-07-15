import { useState, useRef, useEffect } from 'react';
import { Search, MapPin, Clock, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDishes } from '../../hooks/useDish';
import { Dish } from '../../types/dish';
import images from '../../assets/images/image';
import { Restaurant } from '../../store/useRestaurantStore';

 
const Hero = () => {
  // Options pour le sélecteur de mode de livraison
  const deliveryOptions = [
    { value: 'delivery', label: 'Livraison à domicile' },
    { value: 'pickup', label: 'À emporter' },
  ];

  const [deliveryMethod, ] = useState(deliveryOptions[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [dishResults, setDishResults] = useState<Dish[]>([]);
  const [restaurantResults, setRestaurantResults] = useState<Restaurant[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const { searchDishes } = useDishes();
  const navigate = useNavigate();

 

  const handleSearchDish = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setSearchQuery(value);

    if (value.length < 2) {
      setDishResults([]);
      setRestaurantResults([]);
      setShowSearchResults(false);
      return;
    }

    setIsSearching(true);
    setShowSearchResults(true);

    try {
      const res = await searchDishes(value);
      setDishResults(res.data.dishes || []);
      setRestaurantResults(res.data.restaurants || []);
    } catch (error) {
      console.error('Erreur lors de la recherche:', error);
      setDishResults([]);
      setRestaurantResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleDishClick = (dish: Dish) => {
    const dishName = encodeURIComponent(dish.name);
    navigate(`/restaurants/details/${dish.customId}?dishName=${dishName}`);
    setShowSearchResults(false);
    setSearchQuery('');
    setDishResults([]);
    setRestaurantResults([]);
  };

  const handleRestaurantClick = (restaurant: Restaurant) => {
    navigate(`/restaurants/details/${restaurant.customId}`);
    setShowSearchResults(false);
    setSearchQuery('');
    setDishResults([]);
    setRestaurantResults([]);
  };

  const handleSearchFocus = () => {
    setSearchFocused(true);
    if (searchQuery.length >= 2 && (dishResults.length > 0 || restaurantResults.length > 0)) {
      setShowSearchResults(true);
    }
  };

  const handleSearch = () => {
    console.log('Recherche avec:', { deliveryMethod, searchQuery });
  };

  // Gestion du clic en dehors
  const handleClickOutside = (event: MouseEvent) => {
    if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
      setShowSearchResults(false);
      setSearchFocused(false);
    }
  };

  // Ajouter et nettoyer l'écouteur d'événements pour les clics en dehors
  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="relative overflow-hidden">
      {/* Images de fond stylisées */}
      <div className="absolute inset-0 z-0">
        <div className="grid grid-cols-2 md:grid-cols-4 h-full">
          <div className="bg-cover bg-center opacity-50" style={{ backgroundImage: `url(${images[0].src})` }}></div>
          <div className="bg-cover bg-center opacity-50" style={{ backgroundImage: `url(${images[1].src})` }}></div>
          <div className="hidden md:block bg-cover bg-center opacity-50" style={{ backgroundImage: `url(${images[2].src})` }}></div>
          <div className="hidden md:block bg-cover bg-center opacity-50" style={{ backgroundImage: `url(${images[3].src})` }}></div>
        </div>
      </div>

      {/* Overlay pour assurer la lisibilité du texte */}
      <div style={{ backgroundImage: `linear-gradient(to bottom, rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.3))` }} className="absolute inset-0 bg-black/20 via-black/20 to-black/70 z-0"></div>

      {/* Contenu principal du Hero */}
      <div className="relative z-10 py-16 px-4 md:py-32">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
              La <span className="text-orange-500">gastronomie</span> locale,<br />
              livrée chez vous
            </h1>
            <p className="text-lg md:text-xl text-gray-200 max-w-2xl mx-auto">
              Découvrez les meilleurs restaurants de votre quartier. Des plats authentiques préparés avec passion,
              de la cuisine traditionnelle aux saveurs exotiques.
            </p>
          </div>

          {/* Formulaire de recherche avec React Select */}
          <div className="bg-white p-5 md:p-8 rounded-xl shadow-xl max-w-3xl mx-auto">
            <div className="flex  justify-between gap-4 items-center">
              {/* Sélecteur de mode de livraison avec React Select */}
      

              {/* Champ de recherche de plats */}
              <div className="md:col-span-5 relative w-full" ref={searchRef}>
                <label className="block text-sm font-medium text-gray-700 mb-2 text-center">
                  Rechercher un plat ou restaurant
                </label>
                <div className="relative w-full">
                  <Search className="absolute left-3 top-3.5 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Ex: Pizza, Sushi, Burger..."
                    className={`w-full py-3 px-4 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all ${
                      searchFocused ? 'ring-2 ring-orange-500' : ''
                    }`}
                    value={searchQuery}
                    onChange={handleSearchDish}
                    onFocus={handleSearchFocus}
                    aria-label="Rechercher un plat ou restaurant"
                  />
                </div>

                {/* Résultats de recherche */}
                {showSearchResults && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-200 max-h-80 overflow-y-auto z-50">
                    {isSearching ? (
                      <div className="flex items-center justify-center py-6">
                        <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-orange-500"></div>
                        <span className="ml-2 text-sm text-gray-600">Recherche en cours...</span>
                      </div>
                    ) : (dishResults.length > 0 || restaurantResults.length > 0) ? (
                      <div className="py-2">
                        {/* Restaurants Section */}
                        {restaurantResults.length > 0 && (
                          <>
                            <div className="px-4 py-2 text-xs font-medium text-gray-500 border-b border-gray-100">
                              {restaurantResults.length} restaurant{restaurantResults.length > 1 ? 's' : ''} trouvé{restaurantResults.length > 1 ? 's' : ''}
                            </div>
                            {restaurantResults.slice(0, 3).map((restaurant) => (
                              <div
                                key={restaurant.id}
                                onClick={() => handleRestaurantClick(restaurant)}
                                onKeyDown={(e) => e.key === 'Enter' && handleRestaurantClick(restaurant)}
                                role="button"
                                tabIndex={0}
                                className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-b-0 transition-colors"
                              >
                                <div className="flex items-center space-x-3">
                                  <MapPin className="h-10 w-10 text-orange-500 flex-shrink-0" />
                                  <div className="flex-1 min-w-0">
                                    <h4 className="text-sm font-semibold text-gray-900 truncate">{restaurant.restaurantName}</h4>
                                    <p className="text-xs text-gray-600 truncate">{restaurant.restaurantAddress}, {restaurant.restaurantCity}</p>
                                    {restaurant.restaurantRatingCount && (
                                      <div className="flex items-center space-x-1 mt-1">
                                        <Star className="h-3 w-3 text-yellow-500 fill-current" />
                                        <span className="text-xs text-gray-600">{restaurant.restaurantRatingCount} avis</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </>
                        )}

                        {/* Dishes Section */}
                        {dishResults.length > 0 && (
                          <>
                            <div className="px-4 py-2 text-xs font-medium text-gray-500 border-b border-gray-100">
                              {dishResults.length} plat{dishResults.length > 1 ? 's' : ''} trouvé{dishResults.length > 1 ? 's' : ''}
                            </div>
                            {dishResults.slice(0, 3).map((dish) => (
                              <div
                                key={dish.id}
                                onClick={() => handleDishClick(dish)}
                                onKeyDown={(e) => e.key === 'Enter' && handleDishClick(dish)}
                                role="button"
                                tabIndex={0}
                                className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-b-0 transition-colors"
                              >
                                <div className="flex items-center space-x-3">
                                  <img
                                    src={dish.imageUrl}
                                    alt={dish.name}
                                    className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <h4 className="text-sm font-semibold text-gray-900 truncate">{dish.name}</h4>
                                    <p className="text-xs text-gray-600 truncate">{dish.description}</p>
                                    <div className="flex items-center justify-between mt-1">
                                      <div className="flex items-center space-x-2">
                                        <span className="text-sm font-bold text-orange-500">{dish.price} XOF</span>
                                        {dish.averageRating && (
                                          <div className="flex items-center space-x-1">
                                            <Star className="h-3 w-3 text-yellow-500 fill-current" />
                                            <span className="text-xs text-gray-600">{dish.averageRating.toFixed(1)}</span>
                                          </div>
                                        )}
                                      </div>
                                      {dish.preparationTime && (
                                        <div className="flex items-center space-x-1">
                                          <Clock className="h-3 w-3 text-gray-500" />
                                          <span className="text-xs text-gray-600">{dish.preparationTime}min</span>
                                        </div>
                                      )}
                                    </div>
                                    <div className="flex items-center space-x-1 mt-1">
                                      <MapPin className="h-3 w-3 text-gray-400" />
                                      <span className="text-xs text-gray-500 truncate">{dish.restaurantName}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </>
                        )}

                        {(restaurantResults.length > 3 || dishResults.length > 3) && (
                          <div className="px-4 py-2 text-center text-xs text-gray-500 border-t border-gray-100">
                            +{(restaurantResults.length - 3) + (dishResults.length - 3)} autres résultats...
                          </div>
                        )}
                      </div>
                    ) : searchQuery.length >= 2 ? (
                      <div className="py-6 text-center">
                        <div className="text-gray-500">
                          <Search className="h-6 w-6 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">Aucun plat ou restaurant trouvé pour "{searchQuery}"</p>
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>

              {/* Bouton de recherche */}
              <div className="md:col-span-1 mt-6 flex justify-center">
                <button
                  onClick={handleSearch}
                  className="w-full max-w-[48px] bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 px-4 rounded-lg transition duration-200 flex items-center justify-center"
                  aria-label="Lancer la recherche"
                >
                  <Search size={20} />
                </button>
              </div>
            </div>

            {/* Tags populaires */}
            <div className="mt-6">
              <p className="text-sm text-gray-500 mb-2 text-center">Recherches populaires :</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {['Pizza', 'Sushi', 'Burger', 'Végétarien', 'Fast-food'].map((tag) => (
                  <span
                    key={tag}
                    onClick={() => {
                      setSearchQuery(tag);
                      handleSearchDish({ target: { value: tag } } as React.ChangeEvent<HTMLInputElement>);
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearchDish({ target: { value: tag } } as React.ChangeEvent<HTMLInputElement>)}
                    role="button"
                    tabIndex={0}
                    className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm hover:bg-orange-100 cursor-pointer transition-colors"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;