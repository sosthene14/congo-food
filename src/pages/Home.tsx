import React, { useEffect, useState } from 'react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import Hero from '../components/layout/Hero';
import { CategoriesCarousel } from '../components/CategoriesCarousel';
import RestaurantList from './RestaurantList';
import { NavLink } from 'react-router-dom';
import { useRestaurant } from '../hooks/useRestaurant';
import { useCategoryApi } from '../hooks/useCategories';
import { useRestaurantStore } from '../store/useRestaurantStore';
import EmptyRestaurants from '../components/layout/EmptyRestaurant';

const RestaurantSkeleton = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(6)].map((_, index) => (
        <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
          <div className="h-48 bg-gray-200"></div>
          <div className="p-4">
            <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-3"></div>
            <div className="flex items-center mb-3">
              <div className="h-4 bg-gray-200 rounded w-1/4 mr-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            </div>
            <div className="h-4 bg-gray-200 rounded w-5/6 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
          </div>
        </div>
      ))}
    </div>
  );
};

const Home: React.FC = () => {
  const {restaurants} = useRestaurantStore()
  const [isLoading, setIsLoading] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
    const { fetchRestaurants } = useRestaurant();

  

  useEffect(() => {
    fetchRestaurants();
  }, [retryCount]);

  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
  };

  // Fonction pour déterminer si on doit afficher le composant EmptyRestaurants
  const shouldShowEmptyState = !isLoading && !error && restaurants.length === 0;

  return (
    <div className="bg-gray-50 text-gray-900 w-full min-h-screen flex flex-col">
      <Header />
      <Hero />

      <main className="w-full px-4 md:px-6 lg:px-12 py-8">
        {/* Introduction */}
        <section className="text-center mb-16">
          <h1 className="text-4xl font-extrabold mb-4 text-gray-800">Bienvenue sur <span className="text-orange-600">Congo food</span></h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Explorez, commandez et savourez. Trouvez les meilleurs restaurants autour de vous !
          </p>
        </section>

        {/* Catégories */}
        <section className="mb-20">
          <h2 className="relative text-2xl text-center font-bold text-gray-800 mb-10 after:content-[''] after:block after:mx-auto after:mt-2 after:h-[3px] after:w-20 after:bg-orange-500 after:rounded-full">
            Recherches rapides
          </h2>
          <CategoriesCarousel />
        </section>

        {/* Liste des restaurants */}
        <section className="mb-12">
          <h2 className="relative text-center text-2xl font-bold text-gray-800 mb-10 after:content-[''] after:block after:mx-auto after:mt-2 after:h-[3px] after:w-20 after:bg-orange-500 after:rounded-full">
            Nos Restaurants
          </h2>

          {/* Header avec bouton "Voir tout" - Affiché seulement s'il y a des restaurants */}
          {!shouldShowEmptyState && (
            <div className="flex justify-between items-center mb-6">
              <div>
                {isLoading && (
                  <span className="inline-flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-orange-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="text-gray-600">Chargement des restaurants...</span>
                  </span>
                )}
              </div>
              {restaurants.length > 0 && (
                <NavLink to="/restaurants" className="text-white bg-orange-500 p-2 rounded-md hover:bg-orange-600 transition-colors font-medium">
                  Voir tout
                </NavLink>
              )}
            </div>
          )}

          {/* Gestion des erreurs */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 mb-6 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between">
              <div className="flex items-center mb-2 sm:mb-0">
                <svg className="w-5 h-5 mr-2 text-red-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"></path>
                </svg>
                <p>{error}</p>
              </div>
              <button 
                onClick={handleRetry}
                className="bg-white text-red-600 border border-red-300 px-4 py-2 rounded-md hover:bg-red-50 transition-colors font-medium"
              >
                Réessayer
              </button>
            </div>
          )}

          {/* Contenu principal */}
          {isLoading ? (
            <RestaurantSkeleton />
          ) : shouldShowEmptyState ? (
            <EmptyRestaurants />
          ) : (
            <RestaurantList />
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Home;