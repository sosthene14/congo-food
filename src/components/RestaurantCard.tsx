import React from 'react';
import { MapPin, Star, Clock, Phone, Tag } from 'lucide-react';
import { Restaurant } from '../store/useRestaurantStore';
import { useLocationStore } from '../store/useLocationStore';
import { Coordinates, CoordinatesUser, getFormattedDistance } from '../types/lib';
import { useNavigate } from 'react-router-dom';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onClick?: () => void;
}

const RestaurantCard: React.FC<RestaurantCardProps> = ({ restaurant }) => {
  const { userLocation } = useLocationStore();
  const  navigate = useNavigate()
  
  
  const distance = userLocation 
    ? getFormattedDistance(userLocation as Coordinates, restaurant.restaurantPosition as CoordinatesUser) 
    : 'Distance inconnue';

  return (
    <div 
      className="relative w-full h-80 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
      onClick={()=>navigate("/restaurants/details/"+restaurant.restaurantName)}
    >
      {/* Badge for promo or special offers */}
      {restaurant?.restauranthasPromo && (
        <div className="absolute top-3 right-3 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold z-10 flex items-center">
          <Tag className="w-3 h-3 mr-1" />
          Promo
        </div>
      )}
      
      {/* Image with gradient overlay */}
      <div className="relative h-1/2 overflow-hidden">
        <img
          src={restaurant?.restaurantImage}
          alt={restaurant?.restaurantName}
          className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
        
        {/* Open/Closed Status Badge */}
        <div className="absolute top-3 left-3">
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full flex items-center ${
              restaurant?.isOpen ? 'bg-green-600' : 'bg-red-600'
            } text-white shadow-md`}
          >
            <Clock className="w-3 h-3 mr-1" />
            {restaurant?.isOpen ? 'Ouvert' : 'Fermé'}
          </span>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-4 bg-white h-1/2">
        <div className="flex justify-between items-start">
          <h2 className="text-lg font-bold text-gray-800 line-clamp-1">{restaurant?.restaurantName}</h2>
          <div className="flex items-center bg-yellow-100 px-2 py-1 rounded-lg">
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            <span className="ml-1 text-sm font-medium text-gray-700">{restaurant?.restaurantRatingCount?.toFixed(1)}</span>
          </div>
        </div>
        
    
        
        {/* Address with distance */}
        <div className="flex items-center mt-2 text-sm text-gray-500">
          <MapPin className="w-4 h-4 mr-1 text-gray-400 flex-shrink-0" />
          <span className="line-clamp-1">{restaurant?.restaurantAddress}</span>
        </div>
        
        {/* Distance */}
        <div className="mt-1 text-sm text-gray-500 pl-5">
          à <span className="font-medium text-gray-700">{distance}</span> de votre position
        </div>
        
        {/* Phone if available */}
        {restaurant.restaurantPhoneNumber && (
          <div className="flex items-center mt-2 text-sm text-gray-500">
            <Phone className="w-4 h-4 mr-1 text-gray-400" />
            <span>{restaurant.restaurantPhoneNumber}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantCard;