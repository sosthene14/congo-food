import { useState, useEffect, useRef } from 'react';
import { ShoppingCart, Menu, X, User, ChefHat, Search, LogOut, Heart, Clock, Star, MapPin } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { useDishes } from '../../hooks/useDish';
import { Dish } from '../../types/dish';
import { logo } from '../../assets/images/image';
import { Restaurant } from '../../store/useRestaurantStore';
import toast from 'react-hot-toast';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(3);
  const [isVisible, setIsVisible] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [notification, setNotification] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isScrollingDown, setIsScrollingDown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const { isAuthenticated, logout } = useAuthStore();
  const { searchDishes } = useDishes();
  const [dishResults, setDishResults] = useState<Dish[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const navigate = useNavigate();
  const [restaurantResults, setRestaurantResults] = useState<Restaurant[]>([]);
  

  const navItems = ["Accueil", "Restaurants", "Promotions", "À propos"];
  const getNavLink = (item: string) => item === "Accueil" ? "/" : `/${item.toLowerCase().replace(' ', '-')}`;

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setNotification(true);
      setTimeout(() => setNotification(false), 700);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 80) {
        setIsScrollingDown(true);
      } else {
        setIsScrollingDown(false);
      }
      setLastScrollY(currentScrollY);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Menu mobile
      if (
        isMenuOpen &&
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        menuButtonRef.current &&
        !menuButtonRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }

      // Recherche - Ne fermer que si on clique vraiment à l'extérieur
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        // Délai pour permettre aux clics sur les résultats de se traiter
        setTimeout(() => {
          setShowSearchResults(false);
        }, 100);
      }
    };
    
    // Utiliser 'click' au lieu de 'mousedown' pour éviter les conflits
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isMenuOpen]);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const incrementCart = () => {
    setCartCount(prev => prev + 1);
    setNotification(true);
    setTimeout(() => setNotification(false), 700);
  };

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
    // Empêcher la propagation de l'événement
    event?.stopPropagation();
    
    console.log('Clic sur dish:', dish);
    const dishName = encodeURIComponent(dish.name);
    navigate(`/restaurants/details/${dish.customId}?dishName=${dishName}`);
    
    // Fermer les résultats immédiatement
    setShowSearchResults(false);
    setSearchQuery('');
    setDishResults([]);
    setRestaurantResults([]);
  };

  const handleRestaurantClick = (restaurant: Restaurant) => {
    // Empêcher la propagation de l'événement
    event?.stopPropagation();
    
    console.log('Clic sur restaurant:', restaurant);
    navigate(`/restaurants/details/${restaurant.customId}`);
    
    // Fermer les résultats immédiatement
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

  return (
    <header 
      className={`bg-orange-500 text-white sticky top-0 z-50 shadow-lg transition-all duration-500 ${
        isVisible ? 'opacity-100' : 'opacity-0 -translate-y-10'
      } ${
        isScrollingDown ? 'transform -translate-y-full' : ''
      }`}
    >
      <div className="mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <a href="/" className="flex items-center space-x-2 group">
            <img src={logo} alt="Logo" className="w-16 h-16" />
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex justify-center space-x-8">
            {navItems.map((item, index) => (
              <a
                key={item}
                href={getNavLink(item)}
                className={`hover:text-orange-100 font-medium relative group transition-transform duration-300 py-2 ${
                  isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                {item}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-white transition-all duration-300 group-hover:w-full"></span>
              </a>
            ))}
          </nav>

          {/* Search */}
          <div className="hidden xl:flex relative justify-center flex-1 max-w-md mx-6" ref={searchRef}>
            <input
              value={searchQuery}
              onChange={handleSearchDish}
              onFocus={handleSearchFocus}
              type="text"
              placeholder="Rechercher un restaurant ou un plat..."
              className={`w-full py-2 px-4 pl-10 rounded-full bg-orange-400/50 backdrop-blur-sm text-white placeholder:text-orange-100 focus:outline-none transition-all duration-300 ${
                searchFocused ? 'ring-2 ring-white bg-orange-600/70' : ''
              }`}
            />
            <Search size={18} className={`absolute left-3 top-2.5 text-orange-100 transition-transform ${searchFocused ? 'scale-110' : ''}`} />
            
            {/* Search Results Dropdown */}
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
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleRestaurantClick(restaurant);
                            }}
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
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleDishClick(dish);
                            }}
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

          {/* Actions */}
          <div className="flex items-center space-x-1 md:space-x-3">
            {/* Favorites */}
            {isAuthenticated && (
              <button className="hidden sm:flex p-2 hover:bg-orange-600/50 rounded-full transition-all duration-300">
                <Heart size={22} className="hover:scale-110 transition-transform" />
              </button>
            )}
          
            {/* Cart */}
            {isAuthenticated && (
              <button
                onClick={incrementCart}
                aria-label="Panier"
                className="relative p-2 hover:bg-orange-600/50 rounded-full transition-all duration-300"
              >
                <ShoppingCart size={22} className="hover:scale-110 transition-transform" />
                <span className={`absolute -top-1 -right-1 bg-red-500 text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold transition-transform ${notification ? 'scale-150' : 'scale-100'}`}>
                  {cartCount}
                </span>
              </button>
            )}

            {/* Auth Buttons */}
            <div className="hidden md:flex items-center space-x-2">
              {isAuthenticated ? (
                <div className="flex items-center space-x-2">
                  <button className="bg-orange-400/30 p-2 rounded-full hover:bg-orange-600/50 transition-all">
                    <User size={22} />
                  </button>
                  <button
                    onClick={logout}
                    className="bg-white text-orange-600 px-4 py-2 rounded-full hover:bg-orange-100 transition-all shadow-sm font-medium flex items-center"
                  >
                    <LogOut size={18} className="mr-1.5" />
                    Déconnexion
                  </button>
                </div>
              ) : (
                <>
                  <NavLink
                    to="/login"
                    className="bg-white text-orange-600 px-4 py-2 rounded-full hover:bg-orange-100 transition-all shadow-sm font-medium flex items-center"
                  >
                    <User size={18} className="mr-1.5" />
                    Connexion
                  </NavLink>
                  <button
                    onClick={() => toast.error("Veuillez créer un compte en tant que restaurant")}
                    className="bg-orange-700 text-white px-4 py-2 rounded-full hover:bg-orange-800 transition-all shadow-sm font-medium hidden lg:flex items-center"
                  >
                    <ChefHat size={18} className="mr-1.5" />
                    Ajouter un restaurant
                  </button>
                </>
              )}
            </div>

            {/* Mobile Menu */}
            <button
              ref={menuButtonRef}
              onClick={toggleMenu}
              aria-label="Ouvrir le menu mobile"
              className="md:hidden p-2 hover:bg-orange-600/50 rounded-full transition-all active:scale-90"
            >
              {isMenuOpen ? <X size={26} /> : <Menu size={26} className="hover:scale-110 transition-transform" />}
            </button>
          </div>
        </div>

        {/* Mobile Search - Visible in smaller screens */}
        <div className="md:hidden mt-3" ref={searchRef}>
          <div className="relative">
            <input
              value={searchQuery}
              onChange={handleSearchDish}
              onFocus={handleSearchFocus}
              onBlur={() => setSearchFocused(false)}
              type="text"
              placeholder="Rechercher..."
              className="w-full py-1.5 px-4 pl-9 bg-slate-100 rounded-full bg-orange-400/50 text-white placeholder:text-orange-100 focus:outline-none focus:ring-2 focus:ring-white"
            />
            <Search className="absolute bg-orange-400/30 left-3 top-2 text-orange-100" size={16} />
            
            {/* Mobile Search Results */}
            {showSearchResults && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-200 max-h-80 overflow-y-auto z-50">
                {isSearching ? (
                  <div className="flex items-center justify-center py-6">
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-orange-500"></div>
                    <span className="ml-2 text-sm text-gray-600">Recherche...</span>
                  </div>
                ) : (dishResults.length > 0 || restaurantResults.length > 0) ? (
                  <div className="py-1">
                    {/* Mobile Restaurants */}
                    {restaurantResults.length > 0 && (
                      <>
                        <div className="px-3 py-1 text-xs font-medium text-gray-500 border-b border-gray-100">
                          Restaurants ({restaurantResults.length})
                        </div>
                        {restaurantResults.slice(0, 3).map((restaurant) => (
                          <div
                            key={restaurant.id}
                            onClick={() => handleRestaurantClick(restaurant)}
                            className="px-3 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-b-0"
                          >
                            <div className="flex items-center space-x-2">
                              <MapPin className="h-8 w-8 text-orange-500 flex-shrink-0" />
                              <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-semibold text-gray-900 truncate">{restaurant.restaurantName}</h4>
                                <span className="text-xs text-gray-500 truncate">{restaurant.restaurantAddress}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                    
                    {/* Mobile Dishes */}
                    {dishResults.length > 0 && (
                      <>
                        {restaurantResults.length > 0 && (
                          <div className="px-3 py-1 text-xs font-medium text-gray-500 border-b border-gray-100">
                            Plats ({dishResults.length})
                          </div>
                        )}
                        {dishResults.slice(0, 5).map((dish) => (
                          <div
                            key={dish.id}
                            onClick={() => handleDishClick(dish)}
                            className="px-3 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-b-0"
                          >
                            <div className="flex items-center space-x-2">
                              <img
                                src={dish.imageUrl}
                                alt={dish.name}
                                className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-semibold text-gray-900 truncate">{dish.name}</h4>
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-bold text-orange-500">{dish.price} XOF</span>
                                  {dish.averageRating && (
                                    <div className="flex items-center space-x-1">
                                      <Star className="h-3 w-3 text-yellow-500 fill-current" />
                                      <span className="text-xs text-gray-600">{dish.averageRating.toFixed(1)}</span>
                                    </div>
                                  )}
                                </div>
                                <span className="text-xs text-gray-500 truncate">{dish.restaurantName}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                ) : searchQuery.length >= 2 ? (
                  <div className="py-6 text-center">
                    <p className="text-sm text-gray-500">Aucun résultat pour "{searchQuery}"</p>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Nav Menu */}
      <div
        ref={menuRef}
        className={`md:hidden bg-orange-500 border-t border-orange-400/30 overflow-hidden transition-all duration-500 ease-in-out ${
          isMenuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="container mx-auto px-4 py-3 divide-y divide-orange-500/30">
          <div className="flex flex-col space-y-1 pb-3">
            {navItems.map((item, index) => (
              <a
                key={item}
                href={getNavLink(item)}
                className="py-2.5 px-3 rounded-lg hover:bg-orange-500/50 transition-all flex items-center"
                style={{ transitionDelay: `${index * 75}ms` }}
              >
                {item}
              </a>
            ))}
          </div>

          <div className="flex flex-col space-y-1 pt-3">
            {isAuthenticated && (
              <a href="/favorites" className="py-2.5 px-3 rounded-lg hover:bg-orange-500/50 transition-all flex items-center">
                <Heart size={18} className="mr-3" />
                Favoris
              </a>
            )}

            {isAuthenticated ? (
              <button
                onClick={logout}
                className="w-full text-left py-2.5 px-3 rounded-lg hover:bg-orange-500/50 flex items-center transition-all"
              >
                <LogOut size={18} className="mr-3" />
                Déconnexion
              </button>
            ) : (
              <>
                <a href="/login" className="py-2.5 px-3 rounded-lg hover:bg-orange-500/50 flex items-center transition-all">
                  <User size={18} className="mr-3" />
                  Connexion
                </a>
                <button
                  onClick={() => toast.error("Veuillez créer un compte en tant que restaurant")}
                  className="py-2.5 px-3 rounded-lg hover:bg-orange-500/50 flex items-center transition-all"
                >
                  <ChefHat size={18} className="mr-1.5" />
                  Ajouter un restaurant
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;