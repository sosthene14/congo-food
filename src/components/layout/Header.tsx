import { useState, useEffect, useRef } from 'react';
import { ShoppingCart, Menu, X, User, ChefHat, Search, LogOut, Heart, Bell } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import useAuthStore from '../../store/authStore';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(3);
  const [isVisible, setIsVisible] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [notification, setNotification] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isScrollingDown, setIsScrollingDown] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { isAuthenticated, logout } = useAuthStore();

  const navItems = ["Accueil", "Restaurants", "Promotions", "À propos"];
  const getNavLink = (item:string) => item === "Accueil" ? "/" : `/${item.toLowerCase().replace(' ', '-')}`;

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
      if (
      isMenuOpen &&
      menuRef.current &&
      !menuRef.current.contains(event.target as Node) &&
      menuButtonRef.current &&
      !menuButtonRef.current.contains(event.target as Node)
      ) {
      setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMenuOpen]);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const incrementCart = () => {
    setCartCount(prev => prev + 1);
    setNotification(true);
    setTimeout(() => setNotification(false), 700);
  };

  return (
    <header 
      className={`bg-gradient-to-r from-orange-500 to-orange-600 text-white sticky top-0 z-50 shadow-lg transition-all duration-500 ${
        isVisible ? 'opacity-100' : 'opacity-0 -translate-y-10'
      } ${
        isScrollingDown ? 'transform -translate-y-full' : ''
      }`}
    >
      {/* Notification Bar */}
      {/* <div className="bg-orange-700 py-1 px-4 text-center text-sm font-medium">
        <p>Livraison gratuite pour toute commande supérieure à 20XAF! 🎉</p>
      </div> */}
      
      <div className=" mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <a href="/" className="flex items-center space-x-2 group">
            <div className="bg-white rounded-full p-1.5 text-orange-500 transition-all duration-300 group-hover:shadow-md">
              <ChefHat size={24} className="transition-transform duration-300 group-hover:rotate-12" />
            </div>
            <span className="text-2xl font-bold group-hover:text-orange-100 transition-colors duration-300">FoodMarket</span>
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
          <div className="hidden xl:flex relative justify-center flex-1 max-w-md mx-6">
            <input
              type="text"
              placeholder="Rechercher un restaurant ou un plat..."
              className={`w-full py-2 px-4 pl-10 rounded-full bg-orange-400/50 backdrop-blur-sm text-white placeholder:text-orange-100 focus:outline-none transition-all duration-300 ${
                searchFocused ? 'ring-2 ring-white bg-orange-600/70' : ''
              }`}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
            <Search size={18} className={`absolute left-3 top-2.5 text-orange-100 transition-transform ${searchFocused ? 'scale-110' : ''}`} />
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-1 md:space-x-3">
            {/* Favorites */}
            <button className="hidden sm:flex p-2 hover:bg-orange-600/50 rounded-full transition-all duration-300">
              <Heart size={22} className="hover:scale-110 transition-transform" />
            </button>
            
            {/* Notifications */}
            <button className="hidden sm:flex p-2 hover:bg-orange-600/50 rounded-full transition-all duration-300 relative">
              <Bell size={22} className="hover:scale-110 transition-transform" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-xs rounded-full h-4 w-4 flex items-center justify-center font-bold">
                2
              </span>
            </button>

            {/* Cart */}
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
                  <NavLink
                    to="/add-restaurant"
                    className="bg-orange-700 text-white px-4 py-2 rounded-full hover:bg-orange-800 transition-all shadow-sm font-medium hidden lg:flex items-center"
                  >
                    <ChefHat size={18} className="mr-1.5" />
                    Ajouter un restaurant
                  </NavLink>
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
        <div className="md:hidden mt-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher..."
              className="w-full py-1.5 px-4 pl-9 rounded-full bg-orange-400/50 text-white placeholder:text-orange-100 focus:outline-none focus:ring-2 focus:ring-white"
            />
            <Search className="absolute left-3 top-2 text-orange-100" size={16} />
          </div>
        </div>
      </div>

      {/* Mobile Nav Menu */}
      <div
        ref={menuRef}
        className={`md:hidden bg-orange-600 border-t border-orange-400/30 overflow-hidden transition-all duration-500 ease-in-out ${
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
            <a href="/favorites" className="py-2.5 px-3 rounded-lg hover:bg-orange-500/50 transition-all flex items-center">
              <Heart size={18} className="mr-3" />
              Favoris
            </a>
            
            <a href="/notifications" className="py-2.5 px-3 rounded-lg hover:bg-orange-500/50 transition-all flex items-center">
              <Bell size={18} className="mr-3" />
              Notifications
            </a>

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
                <a href="/add-restaurant" className="py-2.5 px-3 rounded-lg hover:bg-orange-500/50 flex items-center transition-all">
                  <ChefHat size={18} className="mr-3" />
                  Ajouter un restaurant
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;