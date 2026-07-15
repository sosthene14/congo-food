import React, { useState, useEffect } from 'react';
import Select from 'react-select';
import { motion, AnimatePresence } from 'framer-motion';

import { Search, Filter, X, ArrowLeft } from 'lucide-react';
import { useRestaurantStore } from '../../store/useRestaurantStore';
import { useLocationStore } from '../../store/useLocationStore';
import { useRestaurant } from '../../hooks/useRestaurant';
import { Coordinates, getFormattedDistance } from '../../types/lib';
import Header from '../layout/Header';
import RestaurantCard from '../RestaurantCard';
import { NavLink } from 'react-router-dom';

const AllRestaurant = () => {
  const { restaurants } = useRestaurantStore();
  const { userLocation } = useLocationStore();
  const {isLoading} = useRestaurant()

  // États pour les filtres et le tri
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<{ value: string; label: string } | null>({ value: 'all', label: 'Tous les statuts' });
  const [cityFilter, setCityFilter] = useState<{ value: string; label: string } | null>({ value: 'all', label: 'Toutes les villes' });
  const [promoFilter, setPromoFilter] = useState(false);
  const [sortOption, setSortOption] = useState<{ value: string; label: string } | null>({ value: 'name-asc', label: 'Nom (A-Z)' });

  // Options pour react-select
  const statusOptions = [
    { value: 'all', label: 'Tous les statuts' },
    { value: 'open', label: 'Ouvert' },
    { value: 'closed', label: 'Fermé' },
  ];

  const cities = Array.from(new Set(restaurants?.map(r => r.restaurantCity).filter(city => city)));
  const cityOptions = [
    { value: 'all', label: 'Toutes les villes' },
    ...cities.map(city => ({ value: city, label: city })),
  ];

  const sortOptions = [
    { value: 'name-asc', label: 'Nom (A-Z)' },
    { value: 'name-desc', label: 'Nom (Z-A)' },
    { value: 'rating-asc', label: 'Note (croissant)' },
    { value: 'rating-desc', label: 'Note (décroissant)' },
    { value: 'distance-asc', label: 'Distance (croissant)' },
  ];

  // Styles personnalisés pour react-select
  const selectStyles = {
    control: (provided) => ({
      ...provided,
      borderColor: '#d1d5db',
      borderRadius: '0.5rem',
      boxShadow: 'none',
      '&:hover': {
        borderColor: '#f97316',
      },
      minHeight: '38px',
    }),
    menu: (provided) => ({
      ...provided,
      borderRadius: '0.5rem',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected ? '#f97316' : state.isFocused ? '#fff7ed' : 'white',
      color: state.isSelected ? 'white' : '#1f2937',
      '&:hover': {
        backgroundColor: '#fff7ed',
      },
    }),
    singleValue: (provided) => ({
      ...provided,
      color: '#1f2937',
    }),
  };

  // Fonction pour calculer la distance
  const calculateDistance = (restaurant: any): number => {
    if (!userLocation || !restaurant.restaurantPosition) return Infinity;
    const distance = getFormattedDistance(userLocation as Coordinates, restaurant.restaurantPosition as CoordinatesUser);
    const match = distance.match(/(\d+(\.\d+)?)/);
    return match ? parseFloat(match[0]) : Infinity;
  };

  // Filtrage et tri des restaurants
  const filteredAndSortedRestaurants = restaurants
    ?.filter((restaurant) => {
      // Filtre par nom (recherche)
      const matchesSearch = restaurant?.restaurantName?.toLowerCase().includes(searchTerm.toLowerCase());

      // Filtre par état (ouvert/fermé)
      const matchesStatus = statusFilter?.value === 'all' ||
        (statusFilter?.value === 'open' && restaurant.isOpen) ||
        (statusFilter?.value === 'closed' && !restaurant.isOpen);

      // Filtre par ville
      const matchesCity = cityFilter?.value === 'all' || restaurant?.restaurantCity === cityFilter?.value;

      // Filtre par promotion
      const matchesPromo = !promoFilter || restaurant?.restauranthasPromo;

      return matchesSearch && matchesStatus && matchesCity && matchesPromo;
    })
    .sort((a, b) => {
      switch (sortOption?.value) {
        case 'name-asc':
          return a.restaurantName.localeCompare(b.restaurantName);
        case 'name-desc':
          return b.restaurantName.localeCompare(a.restaurantName);
        case 'rating-asc':
          return (a.restaurantRatingCount || 0) - (b.restaurantRatingCount || 0);
        case 'rating-desc':
          return (b.restaurantRatingCount || 0) - (a.restaurantRatingCount || 0);
        case 'distance-asc':
          return calculateDistance(a) - calculateDistance(b);
        default:
          return 0;
      }
    });

  // Réinitialiser les filtres
  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter({ value: 'all', label: 'Tous les statuts' });
    setCityFilter({ value: 'all', label: 'Toutes les villes' });
    setSortOption({ value: 'name-asc', label: 'Nom (A-Z)' });
    setPromoFilter(false);
  };

  // Animation pour la liste
  const listVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="  mx-auto p-4 sm:p-6 lg:p-8">

        <NavLink to="/" className="flex cursor-pointer w-[100px] justify-start gap-2  mb-4 bg-orange-400 text-white rounded-2xl   p-2">
            <ArrowLeft className='cursor-pointer'  />
            <button  className=" h-5 w-5 cursor-pointer" >
                Retour
            </button>
        </NavLink>
        {/* Barre de filtres et tri */}
        <motion.div
          className="bg-white rounded-2xl shadow-md p-6 mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            {/* Recherche */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un restaurant..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all duration-300"
              />
            </div>

            {/* Filtres */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Select
                options={statusOptions}
                value={statusFilter}
                onChange={setStatusFilter}
                styles={selectStyles}
                placeholder="Statut"
                className="w-full sm:w-48"
              />
              <Select
                options={cityOptions}
                value={cityFilter}
                onChange={setCityFilter}
                styles={selectStyles}
                placeholder="Ville"
                className="w-full sm:w-48"
              />
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={promoFilter}
                  onChange={(e) => setPromoFilter(e.target.checked)}
                  className="h-5 w-5 text-orange-500 focus:ring-orange-500 rounded"
                />
                <span className="text-sm text-gray-700">Promotions</span>
              </label>
            </div>

            {/* Tri */}
            <Select
              options={sortOptions}
              value={sortOption}
              onChange={setSortOption}
              styles={selectStyles}
              placeholder="Trier par"
              className="w-full sm:w-48"
            />
          </div>

          {/* Bouton de réinitialisation */}
          <button
            onClick={resetFilters}
            className="mt-4 flex items-center text-sm text-orange-500 hover:text-orange-600 transition-colors duration-200"
          >
            <X className="h-4 w-4 mr-1" />
            Réinitialiser les filtres
          </button>
        </motion.div>

        {/* Liste des restaurants */}
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredAndSortedRestaurants?.length > 0 ? (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={listVariants}
            initial="hidden"
            animate="visible"
          >
            <AnimatePresence>
              {filteredAndSortedRestaurants.map((restaurant) => (
                <motion.div key={restaurant.id} variants={cardVariants}>
                  <RestaurantCard restaurant={restaurant} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            className="text-center py-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-gray-500 text-lg">Aucun restaurant trouvé avec ces critères.</p>
            <button
              onClick={resetFilters}
              className="mt-4 text-orange-500 hover:text-orange-600 font-medium transition-colors duration-200"
            >
              Réinitialiser les filtres
            </button>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default AllRestaurant;